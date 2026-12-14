// The battle: one map fought round by round. This module builds a battle from
// a map, a squad and the camp's relics, and answers questions about it (who is
// where, what is in range, what the relay reaches). Orders, rounds and the foe
// AI live beside it and change the state these functions read.
import { getBoss } from '../data/bosses.js';
import { getDifficulty } from '../data/difficulties.js';
import { getEdict } from '../data/edicts.js';
import { getMap, MAP_LEGEND } from '../data/maps.js';
import { getRelic } from '../data/relics.js';
import { getRune } from '../data/runes.js';
import { getSkill } from '../data/skills.js';
import { getFoe } from '../data/foes.js';
import { createBoard, distance, tileAt, tileKey, tileAt as tile } from './grid.js';
import { createRandom, rollInt } from './random.js';
import { makeBossUnit, makeFoeUnit, makeSquadUnit, resetUnitIds } from './units.js';

export const SQUAD_START_SIGNAL = 10;
export const SIGNAL_CAP = 14;

/** The relic effect value on a battle (0 when the relic is not carried). */
export function relicValue(state, effect, fallback = 0) {
  for (const id of state.relics) {
    const relic = getRelic(id);
    if (relic && relic.effect === effect) return relic.value;
  }
  return fallback;
}

/**
 * Build a battle.
 *   mapId       the map
 *   roster      squad entries: { cls, skills, hpBonus }
 *   relics      relic ids carried into this map
 *   runes       rune ids drafted for this map
 *   difficulty  difficulty id
 *   seed        the battle's seed (every roll derives from it)
 */
export function createBattle({ mapId, roster, relics = [], runes = [], difficulty = 'squall', seed = 1 }) {
  const map = getMap(mapId);
  if (!map) throw new Error(`unknown map ${mapId}`);
  resetUnitIds();
  const diff = getDifficulty(difficulty);
  const board = createBoard(map.grid, MAP_LEGEND);
  board.stormX = board.width + 1;

  const state = {
    map,
    mapId,
    board,
    seed: seed >>> 0,
    difficulty: diff,
    edict: getEdict(map.edict ?? 'none'),
    relics,
    runes: runes.map((id) => ({ id, used: false })),
    units: [],
    round: 1,
    phase: 'squad',
    signal: SQUAD_START_SIGNAL + relicValueOf(relics, 'signal_start'),
    signalCap: SIGNAL_CAP + relicValueOf(relics, 'signal_cap'),
    ordersThisRound: 0,
    pushesThisRound: 0,
    chain: 0,
    maxChain: 0,
    log: [],
    stats: {
      kills: 0, losses: 0, damageTaken: 0, damageDealt: 0, signalSpent: 0,
      floodKills: 0, heightKills: 0, rangeKills: 0, crits: 0, counters: 0,
      runesUsed: 0, stormRounds: 0, overkill: 0, healedFull: 0, chainBest: 0,
    },
    medals: [],
    outcome: null,
    turnOrder: [],
    activeUnit: null,
    deployDone: false,
  };
  state.relicValue = (effect, fallback = 0) => relicValue(state, effect, fallback);
  state.seedRoll = (key) => battleRoll(state, key);
  state.seedInt = (key, min, max) => battleInt(state, key, min, max);

  // The squad deploys on the west edge in a two-column formation.
  const spots = [
    { x: 1, y: 2 }, { x: 1, y: 4 }, { x: 1, y: 6 }, { x: 0, y: 3 }, { x: 0, y: 5 }, { x: 1, y: 8 },
  ];
  roster.forEach((entry, i) => {
    const unit = makeSquadUnit(entry.cls);
    const spot = spots[i % spots.length];
    unit.x = spot.x;
    unit.y = spot.y;
    unit.maxHp += entry.hpBonus ?? 0;
    unit.hp = unit.maxHp;
    for (const skillId of entry.skills ?? []) if (!unit.skills.includes(skillId)) unit.skills.push(skillId);
    state.units.push(unit);
  });

  // Foes take the east side, spread along it.
  const foeIds = map.foes.slice();
  const extra = state.edict.effect === 'foe_count' ? state.edict.value : 0;
  if (extra > 0) for (let i = 0; i < extra; i++) foeIds.push(foeIds[i % foeIds.length]);
  if (extra < 0) foeIds.splice(foeIds.length + extra);
  const eastSpots = [
    { x: 10, y: 2 }, { x: 10, y: 4 }, { x: 10, y: 6 }, { x: 11, y: 3 }, { x: 11, y: 5 },
    { x: 9, y: 3 }, { x: 9, y: 6 }, { x: 11, y: 8 }, { x: 9, y: 8 }, { x: 10, y: 8 },
  ];
  foeIds.forEach((foeId, i) => {
    const foe = makeFoeUnit(foeId, diff.foe_hp, diff.foe_dmg);
    const spot = eastSpots[i % eastSpots.length];
    foe.x = spot.x;
    foe.y = spot.y;
    if (state.edict.effect === 'foe_hp') {
      foe.maxHp = Math.max(1, foe.maxHp + state.edict.value);
      foe.hp = foe.maxHp;
    }
    state.units.push(foe);
  });

  if (map.boss) {
    const boss = makeBossUnit(map.boss, diff.foe_hp, diff.foe_dmg);
    boss.x = 11;
    boss.y = 5;
    state.units.push(boss);
  }

  for (const unit of state.units) {
    if (unit.side === 'squad') {
      unit.hp += state.relicValue('camp_heal', 0);
      unit.maxHp += state.relicValue('camp_heal', 0);
    }
  }

  computeTurnOrder(state);
  return state;
}

