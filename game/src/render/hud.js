// The heads-up display: the header, the turn order rail, the boss telegraph
// card, the priced orders, the exact-math preview, the relay meter and the
// footer spec strip. The HUD draws a model the screen prepares; it never reads
// the battle directly, so the numbers on screen are the numbers it was given.
import { COLORS, FONTS, alpha, card, chevron, pill, roundRect, shade, text, textWidth, waves } from './theme.js';
import { drawShape } from './shapes.js';

/** The paper header band with the logo, the round and the difficulty. */
export function drawHeader(ctx, model) {
  const { width, round, stormColumn, stormTotal, difficulty, signal, signalCap, title = 'SIGNALFALL', subtitle = 'TACTICS ON THE TERRACED EBB' } = model;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 68);
  g.addColorStop(0, alpha(COLORS.paper, 0.97));
  g.addColorStop(1, alpha(COLORS.paper, 0.72));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, 68);
  ctx.fillStyle = COLORS.line;
  ctx.fillRect(0, 67, width, 1.5);
  ctx.restore();

  // Logo mark: a signal tower glyph.
  ctx.save();
  ctx.translate(34, 34);
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.moveTo(-7, 14); ctx.lineTo(-2, -12); ctx.lineTo(2, -12); ctx.lineTo(7, 14); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.signal;
  ctx.beginPath(); ctx.arc(0, -14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  waves(ctx, 58, 20, 5, COLORS.signal);

  text(ctx, title, 76, 38, { font: FONTS.display, fill: COLORS.ink, spacing: 1 });
  text(ctx, subtitle, 78, 55, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 2.4 });

  // Right side: round, storm column, difficulty.
  let x = width - 26;
  const chips = [
    { label: `SIGNAL ${signal}/${signalCap}`, fill: alpha(COLORS.signalBright, 0.25), ink: '#7a5600', border: COLORS.signal },
    { label: `STORM COL ${stormColumn}/${stormTotal}`, fill: alpha(COLORS.storm, 0.12), ink: COLORS.stormInk, border: COLORS.stormBright },
    { label: `ROUND ${round}`, fill: COLORS.paperDeep, ink: COLORS.ink, border: COLORS.lineStrong },
    { label: difficulty.toUpperCase(), fill: alpha(COLORS.bossBright, 0.12), ink: COLORS.boss, border: COLORS.bossBright },
  ];
  for (const chip of chips) {
    const w = textWidth(ctx, chip.label, FONTS.tiny) + 18;
    x -= w;
    roundRect(ctx, x, 22, w, 24, 12);
    ctx.fillStyle = chip.fill;
    ctx.fill();
    ctx.strokeStyle = chip.border;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, chip.label, x + 9, 35, { font: FONTS.tiny, fill: chip.ink, baseline: 'middle' });
    x -= 8;
  }
}

/** A plain paper band with a title, a subtitle and right-aligned chips. */
export function drawBand(ctx, { width, title, subtitle, chips = [] }) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 68);
  g.addColorStop(0, alpha(COLORS.paper, 0.97));
  g.addColorStop(1, alpha(COLORS.paper, 0.72));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, 68);
  ctx.fillStyle = COLORS.line;
  ctx.fillRect(0, 67, width, 1.5);
  ctx.restore();

  ctx.save();
  ctx.translate(34, 34);
  ctx.fillStyle = COLORS.ink;
  ctx.beginPath();
  ctx.moveTo(-7, 14); ctx.lineTo(-2, -12); ctx.lineTo(2, -12); ctx.lineTo(7, 14); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.signal;
  ctx.beginPath();
  ctx.arc(0, -14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  waves(ctx, 58, 20, 5, COLORS.signal);
  text(ctx, title, 76, 38, { font: FONTS.h1, fill: COLORS.ink, spacing: 1 });
  text(ctx, subtitle, 78, 55, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 2.4 });

  let x = width - 26;
  for (const chip of chips) {
    const cw = textWidth(ctx, chip.label, FONTS.tiny) + 18;
    x -= cw;
    roundRect(ctx, x, 22, cw, 24, 12);
    ctx.fillStyle = chip.fill ?? COLORS.paperDeep;
    ctx.fill();
    ctx.strokeStyle = chip.border ?? COLORS.lineStrong;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, chip.label, x + 9, 35, { font: FONTS.tiny, fill: chip.ink ?? COLORS.ink, baseline: 'middle' });
    x -= 8;
  }
}

