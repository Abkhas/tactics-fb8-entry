// The fixed logical frame every screen is drawn in, and the canvas setup
// that keeps it sharp on high-density screens. Screens never read the
// canvas's backing size; they draw in WIDTH x HEIGHT and this scales them.

export const WIDTH = 1280;
export const HEIGHT = 800;

/** Size the canvas for the display and return a context drawing in logical pixels. */
export function setupCanvas(canvas) {
  const dpr = Math.min(3, (globalThis.devicePixelRatio || 1));
  canvas.width = Math.round(WIDTH * dpr);
  canvas.height = Math.round(HEIGHT * dpr);
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, dpr };
}

/** Reset the transform to logical pixels (after any save/restore surprises). */
export function beginFrame(ctx, dpr) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
