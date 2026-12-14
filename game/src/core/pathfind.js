// Movement on the terraced board: a Dijkstra over tiles weighted by terrain
// cost and by the step up or down between terraces, blocked by walls, other
// units and the storm front.
import { getTerrain } from '../data/terraces.js';
import { heightAt, inBounds, isFlooded, isWalkable, neighbors, tileAt } from './grid.js';

/** Max climb per step: a unit cannot walk up a cliff face. */
const MAX_CLIMB = 2;

/** Is a position occupied by a living unit of the given list. */
export function occupiedBy(units, x, y) {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y);
}

/**
 * The cost to step from one tile to another: terrain move cost plus one per
 * terrace climbed (not paid going down).
 */
export function stepCost(board, fromX, fromY, toX, toY) {
  const terrain = getTerrain(tileAt(board, toX, toY)?.terrainId ?? 'meadow');
  const climb = Math.max(0, heightAt(board, toX, toY) - heightAt(board, fromX, fromY));
  return terrain.move + climb;
}

/**
 * Every tile a unit can reach with `move` points, as a Map from tileKey to
 * { x, y, cost, prev }. `blockers` are units that stop movement (the mover's
 * allies and every foe); the mover itself is not one.
 */
export function reachable(board, unit, move, blockers, ignoreTerrain = false) {
  const start = `${unit.x},${unit.y}`;
  const best = new Map([[start, { x: unit.x, y: unit.y, cost: 0, prev: null }]]);
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (frontier.length > 0) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    if (cur.cost > (best.get(`${cur.x},${cur.y}`)?.cost ?? Infinity)) continue;
    for (const n of neighbors(board, cur.x, cur.y)) {
      if (!isWalkable(board, n.x, n.y)) continue;
      if (n.x >= board.stormX) continue;
      if (occupiedBy(blockers, n.x, n.y)) continue;
      if (heightAt(board, n.x, n.y) - heightAt(board, cur.x, cur.y) > MAX_CLIMB) continue;
      const flooded = isFlooded(board, n.x, n.y);
      let cost = stepCost(board, cur.x, cur.y, n.x, n.y);
      if (ignoreTerrain) cost = 1 + Math.max(0, heightAt(board, n.x, n.y) - heightAt(board, cur.x, cur.y));
      if (flooded && unit.cls === 'wader') cost = Math.min(cost, 1);
      const total = cur.cost + cost;
      if (total > move) continue;
      const prev = best.get(`${n.x},${n.y}`);
      if (prev && prev.cost <= total) continue;
      best.set(`${n.x},${n.y}`, { x: n.x, y: n.y, cost: total, prev: `${cur.x},${cur.y}` });
      frontier.push({ x: n.x, y: n.y, cost: total });
    }
  }
  best.delete(start);
  return best;
}

/** The path (a list of positions from the tile after the unit to the target) for a reached tile. */
export function pathTo(reached, x, y) {
  const out = [];
  let key = `${x},${y}`;
  while (key && reached.has(key)) {
    const node = reached.get(key);
    out.push({ x: node.x, y: node.y });
    key = node.prev;
  }
  return out.reverse();
}

/** Is a tile inside the board and free of the storm. */
export function isSafe(board, x, y) {
  return inBounds(x, y) && x < board.stormX;
}