/** The turn order rail: one chip per actor, the current one raised. */
export function drawTurnRail(ctx, model, x, y, w) {
  const { entries, currentId } = model;
  card(ctx, x, y, w, 40, { radius: 8, border: COLORS.line, shadow: false, fill: alpha(COLORS.paper, 0.9) });
  text(ctx, 'TURN ORDER', x + 12, y + 16, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.4 });
  let cx = x + 12;
  const chipW = 82;
  entries.slice(0, Math.floor((w - 100) / (chipW + 5))).forEach((e, i) => {
    const cy = y + 23;
    const active = e.id === currentId;
    roundRect(ctx, cx, cy, chipW, 12, 6);
    ctx.fillStyle = e.side === 'squad' ? alpha(e.tint, 0.35) : alpha(e.tint, 0.22);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx + 6, cy + 6, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = e.tint;
    ctx.fill();
    text(ctx, e.name.toUpperCase().slice(0, 10), cx + 12, cy + 7, { font: FONTS.tiny, fill: COLORS.ink, baseline: 'middle' });
    if (active) chevron(ctx, cx + chipW / 2, y + 20, 4, 'down', COLORS.ink);
    cx += chipW + 5;
    if (i === entries.filter((x2) => x2.side === 'squad').length - 1) {
      cx += 6;
      ctx.fillStyle = COLORS.lineStrong;
      ctx.fillRect(cx - 4, cy - 1, 1.5, 14);
    }
  });
  text(ctx, 'SQUAD ▸ FOES', x + w - 92, y + 24, { font: FONTS.tiny, fill: COLORS.inkFaint });
}

/** The boss telegraph card: what will land, where, for how much. */
export function drawBossCard(ctx, model, x, y, w, h) {
  const { bossName, label, dmg, tiles, shape, round, mini } = model;
  card(ctx, x, y, w, h, { accent: COLORS.bossBright, border: COLORS.bossBright, fill: COLORS.paper });
  text(ctx, 'BOSS TELEGRAPH', x + 16, y + 20, { font: FONTS.tiny, fill: COLORS.boss, spacing: 1.6 });
  text(ctx, bossName.toUpperCase(), x + 16, y + 40, { font: FONTS.h2, fill: COLORS.ink });
  const w2 = pill(ctx, label.toUpperCase(), x + 16, y + 50, { fill: alpha(COLORS.kill, 0.12), ink: COLORS.kill, border: COLORS.kill, h: 18 });
  pill(ctx, `LANDS R${round + 1}`, x + 20 + w2, y + 50, { fill: alpha(COLORS.bossBright, 0.12), ink: COLORS.boss, border: COLORS.bossBright, h: 18 });

  // A mini grid of the slam shape, then the exact damage under it.
  let afterMini = y + 64;
  if (mini) {
    const size = Math.max(4, Math.min(15, Math.floor((h - 132) / mini.h) - 2));
    const gx = x + 18;
    const gy = y + 80;
    afterMini = gy + mini.h * (size + 2);
    for (let my = 0; my < mini.h; my++) {
      for (let mx = 0; mx < mini.w; mx++) {
        const hit = mini.tiles.some((t) => t.x === mx && t.y === my);
        const you = mini.units.some((u) => u.x === mx && u.y === my);
        roundRect(ctx, gx + mx * (size + 2), gy + my * (size + 2), size, size, 2);
        ctx.fillStyle = hit ? alpha(COLORS.kill, 0.55) : alpha(COLORS.ink, 0.06);
        ctx.fill();
        if (you) {
          ctx.beginPath();
          ctx.arc(gx + mx * (size + 2) + size / 2, gy + my * (size + 2) + size / 2, size * 0.26, 0, Math.PI * 2);
          ctx.fillStyle = COLORS.squad;
          ctx.fill();
        }
      }
    }
  }

  // The damage line, exact.
  const lineY = Math.max(afterMini + 14, y + h - 26);
  text(ctx, `${String(shape).toUpperCase()} · ${tiles} TILES`, x + 16, lineY - 14, { font: FONTS.tiny, fill: COLORS.inkSoft });
  text(ctx, `${dmg}`, x + 16, lineY + 12, { font: FONTS.num, fill: COLORS.kill });
  text(ctx, 'DMG ON EACH TILE', x + 16 + textWidth(ctx, `${dmg}`, FONTS.num) + 8, lineY + 12, { font: FONTS.tiny, fill: COLORS.inkSoft });
}

