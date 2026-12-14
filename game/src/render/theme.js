// The look of SIGNALFALL: a bright paper-and-ink palette over sunlit terraces,
// with the storm as the one cold thing on the board. Every colour is here so a
// screen never invents its own.

export const COLORS = {
  paper: '#fbf6ea',
  paperDeep: '#f3ead6',
  ink: '#1d2430',
  inkSoft: '#4a5466',
  inkFaint: '#8a93a5',
  line: '#d8cdb4',
  lineStrong: '#b9ab8c',
  squad: '#1f6f5c',
  squadBright: '#2fa07f',
  foe: '#a63d2f',
  foeBright: '#d4563f',
  boss: '#7b2d6b',
  bossBright: '#b04a9a',
  signal: '#e0a020',
  signalBright: '#f6c445',
  storm: '#3d5a8a',
  stormBright: '#6c8ed0',
  stormInk: '#243a63',
  flood: '#4f88b8',
  kill: '#b5342a',
  good: '#2f8a5f',
  miss: '#8a93a5',
  gold: '#c8941a',
  silver: '#8a93a5',
};

export const FONTS = {
  display: '800 34px "Segoe UI", system-ui, sans-serif',
  h1: '800 24px "Segoe UI", system-ui, sans-serif',
  h2: '700 18px "Segoe UI", system-ui, sans-serif',
  h3: '700 14px "Segoe UI", system-ui, sans-serif',
  body: '600 14px "Segoe UI", system-ui, sans-serif',
  small: '600 12px "Segoe UI", system-ui, sans-serif',
  tiny: '700 10px "Segoe UI", system-ui, sans-serif',
  num: '800 26px "Segoe UI", system-ui, sans-serif',
  numBig: '800 40px "Segoe UI", system-ui, sans-serif',
  mono: '700 13px "Cascadia Mono", Consolas, monospace',
};

/** A rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** A filled card with a border and an optional accent bar. */
export function card(ctx, x, y, w, h, { fill = COLORS.paper, border = COLORS.lineStrong, accent = null, radius = 10, shadow = true } = {}) {
  ctx.save();
  if (shadow) {
    ctx.shadowColor = 'rgba(40, 30, 10, 0.18)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
  }
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (border) {
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = border;
    ctx.stroke();
  }
  if (accent) {
    ctx.save();
    roundRect(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, 5, h);
    ctx.restore();
  }
  ctx.restore();
}

/** Text with a font preset, colour and alignment. */
export function text(ctx, str, x, y, { font = FONTS.body, fill = COLORS.ink, align = 'left', baseline = 'alphabetic', spacing = 0 } = {}) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Width of a string in a font. */
export function textWidth(ctx, str, font) {
  ctx.save();
  ctx.font = font;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

/** A small pill with a label. */
export function pill(ctx, label, x, y, { font = FONTS.tiny, fill = COLORS.paperDeep, ink = COLORS.ink, border = COLORS.lineStrong, padX = 8, h = 20 } = {}) {
  const w = textWidth(ctx, label, font) + padX * 2;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = border;
    ctx.stroke();
  }
  text(ctx, label, x + padX, y + h / 2 + 1, { font, fill: ink, baseline: 'middle' });
  return w;
}

/** A chevron arrow. */
export function chevron(ctx, x, y, size, dir = 'down', fill = COLORS.ink) {
  ctx.save();
  ctx.translate(x, y);
  if (dir === 'up') ctx.rotate(Math.PI);
  if (dir === 'right') ctx.rotate(-Math.PI / 2);
  if (dir === 'left') ctx.rotate(Math.PI / 2);
  ctx.beginPath();
  ctx.moveTo(-size, -size * 0.4);
  ctx.lineTo(0, size * 0.5);
  ctx.lineTo(size, -size * 0.4);
  ctx.lineTo(0, size * 0.05);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/** A lightning bolt path at a scale. */
export function boltPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x + 0.1 * s, y - 0.5 * s);
  ctx.lineTo(x - 0.28 * s, y + 0.06 * s);
  ctx.lineTo(x - 0.02 * s, y + 0.06 * s);
  ctx.lineTo(x - 0.16 * s, y + 0.5 * s);
  ctx.lineTo(x + 0.3 * s, y - 0.1 * s);
  ctx.lineTo(x + 0.03 * s, y - 0.1 * s);
  ctx.closePath();
}

/** A signal wave (three arcs). */
export function waves(ctx, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(x, y, r * i, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

/** Mix two hex colours, t 0..1. */
export function mix(a, b, t) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Lighten (t>0) or darken (t<0) a hex colour. */
export function shade(hex, t) {
  return t >= 0 ? mix(hex, '#ffffff', t) : mix(hex, '#000000', -t);
}

/** A hex colour with an alpha. */
export function alpha(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function hexToRgb(hex) {
  if (hex.startsWith('rgb')) {
    const m = hex.match(/\d+/g).map(Number);
    return [m[0], m[1], m[2]];
  }
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}
