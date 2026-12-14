// Drawing the board: terraced tiles in draw order, the flood, the storm front
// eating the east columns, the range and path overlays, the boss telegraph and
// the units standing on it. Everything is in screen space after projection.
import { COLORS, alpha, shade, text, FONTS } from './theme.js';
import { drawOrder, poly, project, topFace, TILE_SIDE } from './iso.js';
import { drawShape, tokenGlow } from './shapes.js';
import { getTerrain } from '../data/terraces.js';

/** Draw one tile as a terrace column with a patterned top face. */
function drawTile(ctx, tile, view, state) {
  const terrain = getTerrain(tile.terrainId);
  const top = topFace(view, tile.x, tile.y, tile.height);
  const sideH = TILE_SIDE;
  const color = terrain.color;
  const flooded = tile.flooded || tile.floodRounds > 0;

  // The two visible side faces: left (west) and right (south).
  const baseY = top[2].y + sideH;
  ctx.beginPath();
  ctx.moveTo(top[3].x, top[3].y);
  ctx.lineTo(top[2].x, top[2].y);
  ctx.lineTo(top[2].x, baseY);
  ctx.lineTo(top[3].x, top[3].y + sideH);
  ctx.closePath();
  ctx.fillStyle = shade(flooded ? COLORS.flood : color, -0.32);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(top[2].x, top[2].y);
  ctx.lineTo(top[1].x, top[1].y);
  ctx.lineTo(top[1].x, top[1].y + sideH);
  ctx.lineTo(top[2].x, baseY);
  ctx.closePath();
  ctx.fillStyle = shade(flooded ? COLORS.flood : color, -0.46);
  ctx.fill();

  // Top face.
  poly(ctx, top);
  ctx.fillStyle = flooded ? shade(COLORS.flood, 0.1) : color;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = alpha('#243040', 0.14);
  ctx.stroke();

  // Texture by terrain family.
  const cx = (top[0].x + top[2].x) / 2;
  const cy = (top[0].y + top[2].y) / 2;
  ctx.save();
  poly(ctx, top);
  ctx.clip();
  ctx.globalAlpha = 0.22;
  if (terrain.flood) {
    ctx.strokeStyle = '#dff2ff';
    ctx.lineWidth = 1.4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy + i * 8);
      ctx.quadraticCurveTo(cx - 12, cy + i * 8 - 4, cx, cy + i * 8);
      ctx.quadraticCurveTo(cx + 12, cy + i * 8 + 4, cx + 30, cy + i * 8);
      ctx.stroke();
    }
  } else if (!Number.isFinite(terrain.move)) {
    ctx.strokeStyle = '#3a2e26';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 14 - 8, cy + 12);
      ctx.lineTo(cx + i * 14 + 2, cy - 12);
      ctx.stroke();
    }
  } else if (terrain.cover >= 4) {
    ctx.fillStyle = '#fff6d8';
    for (let i = -2; i <= 2; i++) ctx.fillRect(cx + i * 13 - 1, cy - 3, 2, 2);
  } else {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 3; i++) ctx.fillRect(cx - 24 + i * 19, cy + 4 - (i % 2) * 6, 2, 2);
  }
  ctx.restore();

  // A rune ring on runestone tiles, and a beacon if one stands here.
  if (tile.beacon > 0) {
    ctx.save();
    ctx.strokeStyle = COLORS.signal;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    poly(ctx, top);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = COLORS.signal;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The storm: a veil over the east columns and a ragged front with bolts. */
function drawStorm(ctx, view, state) {
  const { board } = state;
  const front = board.stormX;
  // The veil over everything east of the front.
  for (const tile of board.tiles) {
    if (tile.x < front) continue;
    const top = topFace(view, tile.x, tile.y, tile.height);
    poly(ctx, top);
    ctx.fillStyle = alpha(COLORS.stormInk, 0.5);
    ctx.fill();
  }
  // The front edge: a tall band along the boundary between front-1 and front.
  const edge = [];
  for (let y = 0; y <= board.height; y++) {
    const p = project(view, front, y, 0);
    edge.push(p);
  }
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < edge.length; i++) {
    const p = edge[i];
    if (i === 0) ctx.moveTo(p.x, p.y - 90);
    else ctx.lineTo(p.x, p.y - 90);
  }
  for (let i = edge.length - 1; i >= 0; i--) {
    const p = edge[i];
    ctx.lineTo(p.x, p.y + 20);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(project(view, front + 4, 5).x, 0, project(view, front - 3, 5).x, 0);
  g.addColorStop(0, alpha(COLORS.stormInk, 0.55));
  g.addColorStop(0.7, alpha(COLORS.storm, 0.28));
  g.addColorStop(1, alpha(COLORS.storm, 0));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();

  // Jagged cloud lumps along the front.
  for (let y = 0; y <= board.height; y += 2) {
    const p = project(view, front, y + 0.5, 0);
    ctx.beginPath();
    ctx.arc(p.x + 14, p.y - 80, 20, 0, Math.PI * 2);
    ctx.arc(p.x - 2, p.y - 92, 24, 0, Math.PI * 2);
    ctx.arc(p.x + 26, p.y - 104, 18, 0, Math.PI * 2);
    ctx.fillStyle = alpha('#dfe9ff', 0.34);
    ctx.fill();
  }

  // Two bolts from the front.
  ctx.save();
  ctx.strokeStyle = '#fff8d0';
  ctx.lineWidth = 2.4;
  ctx.shadowColor = '#ffe98a';
  ctx.shadowBlur = 10;
  for (const y of [2.5, 7]) {
    const p = project(view, front, y, 0);
    ctx.beginPath();
    ctx.moveTo(p.x + 10, p.y - 110);
    ctx.lineTo(p.x + 2, p.y - 88);
    ctx.lineTo(p.x + 10, p.y - 84);
    ctx.lineTo(p.x - 2, p.y - 60);
    ctx.stroke();
  }
  ctx.restore();
}

/** The boss telegraph: hatched tiles with the damage at their centre. */
function drawTelegraph(ctx, view, teleg) {
  if (!teleg) return;
  ctx.save();
  for (const t of teleg.tiles) {
    const tile = t.tile ?? t;
    const height = t.height ?? 0;
    const top = topFace(view, tile.x, tile.y, height);
    poly(ctx, top);
    ctx.fillStyle = alpha('#e2483a', 0.3);
    ctx.fill();
    ctx.strokeStyle = alpha('#a82418', 0.9);
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
  }
  ctx.restore();
  const c = teleg.tiles[0];
  if (c) {
    const p = project(view, (c.tile ?? c).x, (c.tile ?? c).y, (c.height ?? 0));
    ctx.save();
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.kill;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    text(ctx, String(teleg.dmg), p.x, p.y + 1, { font: FONTS.h3, fill: COLORS.kill, align: 'center', baseline: 'middle' });
    ctx.restore();
  }
}

/** A soft highlight on a set of tiles. */
function drawTiles(ctx, view, state, tiles, { fill, stroke, dash = null, width = 2 } = {}) {
  for (const t of tiles) {
    const tile = t.tile ?? t;
    const height = t.height ?? 0;
    const top = topFace(view, tile.x, tile.y, height);
    poly(ctx, top);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.save();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      if (dash) ctx.setLineDash(dash);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/** Draw a unit token: shadow, glowing disc, shape glyph, HP bar and tag. */
function drawUnit(ctx, view, state, unit, { active = false, target = false, dim = false, tags = null } = {}) {
  const tile = state.board.tiles.find((t) => t.x === unit.x && t.y === unit.y);
  const height = tile?.height ?? 0;
  const p = project(view, unit.x, unit.y, height);
  const r = unit.kind === 'boss' ? 38 : 26;
  const y = p.y - r - 3;

  ctx.save();
  if (dim) ctx.globalAlpha = 0.55;

  // Shadow on the tile.
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 2, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fillStyle = alpha('#20242c', 0.22);
  ctx.fill();

  if (active || target) tokenGlow(ctx, p.x, y, r, active ? COLORS.signal : COLORS.kill, active ? 0.5 : 0.45);

  // The disc.
  ctx.beginPath();
  ctx.arc(p.x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.paper;
  ctx.fill();
  ctx.lineWidth = active ? 3.5 : target ? 3 : 2.5;
  ctx.strokeStyle = active ? COLORS.signal : target ? COLORS.kill : shade(unit.tint, -0.1);
  ctx.stroke();

  drawShape(ctx, unit.shape, p.x, y, r * 0.82, unit.tint);

  // HP bar above.
  const bw = r * 2.1;
  const bh = 5;
  const bx = p.x - bw / 2;
  const by = y - r - 9;
  ctx.fillStyle = alpha('#20242c', 0.35);
  ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  ctx.fillStyle = unit.side === 'squad' ? COLORS.squadBright : COLORS.foeBright;
  ctx.fillRect(bx, by, bw * Math.max(0, unit.hp / unit.maxHp), bh);
  ctx.fillStyle = alpha('#ffffff', 0.55);
  ctx.fillRect(bx, by, bw * Math.max(0, unit.hp / unit.maxHp), 1.6);

  // The tag is queued and drawn in a second pass, so tags never overlap each other.
  ctx.font = FONTS.tiny;
  const tw = ctx.measureText(unit.name.toUpperCase()).width;
  tags?.push({ unit, x: p.x, y: p.y + 18, rect: { x: p.x - tw / 2 - 5, y: p.y + 8, w: tw + 10, h: 14 } });

  // Status dots.
  const st = Object.keys(unit.statuses ?? {});
  st.slice(0, 3).forEach((name, i) => {
    ctx.beginPath();
    ctx.arc(p.x - 8 + i * 8, y + r + 12, 3, 0, Math.PI * 2);
    ctx.fillStyle = name === 'marked' ? COLORS.kill : name === 'rally' ? COLORS.good : COLORS.signal;
    ctx.fill();
  });

  // The active chevron.
  if (active) {
    ctx.fillStyle = COLORS.signal;
    ctx.beginPath();
    ctx.moveTo(p.x - 7, y - r - 18);
    ctx.lineTo(p.x + 7, y - r - 18);
    ctx.lineTo(p.x, y - r - 10);
    ctx.closePath();
    ctx.fill();
  }

  // Boss crown ring.
  if (unit.kind === 'boss') {
    ctx.beginPath();
    ctx.arc(p.x, y, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = alpha(COLORS.bossBright, 0.7);
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

/**
 * Draw the whole board.
 *   state    the battle
 *   view     the projection
 *   overlay  { range: [{x,y}], path: [{x,y}], telegraph, hoverId, selectedId, moveTiles }
 */
export function drawBoard(ctx, state, view, overlay = {}) {
  const { board } = state;
  const tiles = drawOrder(board);

  // Ground shadow under the whole board.
  const back = project(view, 0, 0, 0);
  const frontP = project(view, board.width - 1, board.height - 1, 0);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse((back.x + frontP.x) / 2, (back.y + frontP.y) / 2 + 30, (frontP.x - back.x) / 2 + 90, (frontP.y - back.y) / 2 + 60, 0, 0, Math.PI * 2);
  ctx.fillStyle = alpha('#3c4a5a', 0.08);
  ctx.fill();
  ctx.restore();

  for (const tile of tiles) drawTile(ctx, tile, view, state);

  if (overlay.moveTiles) {
    drawTiles(ctx, view, state, overlay.moveTiles, { fill: alpha(COLORS.squadBright, 0.2), stroke: alpha(COLORS.squad, 0.55), width: 1.5 });
  }
  if (overlay.path) {
    drawTiles(ctx, view, state, overlay.path, { fill: alpha(COLORS.signalBright, 0.3), stroke: COLORS.signal, dash: [5, 4], width: 2 });
  }
  if (overlay.range) {
    drawTiles(ctx, view, state, overlay.range, { fill: alpha(COLORS.kill, 0.08), stroke: alpha(COLORS.kill, 0.45), width: 1.5 });
  }
  if (overlay.telegraph) drawTelegraph(ctx, view, overlay.telegraph);

  // Units, in board order, the active and hovered ones last so they sit on top.
  const units = state.units.filter((u) => u.alive && u.hp > 0);
  const free = (u) => u.id !== overlay.selectedId && u.id !== overlay.hoverId;
  const ordered = [
    ...units.filter((u) => free(u) && u.side === 'squad'),
    ...units.filter((u) => free(u) && u.side === 'foe' && u.kind !== 'boss'),
    ...units.filter((u) => free(u) && u.kind === 'boss'),
    ...units.filter((u) => u.id === overlay.hoverId),
    ...units.filter((u) => u.id === overlay.selectedId),
  ];
  // The storm goes behind the units, so a token is never hidden by the veil.
  drawStorm(ctx, view, state);
  const tags = [];
  for (const unit of ordered) {
    drawUnit(ctx, view, state, unit, {
      active: unit.id === overlay.selectedId,
      target: unit.id === overlay.hoverId,
      dim: overlay.dimOthers && unit.id !== overlay.selectedId && unit.id !== overlay.hoverId,
      tags,
    });
  }

  // Tags last, in the same priority order: a tag that would sit on one already
  // drawn is skipped instead of stacked into unreadable text.
  const placed = [];
  for (const tag of tags) {
    const hit = placed.some((r) => tag.rect.x < r.x + r.w && tag.rect.x + tag.rect.w > r.x && tag.rect.y < r.y + r.h && tag.rect.y + tag.rect.h > r.y);
    if (hit) continue;
    placed.push(tag.rect);
    ctx.fillStyle = alpha(COLORS.paper, 0.92);
    ctx.beginPath();
    ctx.roundRect(tag.rect.x, tag.rect.y, tag.rect.w, tag.rect.h, 7);
    ctx.fill();
    text(ctx, tag.unit.name.toUpperCase(), tag.x, tag.y, {
      font: FONTS.tiny, fill: tag.unit.side === 'squad' ? COLORS.squad : tag.unit.side === 'foe' ? COLORS.foe : COLORS.ink, align: 'center',
    });
  }
}