/** The priced orders, numbered 1-3. */
export function drawOrdersCard(ctx, model, x, y, w, h) {
  const { orders, signal, signalCap, selected } = model;
  card(ctx, x, y, w, h, { border: COLORS.lineStrong });
  text(ctx, 'ORDERS', x + 16, y + 22, { font: FONTS.h3, fill: COLORS.ink, spacing: 1.2 });
  text(ctx, `SIGNAL ${signal}/${signalCap}`, x + w - 16, y + 22, { font: FONTS.tiny, fill: COLORS.inkSoft, align: 'right' });

  const rowH = Math.min(64, (h - 44) / Math.max(1, orders.length));
  orders.forEach((o, i) => {
    const ry = y + 34 + i * rowH;
    const on = selected === i;
    roundRect(ctx, x + 10, ry, w - 20, rowH - 6, 7);
    ctx.fillStyle = on ? alpha(COLORS.signal, 0.16) : i % 2 ? alpha(COLORS.ink, 0.03) : 'transparent';
    if (on || i % 2) ctx.fill();
    if (on) {
      ctx.strokeStyle = COLORS.signal;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    // Number badge.
    ctx.beginPath();
    ctx.arc(x + 28, ry + (rowH - 6) / 2, 10, 0, Math.PI * 2);
    ctx.fillStyle = on ? COLORS.ink : COLORS.paperDeep;
    ctx.fill();
    ctx.strokeStyle = COLORS.lineStrong;
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, String(i + 1), x + 28, ry + (rowH - 6) / 2 + 1, { font: FONTS.h3, fill: on ? COLORS.paper : COLORS.ink, align: 'center', baseline: 'middle' });

    text(ctx, o.name.toUpperCase(), x + 46, ry + 18, { font: FONTS.h3, fill: COLORS.ink });
    text(ctx, o.price, x + 46, ry + 34, { font: FONTS.tiny, fill: COLORS.inkSoft });
    if (o.tag) {
      const tw = textWidth(ctx, o.tag, FONTS.tiny) + 12;
      roundRect(ctx, x + w - 22 - tw, ry + 8, tw, 16, 8);
      ctx.fillStyle = o.tagColor ? alpha(o.tagColor, 0.16) : alpha(COLORS.ink, 0.06);
      ctx.fill();
      text(ctx, o.tag, x + w - 16 - tw, ry + 16, { font: FONTS.tiny, fill: o.tagColor ?? COLORS.inkSoft, baseline: 'middle' });
    }
    if (o.note) text(ctx, o.note, x + 46, ry + 48, { font: FONTS.tiny, fill: COLORS.inkFaint });
  });
}

/** The exact-math preview: HIT%, DMG range and KILL, each as a visible sum. */
export function drawPreviewMath(ctx, model, x, y, w, h) {
  const { hit, hitParts, min, max, dmgParts, kill, targetHp, targetName } = model;
  card(ctx, x, y, w, h, { border: COLORS.lineStrong, fill: COLORS.paper });
  text(ctx, `TARGET ${targetName.toUpperCase()}`, x + 16, y + 18, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.4 });

  const col = w / 3;
  const label = (str, lx) => text(ctx, str, lx, y + 34, { font: FONTS.tiny, fill: COLORS.inkSoft, spacing: 1.6 });
  const big = (str, lx, fill = COLORS.ink) => text(ctx, str, lx, y + 92, { font: FONTS.numBig, fill });
  const sum = (str, lx) => text(ctx, str, lx, y + 116, { font: FONTS.monoLarge ?? FONTS.mono, fill: COLORS.ink });
  const part = (str, lx) => text(ctx, str, lx, y + 138, { font: FONTS.mono, fill: COLORS.inkSoft });

  // HIT: the named parts are printed, then the total they add to. Zero parts
  // are left out of both lines, so the sum always reads as the whole.
  const hitShown = hitParts.filter((p) => p.value !== 0 || p.label === 'base');
  label('HIT', x + 18);
  big(`${hit}%`, x + 18);
  sum(`= ${hitShown.map((p) => (p.label === 'base' ? `${p.value}` : `${p.value >= 0 ? '+' : ''}${p.value}`)).join(' ')}`, x + 18);
  part(hitShown.map((p) => p.label).join(' · '), x + 18);

  // DMG: the weapon range then each bonus, in order. A part with a floor is
  // printed as a range; a zero bonus is left out rather than printed as +0.
  const dmgShown = dmgParts.filter((p, i) => i === 0 || p.value !== 0);
  label('DMG', x + col + 10);
  big(`${min}–${max}`, x + col + 10);
  sum(`= ${dmgShown.map((p) => (p.lo !== undefined ? `${p.lo}–${p.value}` : `${p.value >= 0 ? '+' : ''}${p.value}`)).join(' ')}`, x + col + 10);
  part(dmgShown.map((p) => p.label).join(' · '), x + col + 10);

  // KILL: the max against the target's HP.
  const kx = x + col * 2 + 10;
  label('KILL', kx);
  big(kill ? 'YES' : 'NO', kx, kill ? COLORS.kill : COLORS.inkSoft);
  sum(`${max} ${kill ? '≥' : '<'} ${targetHp}`, kx);
  part(kill ? 'max dmg covers its HP' : `needs ${targetHp - max} more`, kx);

  // Section dividers.
  ctx.save();
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + col * i, y + 26);
    ctx.lineTo(x + col * i, y + h - 10);
    ctx.stroke();
  }
  ctx.restore();
}

