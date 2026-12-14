// The battle screen: the board and its HUD, the selection, the exact preview
// before an order is committed, and the input that takes it. It reads the
// battle state and writes back only through the orders and rounds modules, so
// what it draws is always the state the rules will resolve.
import { COLORS, FONTS, alpha, text } from '../render/theme.js';
import { HEIGHT, WIDTH, beginFrame } from '../render/frame.js';
import { drawBoard } from '../render/board.js';
import { makeView, pickTile } from '../render/iso.js';
import {
  drawBossCard, drawFooterSpec, drawHeader, drawLog, drawOrdersCard, drawPreviewMath,
  drawPrompt, drawRelayMeter, drawTurnRail, drawUnitCard,
} from '../render/hud.js';
import { getClass } from '../data/classes.js';
import { getSkill } from '../data/skills.js';
import { peekTelegraph } from '../core/ai.js';
import { bossUnit, computeTurnOrder, living, logLine, squadUnits } from '../core/battle.js';
import { canTarget, describeHit, hitChance, previewOrder } from '../core/combat.js';
import { availableOrders, finishUnit, strikeSkill, takeAttack, takePush, takeSupport } from '../core/orders.js';
import { previewPush, pushDestination } from '../core/push.js';
import { endRound, startRound, checkVictory } from '../core/rounds.js';
import { canAfford, orderAp, orderCost, relayRange, signalState } from '../core/signal.js';
import { pathTo, reachable } from '../core/pathfind.js';
import { tilesInRange } from '../core/grid.js';

const LAYOUT = {
  rail: { x: 20, y: 74, w: 900, h: 40 },
  endBtn: { x: 932, y: 74, w: 176, h: 40 },
  boss: { x: 18, y: 124, w: 236, h: 214 },
  orders: { x: 1018, y: 124, w: 244, h: 300 },
  log: { x: 1018, y: 436, w: 244, h: 118 },
  relay: { x: 18, y: 440, w: 236, h: 128 },
  preview: { x: 18, y: 586, w: 980, h: 168 },
  unit: { x: 1018, y: 586, w: 244, h: 168 },
  footer: 770,
};

