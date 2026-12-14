// Line of sight over terraces: a ray from one tile to another is blocked when
// it crosses a wall, a cliff or a boulder, or when a terrace rises so steeply
// that the higher ground hides what is behind it.
import { getTerrain } from '../data/terraces.js';
import { heightAt, tileAt } from './grid.js';

/** Does a tile block sight outright. */
export function blocksSight(board, x, y) {
  const terrain = getTerrain(tileAt(board, x, y)?.terrainId ?? 'meadow');
  return terrain.id === 'wall' || terrain.id === 'cliff' || terrain.id === 'boulder';
}

/** The tiles a ray crosses (both ends excluded), sampled four per tile. */
export function rayTiles(ax, ay, bx, by) {
  const out = [];
  const steps = Math.max(Math.abs(ax - bx), Math.abs(ay - by)) * 4;
  let last = '';
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = Math.round(ax + (bx - ax) * t);
    const y = Math.round(ay + (by - ay) * t);
    const key = `${x},${y}`;
    if (key === last) continue;
    last = key;
    if ((x === ax && y === ay) || (x === bx && y === by)) continue;
    out.push({ x, y });
  }
  return out;
}

/**
 * Can a unit at a see b? Walls, cliffs and boulders block; a tile that rises
 * 2 or more terraces above both ends also blocks.
 */
export function hasLineOfSight(board, ax, ay, bx, by) {
  const eye = Math.max(heightAt(board, ax, ay), heightAt(board, bx, by)) + 1;
  for (const t of rayTiles(ax, ay, bx, by)) {
    if (blocksSight(board, t.x, t.y)) return false;
    if (heightAt(board, t.x, t.y) >= eye + 1) return false;
  }
  return true;
}

/** How much cover the shot loses crossing from a to b: the best cover along the ray. */
export function coverAlong(board, ax, ay, bx, by) {
  let best = 0;
  for (const t of rayTiles(ax, ay, bx, by)) {
    const terrain = getTerrain(tileAt(board, t.x, t.y)?.terrainId ?? 'meadow');
    best = Math.max(best, terrain.cover);
  }
  return best;
}