/** The relay meter: range, signal pips, AP. */
export function drawRelayMeter(ctx, model, x, y, w, h) {
  const { range, signal, signalCap, ap, apMax, inRelay, source, sourceDistance, unitName } = model;
  card(ctx, x, y, w, h, { border: COLORS.lineStrong });
  text(ctx, 'RELAY', x + 16, y + 20, { font: FONTS.tiny, fill: COLORS.inkSoft, spacing: 1.6 });
  text(ctx, `${range}`, x + 16, y + 50, { font: FONTS.num, fill: COLORS.ink });
  text(ctx, 'RANGE', x + 16 + textWidth(ctx, `${range}`, FONTS.num) + 6, y + 50, { font: FONTS.tiny, fill: COLORS.inkSoft });
  const w2 = pill(ctx, inRelay ? 'IN RELAY' : 'OUT OF RELAY', x + w - 116, y + 10, {
    fill: inRelay ? alpha(COLORS.good, 0.14) : alpha(COLORS.kill, 0.12),
    ink: inRelay ? COLORS.good : COLORS.kill,
    border: inRelay ? COLORS.good : COLORS.kill,
    h: 18,
  });
  text(ctx, `${unitName} · ${sourceDistance} from ${source}`, x + 16, y + 66, { font: FONTS.tiny, fill: COLORS.inkFaint });

  // Signal pips.
  const pipW = (w - 32 - (signalCap - 1) * 3) / signalCap;
  for (let i = 0; i < signalCap; i++) {
    roundRect(ctx, x + 16 + i * (pipW + 3), y + 80, pipW, 9, 2);
    ctx.fillStyle = i < signal ? COLORS.signal : alpha(COLORS.ink, 0.1);
    ctx.fill();
  }
  // AP bar.
  text(ctx, 'AP', x + 16, y + 106, { font: FONTS.tiny, fill: COLORS.inkSoft });
  text(ctx, `${ap}/${apMax}`, x + 38, y + 106, { font: FONTS.mono, fill: COLORS.ink });
  roundRect(ctx, x + 16, y + 112, w - 32, 9, 4);
  ctx.fillStyle = alpha(COLORS.ink, 0.1);
  ctx.fill();
  roundRect(ctx, x + 16, y + 112, (w - 32) * Math.max(0, ap / apMax), 9, 4);
  ctx.fillStyle = COLORS.squadBright;
  ctx.fill();
}