export function createBattleScreen(canvas, state, { onEnd } = {}) {
  const ctx = canvas.getContext('2d');
  const dpr = canvas.width / WIDTH;
  const view = makeView(WIDTH, HEIGHT, { originY: 168 });
  // The diamond's centre sits at originX + (13 - 10) / 2 * halfW; put that at 640.
  view.originX = WIDTH / 2 - ((13 - 10) / 2) * (view.halfW);
  const ui = {
    selectedId: null,
    hoverId: null,
    orderIndex: 0,
    mode: 'select',
    moveTiles: null,
    path: null,
    toast: null,
  };
  const screen = {
    state,
    ui,
    onEnd,
    draw,
    handleClick,
    handleKey,
    handleMove,
    layout: LAYOUT,
  };

  function selected() {
    return state.units.find((u) => u.id === ui.selectedId && u.alive) ?? null;
  }

  function hovered() {
    return state.units.find((u) => u.id === ui.hoverId && u.alive) ?? null;
  }

  function select(unit) {
    ui.selectedId = unit?.id ?? null;
    ui.orderIndex = 0;
    ui.mode = 'select';
    ui.moveTiles = null;
    ui.path = null;
    if (unit && unit.side === 'squad' && !unit.moved) {
      const blockers = state.units.filter((u) => u.alive && u.id !== unit.id);
      const reached = reachable(state.board, unit, unit.move, blockers);
      ui.moveTiles = [...reached.values()].map((n) => ({ x: n.x, y: n.y }));
      ui.reached = reached;
    }
  }
  screen.select = select;

  function orderList() {
    const unit = selected();
    if (!unit) return [];
    return availableOrders(state, unit);
  }

  function currentOrder() {
    return orderList()[ui.orderIndex] ?? null;
  }

  function previewModel() {
    const unit = selected();
    const target = hovered();
    if (!unit || !target || target.side === unit.side) return null;
    const order = currentOrder();
    if (order?.skill.id === 'push') {
      const p = previewPush(state, unit, target);
      if (!p) return null;
      return {
        hit: p.hit, hitParts: p.hitParts, min: p.dmg.min, max: p.dmg.max,
        dmgParts: [{ label: 'push dmg', value: p.dmg.max, lo: p.dmg.min }],
        kill: p.kill, targetHp: target.hp, targetName: target.name,
      };
    }
    const skill = order?.skill ?? strikeSkill(unit);
    if (!canTarget(state, unit, target, skill)) return null;
    const p = previewOrder(state, unit, target, skill);
    return {
      hit: p.hit, hitParts: p.hitParts, min: p.min, max: p.max, dmgParts: p.dmgParts,
      kill: p.kill, targetHp: target.hp, targetName: target.name,
    };
  }
  screen.previewModel = previewModel;

  function telegraphOverlay() {
    const boss = bossUnit(state);
    if (!boss) return null;
    const teleg = boss.telegraph ?? peekTelegraph(state, boss);
    if (!teleg) return null;
    return {
      dmg: teleg.dmg,
      tiles: teleg.tiles.map((t) => ({ tile: t, height: state.board.tiles.find((b) => b.x === t.x && b.y === t.y)?.height ?? 0 })),
    };
  }
  screen.telegraphOverlay = telegraphOverlay;

  function draw() {
    beginFrame(ctx, dpr);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    // Pale sky behind the valley.
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#eef4f4');
    sky.addColorStop(0.55, '#f6efe0');
    sky.addColorStop(1, '#efe4cd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const unit = selected();
    const rangeTiles = [];
    const order = currentOrder();
    if (unit && order) {
      for (const t of state.units) {
        if (t.alive && t.side !== unit.side && canTarget(state, unit, t, order.skill)) rangeTiles.push({ x: t.x, y: t.y });
      }
    }
    drawBoard(ctx, state, view, {
      selectedId: ui.selectedId,
      hoverId: ui.hoverId,
      range: rangeTiles,
      moveTiles: ui.moveTiles,
      path: ui.path,
      telegraph: telegraphOverlay(),
    });

    drawHeader(ctx, {
      width: WIDTH, round: state.round, stormColumn: state.board.stormX,
      stormTotal: state.board.width, difficulty: state.difficulty.name,
      signal: state.signal, signalCap: state.signalCap,
    });
    drawTurnRail(ctx, { entries: state.turnOrder, currentId: ui.selectedId }, LAYOUT.rail.x, LAYOUT.rail.y, LAYOUT.rail.w);

    // End round button.
    const b = LAYOUT.endBtn;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();
    text(ctx, 'END ROUND', b.x + 16, b.y + 24, { font: FONTS.h3, fill: COLORS.paper, spacing: 1 });
    text(ctx, 'SPACE', b.x + b.w - 16, b.y + 24, { font: FONTS.tiny, fill: alpha(COLORS.paper, 0.6), align: 'right' });
    ctx.restore();

    const boss = bossUnit(state);
    const teleg = boss?.telegraph ?? (boss ? peekTelegraph(state, boss) : null);
    if (boss && teleg) {
      drawBossCard(ctx, {
        bossName: boss.name, label: teleg.label, dmg: teleg.dmg, tiles: teleg.tiles.length,
        shape: teleg.shape, round: state.round,
        mini: {
          w: 13, h: 10,
          tiles: teleg.tiles,
          units: living(state).filter((u) => u.side === 'squad').map((u) => ({ x: u.x, y: u.y })),
        },
      }, LAYOUT.boss.x, LAYOUT.boss.y, LAYOUT.boss.w, LAYOUT.boss.h);
    } else {
      text(ctx, 'NO BOSS ON THIS MAP', LAYOUT.boss.x + 16, LAYOUT.boss.y + 40, { font: FONTS.small, fill: COLORS.inkFaint });
    }

    // Orders.
    const orders = orderList().slice(0, 3);
    const target = hovered();
    const orderRows = orders.map((o, i) => {
      let tag = null;
      let tagColor = COLORS.inkSoft;
      let note = o.affordable ? '' : 'not affordable';
      if (target && target.side !== (unit?.side ?? 'squad')) {
        if (o.skill.id === 'push') {
          const p = previewPush(state, unit, target);
          if (p) { tag = p.kill ? 'KILL' : `DMG ${p.dmg.min}–${p.dmg.max}`; tagColor = p.kill ? COLORS.kill : COLORS.inkSoft; note = target.name; }
        } else if (canTarget(state, unit, target, o.skill)) {
          const p = previewOrder(state, unit, target, o.skill);
          tag = p.kill ? 'KILL' : `HIT ${p.hit}%`;
          tagColor = p.kill ? COLORS.kill : COLORS.inkSoft;
          note = target.name;
        }
      }
      if (!tag && o.skill.kind === 'heal') { tag = 'MEND'; tagColor = COLORS.good; }
      if (!tag && o.skill.kind === 'buff') { tag = 'BUFF'; tagColor = COLORS.signal; }
      return {
        name: o.skill.name,
        price: `Signal ${o.cost} · AP ${o.ap}`,
        tag,
        tagColor,
        note: note || (o.skill.blurb ? o.skill.blurb.slice(0, 34) : ''),
      };
    });
    drawOrdersCard(ctx, {
      orders: orderRows, signal: state.signal, signalCap: state.signalCap, selected: ui.orderIndex,
    }, LAYOUT.orders.x, LAYOUT.orders.y, LAYOUT.orders.w, LAYOUT.orders.h);

    drawLog(ctx, state.log, LAYOUT.log.x, LAYOUT.log.y, LAYOUT.log.w, LAYOUT.log.h);

    const ss = unit ? signalState(state, unit) : null;
    drawRelayMeter(ctx, {
      range: relayRange(state),
      signal: state.signal, signalCap: state.signalCap,
      ap: unit?.ap ?? 0, apMax: unit?.maxAp ?? 1,
      inRelay: ss?.inRelay ?? false,
      source: ss?.source?.name ?? 'relay',
      sourceDistance: ss?.source?.distance ?? 0,
      unitName: unit?.name ?? 'no unit',
    }, LAYOUT.relay.x, LAYOUT.relay.y, LAYOUT.relay.w, LAYOUT.relay.h);

    const pm = previewModel();
    if (pm) {
      drawPreviewMath(ctx, pm, LAYOUT.preview.x, LAYOUT.preview.y, LAYOUT.preview.w, LAYOUT.preview.h);
    } else {
      drawPrompt(ctx, unit ? `Select a target for ${order?.skill.name ?? 'an order'} · ${order?.skill.blurb ?? ''}`.slice(0, 92) : 'Click a squad unit to act', 508, 660, { fill: COLORS.inkSoft });
    }

    if (unit) {
      const cls = getClass(unit.cls);
      drawUnitCard(ctx, {
        name: unit.name, cls: cls?.name ?? 'Squad', hp: unit.hp, maxHp: unit.maxHp,
        ap: unit.ap, maxAp: unit.maxAp, statuses: Object.keys(unit.statuses), tint: unit.tint, shape: unit.shape,
      }, LAYOUT.unit.x, LAYOUT.unit.y, LAYOUT.unit.w, LAYOUT.unit.h);
    }

    drawFooterSpec(ctx, COUNTS, WIDTH, LAYOUT.footer);
  }

  function handleMove(x, y) {
    const tile = pickTile(state.board, view, x, y);
    const at = tile ? state.units.find((u) => u.alive && u.x === tile.x && u.y === tile.y) : null;
    ui.hoverId = at?.id ?? null;
    if (tile && ui.reached && !at) {
      const node = ui.reached.get(`${tile.x},${tile.y}`);
      ui.path = node ? pathTo(ui.reached, tile.x, tile.y) : null;
    } else {
      ui.path = null;
    }
  }

  function handleClick(x, y) {
    // End round button.
    const b = LAYOUT.endBtn;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      endTurn();
      return;
    }
    // Order rows.
    const o = LAYOUT.orders;
    if (x >= o.x && x <= o.x + o.w && y >= o.y + 34 && y <= o.y + o.h) {
      const rows = orderList().length;
      const rowH = Math.min(64, (o.h - 44) / Math.max(1, rows));
      const idx = Math.floor((y - o.y - 34) / rowH);
      if (idx >= 0 && idx < rows) {
        ui.orderIndex = idx;
        return;
      }
    }
    const tile = pickTile(state.board, view, x, y);
    if (!tile) return;
    const at = state.units.find((u) => u.alive && u.x === tile.x && u.y === tile.y);
    if (at && at.side === 'squad' && at.id !== ui.selectedId) {
      select(at);
      return;
    }
    const unit = selected();
    if (!unit) return;
    if (at && at.side === 'foe') {
      ui.hoverId = at.id;
      commitTarget(at);
      return;
    }
    // Move: a click on a reachable tile.
    if (!at && ui.reached?.has(`${tile.x},${tile.y}`)) {
      const node = ui.reached.get(`${tile.x},${tile.y}`);
      unit.x = tile.x;
      unit.y = tile.y;
      unit.moved = true;
      unit.ap = Math.max(0, unit.ap - node.cost * 4);
      logLine(state, `${unit.name} moves to ${unit.x},${unit.y}`, 'plain');
      select(unit);
    }
  }

  function commitTarget(target) {
    const unit = selected();
    if (!unit) return;
    const order = currentOrder();
    if (!order) return;
    if (order.skill.id === 'push') {
      const res = takePush(state, unit, target);
      if (res.ok) ui.toast = `${target.name} pushed · chain ${res.record.chain}`;
      if (res.ok) ui.hoverId = null;
    } else if (['heal', 'buff', 'place'].includes(order.skill.kind)) {
      const res = takeSupport(state, unit, order.skill.kind === 'place' ? { x: target.x, y: target.y } : target, order.skill);
      if (res.ok) ui.toast = `${order.skill.name} issued`;
    } else {
      const res = takeAttack(state, unit, target, order.skill);
      if (res.ok) ui.toast = res.record.hit ? `${res.record.damage} damage` : 'miss';
      if (res.ok && res.record.killed) ui.hoverId = null;
    }
    if (state.outcome) finish();
    select(unit);
  }
  screen.commitTarget = commitTarget;

  function endTurn() {
    if (state.outcome) { finish(); return; }
    endRound(state);
    computeTurnOrder(state);
    const next = squadUnits(state)[0];
    if (next) select(next);
    if (state.outcome) finish();
  }
  screen.endTurn = endTurn;

  function finish() {
    if (onEnd) onEnd(state);
  }
  screen.finish = finish;

  function handleKey(key) {
    const k = key.toLowerCase();
    if (k === ' ' || k === 'enter') endTurn();
    else if (k === 'tab') {
      const list = squadUnits(state);
      const i = list.findIndex((u) => u.id === ui.selectedId);
      if (list.length) select(list[(i + 1) % list.length]);
    } else if (/^[1-3]$/.test(k)) {
      ui.orderIndex = Number(k) - 1;
    } else if (k === 'escape') {
      select(null);
    }
  }

  // Start on the first squad unit.
  if (squadUnits(state)[0]) select(squadUnits(state)[0]);
  return screen;
}

/** The real counts of the data tables, for the footer strip. */
export const COUNTS = await (async () => {
  const [c, s, r, ru, f, b, m, t, e, me, d] = await Promise.all([
    import('../data/classes.js'), import('../data/skills.js'), import('../data/relics.js'),
    import('../data/runes.js'), import('../data/foes.js'), import('../data/bosses.js'),
    import('../data/maps.js'), import('../data/terraces.js'), import('../data/edicts.js'),
    import('../data/medals.js'), import('../data/difficulties.js'),
  ]);
  return {
    classes: c.CLASSES.length, skills: s.SKILLS.length, relics: r.RELICS.length, runes: ru.RUNES.length,
    foes: f.FOES.length, bosses: b.BOSSES.length, maps: m.MAPS.length, terrains: t.TERRAINS.length,
    edicts: e.EDICTS.length, medals: me.MEDALS.length, acts: 3, difficulties: d.DIFFICULTIES.length,
  };
})();
