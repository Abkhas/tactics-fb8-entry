// Isometric projection for the terraced board. One tile is a diamond of
// TILE_W by TILE_H; a terrace step lifts a tile LIFT pixels. The board is
// centred in the view so a 13x10 valley fills a 1280-wide frame.

export const TILE_W = 112;
export const TILE_H = 50;
export const LIFT = 16;
export const TILE_SIDE = 15;

/** A view: where the board sits on screen. */
export function makeView(canvasWidth, canvasHeight, { boardWidth = 13, boardHeight = 10, originY = 176 } = {}) {
  const halfW = TILE_W / 2;
  const halfH = TILE_H / 2;
  const spanX = (boardWidth + boardHeight) * halfW;
  const originX = canvasWidth / 2 - (spanX / 2) + halfW;
  return { originX, originY, halfW, halfH, width: canvasWidth, height: canvasHeight };
}

/** Project a tile position and terrace height to screen coordinates. */
export function project(view, x, y, height = 0) {
  return {
    x: view.originX + (x - y) * view.halfW,
    y: view.originY + (x + y) * view.halfH - height * LIFT,
  };
}

/** The four corners of a tile's top face. */
export function topFace(view, x, y, height = 0) {
  const c = project(view, x, y, height);
  return [
    { x: c.x, y: c.y - view.halfH },
    { x: c.x + view.halfW, y: c.y },
    { x: c.x, y: c.y + view.halfH },
    { x: c.x - view.halfW, y: c.y },
  ];
}

/** Draw a polygon from points. */
export function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
}

/** The draw order of tiles: back to front, row by row (y then x). */
export function drawOrder(board) {
  const tiles = board.tiles.slice();
  tiles.sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.y - b.y);
  return tiles;
}

/** Which tile a screen point is over, front to back. */
export function pickTile(board, view, sx, sy) {
  const tiles = drawOrder(board).reverse();
  for (const tile of tiles) {
    const c = project(view, tile.x, tile.y, tile.height);
    const dx = Math.abs(sx - c.x) / view.halfW;
    const dy = Math.abs(sy - c.y) / view.halfH;
    if (dx + dy <= 1) return tile;
  }
  return null;
}

/** The stroke colours of a tile by terrain family. */
export function edgeColors(color) {
  return { top: color, left: color, right: color };
}
