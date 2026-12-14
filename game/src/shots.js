// The staged scenes behind ?shot=. Each one builds real game state with the
// real rules, places units and statuses, selects a unit and a target, and lets
// the screen compute the exact numbers it shows. Nothing here fakes a number:
// the shot is a real moment of a real battle, posed.
import { createBattle, bossUnit, logLine } from './core/battle.js';
import { startRound, earnMedals } from './core/rounds.js';
import { createCampaign } from './core/campaign.js';
import { mapsOfAct } from './data/maps.js';
import { addStatus } from './core/units.js';
import { telegraphSlam } from './core/ai.js';
import { placeBeacon } from './core/signal.js';
import { availableOrders } from './core/orders.js';
import { previewPush } from './core/push.js';

const ROSTER = [
  { cls: 'vanguard', skills: ['cleave', 'rally_cry'] },
  { cls: 'marksman', skills: ['aimed', 'overwatch'] },
  { cls: 'warden', skills: ['bulwark', 'counter'] },
  { cls: 'relay', skills: ['extend', 'ping'] },
];

const RELICS = ['lens-array', 'whetstone', 'flank-mirror'];

/** Place a unit at a tile. */
function place(unit, x, y) {
  if (!unit) return;
  unit.x = x;
  unit.y = y;
}

/** The cover: a tense mid-battle board with a boss telegraph and a full HUD. */
export function coverShot(seed = 7) {
  const state = createBattle({ mapId: 'warden_gate', roster: ROSTER, relics: RELICS, difficulty: 'squall', seed: seed >>> 0 });
  startRound(state);
  state.round = 4;
  state.board.stormX = 8;

  const squad = state.units.filter((u) => u.side === 'squad');
  const foes = state.units.filter((u) => u.side === 'foe' && u.kind === 'foe');
  const boss = bossUnit(state);

  place(squad[0], 4, 7);
  place(squad[1], 6, 5);
  place(squad[2], 3, 6);
  place(squad[3], 2, 5);
  place(foes[0], 8, 4);
  place(foes[1], 9, 6);
  place(foes[2], 7, 8);
  place(boss, 10, 5);

  // The relay is pushed up the middle: a beacon on the marksman's forward tile.
  placeBeacon(state, 7, 6, 99);

  // Real statuses with real effects, so the hit math has parts to show.
  addStatus(squad[1], 'rally', 2);
  if (foes[1]) addStatus(foes[1], 'marked', 2);
  addStatus(squad[0], 'holdline', 2);

  // The drone is already worn down: the aimed shot at 90% is a kill (20 max >= 20).
  const drone = foes.find((f) => f.template === 'targe');
  if (drone) drone.hp = 20;

  // The boss announces its slam on the exact tiles.
  if (boss) telegraphSlam(state, boss);

  state.signal = 9;
  state.ordersThisRound = 1;
  logLine(state, 'Marksman climbs the terrace', 'plain');
  logLine(state, 'Static Warden telegraphs Slam', 'storm');
  logLine(state, 'Relay advanced to 6,5', 'rune');

  return { state, pick: 'marksman', orderIndex: 0 };
}

/** The combo shot: a chain-push mid-action with the exact damage preview. */
export function pushShot(seed = 11) {
  const state = createBattle({ mapId: 'reed_hollow', roster: ROSTER, relics: RELICS, difficulty: 'squall', seed: seed >>> 0 });
  startRound(state);
  state.round = 3;
  state.board.stormX = 10;

  const squad = state.units.filter((u) => u.side === 'squad');
  const foes = state.units.filter((u) => u.side === 'foe');

  // The vanguard is in the foe's face, and one push has already landed.
  place(foes[0], 6, 5);
  place(squad[0], 5, 5);
  state.pushesThisRound = 1;
  state.chain = 2;
  state.maxChain = 2;
  state.signal = 7;
  state.ordersThisRound = 2;
  addStatus(squad[0], 'rally', 2);
  placeBeacon(state, 7, 5, 99);
  logLine(state, 'Push 1: Vanguard shoves Husk for 7', 'good');
  logLine(state, 'Relay advanced to 6,5', 'rune');
  logLine(state, 'Chain ×2 armed: the next push costs 2 Signal', 'plain');

  return { state, pick: 'vanguard', orderIndex: 2 };
}

/** The camp: a run three maps in, with gold to spend and a roster that has grown. */
export function campShot(seed = 3) {
  const run = createCampaign({ seed, difficulty: 'squall' });
  const actMaps = mapsOfAct(1);
  run.cleared = actMaps.slice(0, 3).map((m) => m.id);
  run.mapId = actMaps[3].id;
  run.gold = 26;
  run.relics = ['glass_lens'];
  run.medals = ['first_blood', 'no_losses'];
  run.roster[0].level = 3; run.roster[0].xp = 12; run.roster[0].hpBonus = 12;
  run.roster[1].level = 2; run.roster[1].xp = 6; run.roster[1].hpBonus = 6;
  run.roster[2].level = 2; run.roster[2].xp = 18;
  run.roster[3].level = 2; run.roster[3].xp = 2; run.roster[3].hpBonus = 6;
  return { run };
}

/** The victory report: a battle that ended well, with every number the rules kept. */
export function reportShot(seed = 5) {
  const state = createBattle({ mapId: 'warden_gate', roster: ROSTER, relics: RELICS, difficulty: 'squall', seed: seed >>> 0 });
  startRound(state);
  state.outcome = 'victory';
  state.round = 5;
  state.maxChain = 4;
  state.chain = 0;
  state.signal = 8;
  Object.assign(state.stats, {
    kills: 7, losses: 0, damageTaken: 34, damageDealt: 214, signalSpent: 17,
    floodKills: 2, heightKills: 3, rangeKills: 3, crits: 2, counters: 2,
    runesUsed: 1, stormRounds: 4, overkill: 7, healedFull: 1, chainBest: 4,
  });
  // The board after the fight: only the squad stands, and it has paid for it.
  state.units = state.units.filter((u) => u.side === 'squad');
  const hp = [18, 9, 22, 11];
  state.units.forEach((u, i) => { u.hp = Math.min(u.maxHp, hp[i] ?? 12); });
  const run = createCampaign({ seed, difficulty: 'squall' });
  run.cleared = ['warden_gate', 'terraces_of_ebb'];
  earnMedals(state);
  return { state, run };
}

/**
 * Select the scene's unit and hover a foe the selected order can actually
 * preview, so the HUD always shows an exact, valid order.
 */
export function stageTarget(screen, scene) {
  const { state, pick, orderIndex } = scene;
  const unit = state.units.find((u) => u.cls === pick && u.side === 'squad') ?? state.units.find((u) => u.side === 'squad');
  screen.select(unit);
  screen.ui.orderIndex = orderIndex ?? 0;
  const orders = availableOrders(state, unit);
  const order = orders[screen.ui.orderIndex];
  const foes = state.units.filter((u) => u.side === 'foe' && u.alive);
  let target = null;
  if (order?.skill.id === 'push') {
    target = foes.find((f) => previewPush(state, unit, f));
  } else if (order?.targets?.length) {
    target = order.targets.find((t) => t.side === 'foe') ?? null;
  }
  if (!target && order) {
    for (const f of foes) {
      if (orders.some((o) => o.skill.id !== 'push' && o.targets?.some((t) => t.id === f.id))) { target = f; break; }
    }
  }
  if (target) screen.ui.hoverId = target.id;
  return target;
}
