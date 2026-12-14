// The signal economy: what an order costs, how far the relay reaches and
// whether a unit acts at full AP. Every order is priced before it is issued,
// and out-of-relay units pay part of their AP for acting at all.
import { distance, tileAt } from './grid.js';
import { getSkill } from '../data/skills.js';

export const SIGNAL_START = 10;
export const SIGNAL_CAP = 14;
export const SIGNAL_GAIN = 2;
/** AP a squad unit keeps when it acts outside the relay: half, rounded down. */
export const OUT_OF_RELAY_AP = 0.5;

/** The relay range of the squad this round: the best source, relics included. */
export function relayRange(state) {
  let best = 2;
  for (const u of state.units) {
    if (!u.alive || u.side !== 'squad') continue;
    let r = u.cls === 'relay' ? 4 : 2;
    if (u.statuses.extend) r += 1;
    if (u.statuses.lantern) r += 2;
    if (u.statuses.relaystand) r = Math.max(r, 3);
    if (state.edict.effect === 'relay_range') r += state.edict.value;
    r += u.cls === 'relay' ? state.relicValue('relay_range', 0) : 0;
    best = Math.max(best, r);
  }
  for (const tile of state.board.tiles) {
    if (tile.beacon > 0) best = Math.max(best, 3 + state.relicValue('relay_radius', 0));
  }
  return best;
}

/** The nearest relay source to a unit: a squad unit or a beacon, with its distance. */
export function relaySource(state, unit) {
  let best = null;
  for (const u of state.units) {
    if (!u.alive || u.side !== 'squad') continue;
    const d = distance(u.x, u.y, unit.x, unit.y);
    if (!best || d < best.distance) best = { x: u.x, y: u.y, distance: d, name: u.name, id: u.id };
  }
  for (const tile of state.board.tiles) {
    if (tile.beacon <= 0) continue;
    const d = distance(tile.x, tile.y, unit.x, unit.y);
    if (!best || d < best.distance) best = { x: tile.x, y: tile.y, distance: d, name: 'Beacon', id: 'beacon' };
  }
  return best;
}

/**
 * A unit's signal state this round: in range, the source and its distance,
 * and the AP share it gets. A unit with the rebroadcast status is always
 * treated as in range.
 */
export function signalState(state, unit) {
  const range = relayRange(state);
  const source = relaySource(state, unit);
  const inRelay = !!unit.statuses.rebroadcast || (source !== null && source.distance <= range);
  const apShare = inRelay || unit.side !== 'squad' ? 1 : OUT_OF_RELAY_AP;
  return { range, source, inRelay, apShare };
}

/** AP a squad unit has this round, after the relay share and relics. */
export function roundAp(state, unit) {
  const { apShare } = signalState(state, unit);
  let ap = Math.round(unit.maxAp * apShare);
  if (unit.side === 'squad') ap += state.relicValue('ap', 0);
  return ap;
}

/**
 * The Signal price of an order: 1 per 10 AP of its price, at least 1, plus
 * the edict, minus a relic. A 48 AP order costs 5.
 */
export function orderCost(state, skill) {
  if (!skill) return 1;
  let cost = Math.max(1, Math.round(skill.ap / 10));
  if (state.edict.effect === 'order_cost') cost += state.edict.value;
  if (state.ordersThisRound === 0) cost = Math.max(1, cost - (state.relicValue('double_order', 0) > 0 ? Math.floor(cost / 4) : 0));
  return Math.max(0, cost);
}

/** The AP an order takes from the unit. */
export function orderAp(skill) {
  return skill ? skill.ap : 40;
}

/** Can the squad afford this order: AP and Signal both. */
export function canAfford(state, unit, skill) {
  return unit.ap >= orderAp(skill) && state.signal >= orderCost(state, skill);
}

/** Chain-push: a second shove in the same round costs less Signal. */
export function chainCost(state, pushesThisRound) {
  if (pushesThisRound === 0) return 0;
  return Math.max(1, 2 + pushesThisRound - state.relicValue('chain_signal', 0));
}

/** The signal price line for the HUD, e.g. "Signal 3 · AP 48". */
export function priceLine(state, skill) {
  return `Signal ${orderCost(state, skill)} · AP ${orderAp(skill)}`;
}

/** A beacon on a tile: a fixed relay source for a number of rounds. */
export function placeBeacon(state, x, y, rounds = 99) {
  const tile = tileAt(state.board, x, y);
  if (!tile) return false;
  tile.beacon = rounds;
  return true;
}

/** The skill's display name (the fallback is the unit's plain attack). */
export function skillName(skill) {
  return skill ? skill.name : 'Strike';
}

/** The skill object by id, or null. */
export function skillOf(id) {
  return getSkill(id) ?? null;
}