function relicValueOf(relics, effect) {
  for (const id of relics) {
    const relic = getRelic(id);
    if (relic && relic.effect === effect) return relic.value;
  }
  return 0;
}

/** The living units. */
export function living(state) {
  return state.units.filter((u) => u.alive && u.hp > 0);
}

/** The squad's living units. */
export function squadUnits(state) {
  return living(state).filter((u) => u.side === 'squad');
}

/** The foes' living units. */
export function foeUnits(state) {
  return living(state).filter((u) => u.side === 'foe');
}

/** The unit on a tile (undefined if none). */
export function unitAt(state, x, y) {
  return living(state).find((u) => u.x === x && u.y === y);
}

/** The boss on the map (undefined if none or dead). */
export function bossUnit(state) {
  return living(state).find((u) => u.kind === 'boss');
}

/** The active squad unit of the squad phase. */
export function activeUnit(state) {
  return state.activeUnit ? state.units.find((u) => u.id === state.activeUnit) : null;
}

/** The turn order rail: this round's remaining actors, the squad first. */
export function computeTurnOrder(state) {
  const order = [];
  const squad = living(state).filter((u) => u.side === 'squad' && !u.acted);
  const foes = living(state).filter((u) => u.side === 'foe');
  squad.sort((a, b) => b.maxAp - a.maxAp + state.relicValue('initiative', 0));
  foes.sort((a, b) => b.maxAp - a.maxAp);
  for (const u of squad) order.push({ id: u.id, name: u.name, side: 'squad', tint: u.tint });
  for (const u of foes) order.push({ id: u.id, name: u.name, side: 'foe', tint: u.tint, boss: u.kind === 'boss' });
  state.turnOrder = order;
  return order;
}

/** Write one line to the battle log. */
export function logLine(state, text, tone = 'plain') {
  state.log.push({ round: state.round, text, tone });
  if (state.log.length > 60) state.log.shift();
}

/** Whether the squad may still act this round. */
export function squadCanAct(state) {
  return living(state).some((u) => u.side === 'squad' && !u.acted);
}

/** Distance between two units. */
export function unitDistance(a, b) {
  return distance(a.x, a.y, b.x, b.y);
}

/** The tile a unit stands on. */
export function tileOfUnit(state, unit) {
  return tile(state.board, unit.x, unit.y);
}

/** The tile key of a unit. */
export function unitKey(unit) {
  return tileKey(unit.x, unit.y);
}

/** Total HP of a side, for the HUD bars. */
export function sideHp(state, side) {
  const list = living(state).filter((u) => u.side === side);
  const hp = list.reduce((n, u) => n + u.hp, 0);
  const max = list.reduce((n, u) => n + u.maxHp, 0);
  return { hp, max, count: list.length };
}

/** A deterministic roll for the battle's seed and a key. */
export function battleRoll(state, key) {
  return createRandom((state.seed ^ hashKeyLocal(key)) >>> 0)();
}

function hashKeyLocal(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A deterministic integer roll in [min, max]. */
export function battleInt(state, key, min, max) {
  return rollInt(state.seed, key, min, max);
}

/** The rune object for a drafted rune slot. */
export function runeOf(state, slot) {
  return getRune(state.runes[slot]?.id);
}

/** The skill list a unit can use this battle (its own plus learned ones). */
export function unitSkills(unit) {
  return unit.skills.map((id) => getSkill(id)).filter(Boolean);
}

/** The foe template of a foe unit (for the bestiary). */
export function foeTemplate(unit) {
  return getFoe(unit.template);
}

/** The boss template of a boss unit. */
export function bossTemplate(unit) {
  return getBoss(unit.template);
}
