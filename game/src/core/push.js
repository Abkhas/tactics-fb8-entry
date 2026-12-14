// Push and chain-push: the turn's core choice. A push moves the relay one tile
// toward the storm and shoves a foe one tile back (or into a wall for damage).
// A second push in the same round is a chain-push: it costs less Signal and
// adds damage, so a squad that holds its Signal can turn one shove into a
// combo that ends on a kill. The preview before a push is exact: the shove
// path, the collision damage and the hit chance, all from the same roll.
import { canTarget, hitChance, previewOrder } from './combat.js';
import { logLine } from './battle.js';
import { chainCost, orderAp, placeBeacon, relayRange } from './signal.js';
import { addStatus, hasStatus } from './units.js';
import { heightAt, tileAt, inBounds } from './grid.js';
import { getTerrain } from '../data/terraces.js';

/** The damage of a collision shove: base plus chain plus terrace drop. */
export function pushDamage(state, pusher, target, chainLevel) {
  const base = 4 + (chainLevel > 0 ? 3 * chainLevel : 0) + state.relicValue('push_damage', 0);
  const drop = Math.max(0, heightAt(state.board, pusher.x, pusher.y) - heightAt(state.board, target.x, target.y));
  const wallBonus = isWallBehind(state.board, pusher, target) ? 3 : 0;
  return { min: base + drop + wallBonus, max: base + drop + wallBonus + 2, base, drop, wallBonus };
}

/** Is the tile behind the target (from the pusher) a wall, boulder or cliff. */
export function isWallBehind(board, pusher, target) {
  const dx = Math.sign(target.x - pusher.x);
  const dy = Math.sign(target.y - pusher.y);
  const bx = target.x + dx;
  const by = target.y + dy;
  if (!inBounds(bx, by)) return true;
  const terrain = getTerrain(tileAt(board, bx, by)?.terrainId ?? 'meadow');
  return !Number.isFinite(terrain.move);
}

/** Where a shoved target lands: one tile along the push, if it is free. */
export function pushDestination(state, pusher, target) {
  const dx = Math.sign(target.x - pusher.x);
  const dy = Math.sign(target.y - pusher.y);
  const nx = target.x + dx;
  const ny = target.y + dy;
  if (!inBounds(nx, ny)) return null;
  if (state.units.some((u) => u.alive && u.x === nx && u.y === ny)) return null;
  if (nx >= state.board.stormX) return null;
  const terrain = getTerrain(tileAt(state.board, nx, ny)?.terrainId ?? 'meadow');
  if (!Number.isFinite(terrain.move)) return null;
  return { x: nx, y: ny };
}

/** The exact preview of a push: cost, chain, shove, damage, hit. */
export function previewPush(state, pusher, target) {
  if (!target || !target.alive || target.side === pusher.side) return null;
  const distance = Math.max(Math.abs(pusher.x - target.x), Math.abs(pusher.y - target.y));
  if (distance > 1) return null;
  const cost = chainCost(state, state.pushesThisRound);
  const ap = 20;
  const chainLevel = state.pushesThisRound;
  const dmg = pushDamage(state, pusher, target, chainLevel);
  const dest = pushDestination(state, pusher, target);
  const hit = hitChance(state, pusher, target, { acc: 10 });
  const expected = Math.round(((hit.total / 100) * (dmg.min + dmg.max)) / 2 * 10) / 10;
  return {
    cost, ap, chainLevel, dmg, dest, hit: hit.total, hitParts: hit.parts,
    collision: !dest, kill: dmg.max >= target.hp, expected,
    affordable: pusher.ap >= ap && state.signal >= cost,
  };
}

/** Take the push order. Returns { ok, record }. */
export function pushOrder(state, unit, target) {
  const preview = previewPush(state, unit, target);
  if (!preview) return { ok: false, why: 'no foe in reach' };
  if (unit.ap < preview.ap) return { ok: false, why: 'not enough AP' };
  if (state.signal < preview.cost) return { ok: false, why: 'not enough Signal' };

  unit.ap -= preview.ap;
  state.signal -= preview.cost;
  state.stats.signalSpent += preview.cost;
  state.pushesThisRound += 1;
  state.ordersThisRound += 1;
  state.chain += 1;
  state.maxChain = Math.max(state.maxChain, state.chain);
  state.stats.chainBest = Math.max(state.stats.chainBest, state.chain);

  const key = `${state.round}:push:${unit.id}:${target.id}:${state.pushesThisRound}`;
  const roll = Math.floor(state.seedRoll(key) * 100) + 1;
  const hit = roll <= preview.hit;
  const record = { kind: 'push', attackerId: unit.id, targetId: target.id, preview, roll, hit, damage: 0, killed: false, chain: state.pushesThisRound };

  // The relay always moves on a push, hit or miss.
  const dest = pushDestination(state, unit, target);
  const relayAt = dest ?? { x: target.x, y: target.y };
  placeBeacon(state, relayAt.x, relayAt.y, 99);

  if (hit) {
    const damage = state.seedInt(`${key}:dmg`, preview.dmg.min, preview.dmg.max);
    record.damage = damage;
    target.hp -= damage;
    state.stats.damageDealt += damage;
    state.stats.signalSpent += 0;
    if (preview.dest) {
      target.x = preview.dest.x;
      target.y = preview.dest.y;
    }
    if (target.hp <= 0) {
      target.hp = 0;
      target.alive = false;
      state.stats.kills += 1;
      record.killed = true;
      addStatus(unit, 'rally', 2);
      state.signal = Math.min(state.signalCap, state.signal + 2);
      logLine(state, `Chain-push fells ${target.name} (+2 Signal)`, 'kill');
    } else {
      addStatus(target, 'staggered', 1);
      logLine(state, `Push ${state.pushesThisRound}: ${unit.name} shoves ${target.name} for ${damage}`, 'good');
    }
  } else {
    logLine(state, `Push ${state.pushesThisRound}: ${unit.name} misses ${target.name}`, 'miss');
  }
  logLine(state, `Relay advanced to ${relayAt.x},${relayAt.y}`, 'rune');
  return { ok: true, record, relayAt };
}

/** The relay moves back by one tile after a round without a push (decay). */
export function relayDecay(state) {
  if (state.pushesThisRound > 0) return;
  state.chain = 0;
  const beacons = state.board.tiles.filter((t) => t.beacon > 0);
  for (const t of beacons) t.beacon = Math.max(0, t.beacon - 1);
}
