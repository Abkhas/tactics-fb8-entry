// The board: a terraced valley of tiles, eight-way neighbours, heights and
// the flood. Coordinates are (x, y) with x east and y south; the storm front
// comes from the east and eats one column per round.
import { getTerrain } from '../data/terraces.js';

export const WIDTH = 13;
export const HEIGHT = 10;

/** A key for a tile position, so a Map can hold per-tile state. */
export function tileKey(x, y) {
  return `${x},${y}`;
}

/** Parse x,y from tileKey. */
export function parseKey(key) {
  const [x, y] = key.split(',').map(Number);
  return { x, y };
}

export function inBounds(x, y) {
  return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT;
}

/**
 * Build a board from rows of legend characters. `floodExtra` is a Map from
 * tileKey to rounds of standing flood (placed by a rune or a boss).
 */
export function createBoard(rows, legend, floodExtra = new Map()) {
  const tiles = [];
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const ch = rows[y]?.[x] ?? '.';
      const terrain = getTerrain(legend[ch] ?? 'meadow');
      tiles.push({
        x, y,
        terrainId: terrain.id,
        height: terrain.height,
        flooded: terrain.flood,
        floodRounds: floodExtra.get(tileKey(x, y)) ?? 0,
        charge: null,
        beacon: 0,
      });
    }
  }
  return {
    width: WIDTH,
    height: HEIGHT,
    tiles,
    stormX: WIDTH + 2,
    stormRow: WIDTH,
  };
}

/** The tile at a position (undefined off the board). */
export function tileAt(board, x, y) {
  if (!inBounds(x, y)) return undefined;
  return board.tiles[y * board.width + x];
}

/** Terrain of a tile (the meadow off the board). */
export function terrainAt(board, x, y) {
  return getTerrain(tileAt(board, x, y)?.terrainId ?? 'meadow');
}

/** Height of a tile, 0 off the board. */
export function heightAt(board, x, y) {
  return tileAt(board, x, y)?.height ?? 0;
}

/** Is the tile walkable (not a wall, boulder or cliff). */
export function isWalkable(board, x, y) {
  const tile = tileAt(board, x, y);
  if (!tile) return false;
  return Number.isFinite(terrainAt(board, x, y).move);
}

/** The 8 neighbouring positions of (x, y), on the board. */
export function neighbors(board, x, y) {
  const out = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (inBounds(x + dx, y + dy)) out.push({ x: x + dx, y: y + dy });
    }
  }
  return out;
}

/** The 4 orthogonal neighbours of (x, y), on the board. */
export function neighbors4(board, x, y) {
  const out = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (inBounds(x + dx, y + dy)) out.push({ x: x + dx, y: y + dy });
  }
  return out;
}

/** Chebyshev distance: the number of king moves between two tiles. */
export function distance(ax, ay, bx, by) {
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

/** Tiles within `rng` of a position (a square, the game's range shape). */
export function tilesInRange(board, x, y, rng) {
  const out = [];
  for (let dy = -rng; dy <= rng; dy++) {
    for (let dx = -rng; dx <= rng; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) > rng) continue;
      if (inBounds(x + dx, y + dy)) out.push({ x: x + dx, y: y + dy });
    }
  }
  return out;
}

/** Is a tile on the storm's side of the front (east of the storm column). */
export function inStorm(board, x) {
  return x >= board.stormX;
}

/** Flooded: the tile is flood terrain or has standing flood. */
export function isFlooded(board, x, y) {
  const tile = tileAt(board, x, y);
  if (!tile) return false;
  return tile.flooded || tile.floodRounds > 0;
}

/** Advance the storm front one column west and flood what it passes. */
export function advanceStorm(board, columns = 1) {
  board.stormX = Math.max(-1, board.stormX - columns);
  board.stormRow = board.stormX;
  for (const tile of board.tiles) {
    if (tile.x >= board.stormX - 1) {
      if (tile.x <= board.stormX + 2) tile.flooded = true;
    }
  }
  return board.stormX;
}

/** Tick standing flood down by a round and clear what expired. */
export function tickFlood(board) {
  for (const tile of board.tiles) {
    if (tile.floodRounds > 0) tile.floodRounds -= 1;
    if (tile.beacon > 0) tile.beacon -= 1;
  }
}

/** Spread flood from a flooded tile to its flooded-terrain neighbours. */
export function spreadFlood(board, fromX) {
  const changed = [];
  for (const tile of board.tiles) {
    if (!tile.flooded || tile.x < fromX - 1) continue;
    for (const n of neighbors4(board, tile.x, tile.y)) {
      const nt = tileAt(board, n.x, n.y);
      if (nt && !nt.flooded && getTerrain(nt.terrainId).flood === false && nt.floodRounds === 0 && nt.x >= fromX - 1) {
        nt.floodRounds = 2;
        changed.push(n);
      }
    }
  }
  return changed;
}

/** Raise a tile one terrace (a rune). */
export function raiseTile(board, x, y) {
  const tile = tileAt(board, x, y);
  if (!tile) return false;
  if (tile.height >= 4) return false;
  tile.height += 1;
  return true;
}