/** The footer spec strip: the real counts of every table. */
export function drawFooterSpec(ctx, counts, width, y) {
  ctx.save();
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, y, width, 30);
  ctx.fillStyle = COLORS.lineStrong;
  ctx.fillRect(0, y, width, 1.5);
  const items = [
    ['CLASSES', counts.classes], ['SKILLS', counts.skills], ['RELICS', counts.relics], ['RUNES', counts.runes],
    ['FOES', counts.foes], ['BOSSES', counts.bosses], ['MAPS', counts.maps], ['TERRAINS', counts.terrains],
    ['EDICTS', counts.edicts], ['MEDALS', counts.medals], ['ACTS', counts.acts], ['DIFFICULTIES', counts.difficulties],
  ];
  let x = 20;
  for (const [label, n] of items) {
    text(ctx, String(n), x, y + 13, { font: FONTS.h3, fill: COLORS.ink });
    const nw = textWidth(ctx, String(n), FONTS.h3);
    text(ctx, label, x + nw + 4, y + 13, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 0.6 });
    x += nw + 4 + textWidth(ctx, label, FONTS.tiny) + 10;
    ctx.fillStyle = COLORS.line;
    ctx.fillRect(x - 5, y + 6, 1, 9);
  }
  ctx.restore();
}

/** The selected unit's card: name, class, HP, statuses. */
export function drawUnitCard(ctx, model, x, y, w, h) {
  const { name, cls, hp, maxHp, ap, maxAp, statuses, tint, shape } = model;
  card(ctx, x, y, w, h, { border: COLORS.lineStrong });
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 30, y + 32, 20, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.paperDeep;
  ctx.fill();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  drawShape(ctx, shape, x + 30, y + 32, 16, tint);
  ctx.restore();
  text(ctx, name.toUpperCase(), x + 58, y + 26, { font: FONTS.h3, fill: COLORS.ink });
  const sub = cls.toUpperCase() === name.toUpperCase() ? 'SQUAD' : cls.toUpperCase();
  text(ctx, sub, x + 58, y + 42, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1 });
  // HP and AP bars.
  roundRect(ctx, x + 58, y + 50, w - 74, 7, 3);
  ctx.fillStyle = alpha(COLORS.ink, 0.1);
  ctx.fill();
  roundRect(ctx, x + 58, y + 50, (w - 74) * Math.max(0, hp / maxHp), 7, 3);
  ctx.fillStyle = COLORS.squadBright;
  ctx.fill();
  text(ctx, `${hp}/${maxHp} HP · ${ap}/${maxAp} AP`, x + 58, y + 70, { font: FONTS.tiny, fill: COLORS.inkSoft });
  if (statuses.length > 0) {
    let sx = x + 16;
    for (const s of statuses.slice(0, 4)) {
      const pw = pill(ctx, s.toUpperCase(), sx, y + h - 24, { h: 16, fill: alpha(COLORS.signal, 0.14), ink: '#7a5600', border: COLORS.signal });
      sx += pw + 4;
    }
  }
}

/** A thin log ticker of the last events. */
export function drawLog(ctx, log, x, y, w, h) {
  card(ctx, x, y, w, h, { border: COLORS.line, shadow: false, fill: alpha(COLORS.paper, 0.92) });
  text(ctx, 'SIGNAL LOG', x + 12, y + 17, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.2 });
  const rows = log.slice(-4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  rows.forEach((entry, i) => {
    const tone = entry.tone === 'kill' ? COLORS.kill : entry.tone === 'storm' ? COLORS.stormInk : entry.tone === 'miss' ? COLORS.miss : entry.tone === 'bad' ? COLORS.foe : COLORS.inkSoft;
    text(ctx, `R${entry.round}`, x + 12, y + 34 + i * 15, { font: FONTS.tiny, fill: COLORS.inkFaint });
    let line = entry.text;
    while (textWidth(ctx, line, FONTS.tiny) > w - 48 && line.length > 8) line = line.slice(0, -2);
    text(ctx, line === entry.text ? line : `${line}…`, x + 36, y + 34 + i * 15, { font: FONTS.tiny, fill: tone });
  });
  ctx.restore();
}

/** The interaction prompt at the bottom of the board: "click a foe to preview". */
export function drawPrompt(ctx, str, x, y, { align = 'center', fill = COLORS.ink } = {}) {
  ctx.save();
  const w = textWidth(ctx, str, FONTS.h3) + 24;
  const bx = align === 'center' ? x - w / 2 : x;
  roundRect(ctx, bx, y - 14, w, 24, 12);
  ctx.fillStyle = alpha(COLORS.paper, 0.94);
  ctx.fill();
  ctx.strokeStyle = COLORS.lineStrong;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, str, bx + 12, y + 2, { font: FONTS.h3, fill });
  ctx.restore();
}
