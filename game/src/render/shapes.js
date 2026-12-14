// Unit silhouettes, drawn as bold flat glyphs so a unit reads at a glance on
// the board: a class keeps its shape, a foe keeps its own. Each shape is a
// small vector drawing in a square of side 2r, centred on (x, y).
import { COLORS, shade, alpha } from './theme.js';

/** Draw a unit's shape. `s` is the shape id, `tint` its colour. */
export function drawShape(ctx, s, x, y, r, tint, { stroke = null, alpha: a = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  const dark = shade(tint, -0.28);
  const light = shade(tint, 0.35);
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const fill = tint;
  const outline = stroke ?? dark;
  const P = (path) => {
    path();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.stroke();
  };
  const L = (path) => {
    path();
    ctx.strokeStyle = outline;
    ctx.stroke();
  };
  const k = r / 16; // design in a 32-unit square

  switch (s) {
    case 'blade': // vanguard: a broad sword
      P(() => {
        ctx.beginPath();
        ctx.moveTo(0, -15 * k); ctx.lineTo(5 * k, -6 * k); ctx.lineTo(5 * k, 7 * k);
        ctx.lineTo(-5 * k, 7 * k); ctx.lineTo(-5 * k, -6 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(0, -15 * k); ctx.lineTo(0, 5 * k); });
      P(() => { ctx.beginPath(); ctx.rect(-9 * k, 7 * k, 18 * k, 3.2 * k); });
      P(() => { ctx.beginPath(); ctx.rect(-2 * k, 10 * k, 4 * k, 6 * k); });
      break;
    case 'spear': // lancer: a spear with a pennant
      L(() => { ctx.beginPath(); ctx.moveTo(-8 * k, 14 * k); ctx.lineTo(8 * k, -12 * k); });
      P(() => {
        ctx.beginPath();
        ctx.moveTo(8 * k, -15 * k); ctx.lineTo(12 * k, -9 * k); ctx.lineTo(6 * k, -8 * k); ctx.closePath();
      });
      P(() => {
        ctx.beginPath();
        ctx.moveTo(2 * k, -4 * k); ctx.lineTo(9 * k, -6 * k); ctx.lineTo(4 * k, 1 * k); ctx.closePath();
      });
      break;
    case 'dish': // relay: a dish with waves
      P(() => {
        ctx.beginPath();
        ctx.arc(0, 4 * k, 10 * k, Math.PI * 1.08, Math.PI * 1.92);
        ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(0, 4 * k); ctx.lineTo(0, 13 * k); });
      L(() => { ctx.beginPath(); ctx.moveTo(-6 * k, 13 * k); ctx.lineTo(6 * k, 13 * k); });
      L(() => { ctx.beginPath(); ctx.arc(0, 4 * k, 13 * k, -0.5, 0.5); });
      break;
    case 'rifle': // marksman: a long rifle
      L(() => { ctx.beginPath(); ctx.moveTo(-12 * k, 6 * k); ctx.lineTo(11 * k, -8 * k); });
      P(() => {
        ctx.beginPath();
        ctx.moveTo(4 * k, -3 * k); ctx.lineTo(13 * k, -9 * k); ctx.lineTo(15 * k, -6 * k); ctx.lineTo(6 * k, 0); ctx.closePath();
      });
      P(() => { ctx.beginPath(); ctx.rect(-13 * k, 4 * k, 6 * k, 6 * k); });
      L(() => { ctx.beginPath(); ctx.moveTo(-2 * k, 1 * k); ctx.lineTo(-4 * k, 7 * k); });
      break;
    case 'boot': // wader: a tall boot in water
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-4 * k, -13 * k); ctx.lineTo(3 * k, -13 * k); ctx.lineTo(3 * k, 6 * k);
        ctx.lineTo(10 * k, 9 * k); ctx.lineTo(10 * k, 13 * k); ctx.lineTo(-5 * k, 13 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-12 * k, 9 * k); ctx.quadraticCurveTo(-6 * k, 5 * k, 0, 9 * k); ctx.quadraticCurveTo(6 * k, 13 * k, 12 * k, 9 * k); });
      break;
    case 'bolt': // charger: a lightning bolt
      P(() => {
        ctx.beginPath();
        ctx.moveTo(3 * k, -15 * k); ctx.lineTo(-8 * k, 3 * k); ctx.lineTo(-1 * k, 3 * k);
        ctx.lineTo(-4 * k, 15 * k); ctx.lineTo(8 * k, -4 * k); ctx.lineTo(1 * k, -4 * k); ctx.closePath();
      });
      break;
    case 'shield': // warden: a heater shield
      P(() => {
        ctx.beginPath();
        ctx.moveTo(0, -14 * k); ctx.lineTo(11 * k, -9 * k); ctx.lineTo(9 * k, 5 * k);
        ctx.quadraticCurveTo(6 * k, 12 * k, 0, 14 * k);
        ctx.quadraticCurveTo(-6 * k, 12 * k, -9 * k, 5 * k); ctx.lineTo(-11 * k, -9 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(0, -9 * k); ctx.lineTo(0, 9 * k); });
      break;
    case 'mine': // sapper: a charge with a fuse
      P(() => { ctx.beginPath(); ctx.arc(0, 5 * k, 8 * k, 0, Math.PI * 2); });
      L(() => { ctx.beginPath(); ctx.moveTo(3 * k, -2 * k); ctx.quadraticCurveTo(8 * k, -9 * k, 2 * k, -14 * k); });
      P(() => { ctx.beginPath(); ctx.arc(1 * k, -14 * k, 2.2 * k, 0, Math.PI * 2); });
      L(() => { ctx.beginPath(); ctx.moveTo(-5 * k, 5 * k); ctx.lineTo(5 * k, 5 * k); });
      break;
    case 'map': // wayfinder: a folded map
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-12 * k, -8 * k); ctx.lineTo(-4 * k, -11 * k); ctx.lineTo(4 * k, -8 * k);
        ctx.lineTo(12 * k, -11 * k); ctx.lineTo(12 * k, 8 * k); ctx.lineTo(4 * k, 11 * k);
        ctx.lineTo(-4 * k, 8 * k); ctx.lineTo(-12 * k, 11 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-4 * k, -11 * k); ctx.lineTo(-4 * k, 8 * k); ctx.moveTo(4 * k, -8 * k); ctx.lineTo(4 * k, 11 * k); });
      L(() => { ctx.beginPath(); ctx.arc(0, 0, 2.5 * k, 0, Math.PI * 2); });
      break;
    case 'wall': // bulwark: a crenellated wall
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-12 * k, -6 * k); ctx.lineTo(-12 * k, 12 * k); ctx.lineTo(12 * k, 12 * k);
        ctx.lineTo(12 * k, -6 * k); ctx.lineTo(6 * k, -6 * k); ctx.lineTo(6 * k, -11 * k);
        ctx.lineTo(1 * k, -11 * k); ctx.lineTo(1 * k, -6 * k); ctx.lineTo(-5 * k, -6 * k);
        ctx.lineTo(-5 * k, -11 * k); ctx.lineTo(-12 * k, -11 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-4 * k, 2 * k); ctx.lineTo(4 * k, 2 * k); });
      break;
    case 'orb': // stormcaller: a crackling orb
      P(() => { ctx.beginPath(); ctx.arc(0, 0, 8 * k, 0, Math.PI * 2); });
      L(() => {
        ctx.beginPath(); ctx.moveTo(-13 * k, -8 * k); ctx.lineTo(-9 * k, -3 * k);
        ctx.moveTo(13 * k, 8 * k); ctx.lineTo(9 * k, 3 * k);
        ctx.moveTo(8 * k, -12 * k); ctx.lineTo(4 * k, -8 * k);
      });
      break;
    case 'eye': // shademark: an eye
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-14 * k, 0); ctx.quadraticCurveTo(0, -13 * k, 14 * k, 0);
        ctx.quadraticCurveTo(0, 13 * k, -14 * k, 0); ctx.closePath();
      });
      ctx.fillStyle = COLORS.ink;
      ctx.beginPath(); ctx.arc(0, 0, 4 * k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.arc(1.4 * k, -1.4 * k, 1.4 * k, 0, Math.PI * 2); ctx.fill();
      break;
    case 'wave': // tidekeeper: three waves
      L(() => {
        ctx.beginPath();
        for (let row = -1; row <= 1; row++) {
          const yy = row * 8 * k;
          ctx.moveTo(-13 * k, yy);
          ctx.quadraticCurveTo(-6 * k, yy - 6 * k, 0, yy);
          ctx.quadraticCurveTo(6 * k, yy + 6 * k, 13 * k, yy);
        }
      });
      break;
    case 'anchor': // anchorite: an anchor
      L(() => { ctx.beginPath(); ctx.moveTo(0, -12 * k); ctx.lineTo(0, 12 * k); });
      L(() => { ctx.beginPath(); ctx.arc(0, -12 * k, 3.5 * k, 0, Math.PI * 2); });
      L(() => { ctx.beginPath(); ctx.moveTo(-8 * k, -4 * k); ctx.lineTo(8 * k, -4 * k); });
      L(() => {
        ctx.beginPath(); ctx.moveTo(-10 * k, 6 * k);
        ctx.quadraticCurveTo(-8 * k, 13 * k, 0, 13 * k);
        ctx.quadraticCurveTo(8 * k, 13 * k, 10 * k, 6 * k);
      });
      break;
    // ---- foes ----
    case 'husk': // a slumped walking husk
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-6 * k, -13 * k); ctx.quadraticCurveTo(2 * k, -16 * k, 6 * k, -10 * k);
        ctx.lineTo(9 * k, 4 * k); ctx.lineTo(5 * k, 13 * k); ctx.lineTo(-3 * k, 13 * k);
        ctx.lineTo(-8 * k, 3 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-4 * k, -6 * k); ctx.lineTo(4 * k, -2 * k); });
      break;
    case 'hound': // a lean hound
      P(() => {
        ctx.beginPath();
        ctx.ellipse(0, 3 * k, 11 * k, 5.5 * k, -0.12, 0, Math.PI * 2);
      });
      P(() => {
        ctx.beginPath();
        ctx.moveTo(8 * k, -1 * k); ctx.lineTo(13 * k, -7 * k); ctx.lineTo(14 * k, -2 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-8 * k, 6 * k); ctx.lineTo(-10 * k, 13 * k); ctx.moveTo(6 * k, 6 * k); ctx.lineTo(8 * k, 13 * k); });
      break;
    case 'mite': // a small many-legged mite
      P(() => { ctx.beginPath(); ctx.arc(0, 2 * k, 6 * k, 0, Math.PI * 2); });
      L(() => {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const yy = 2 * k + i * 1.5 * k;
          ctx.moveTo(-6 * k, yy); ctx.lineTo(-12 * k, yy + 3 * k);
          ctx.moveTo(6 * k, yy); ctx.lineTo(12 * k, yy + 3 * k);
        }
      });
      break;
    case 'spitter': // a bulbous spitter
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-9 * k, 8 * k); ctx.quadraticCurveTo(-12 * k, -8 * k, 0, -10 * k);
        ctx.quadraticCurveTo(12 * k, -8 * k, 9 * k, 8 * k); ctx.closePath();
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-3 * k, -10 * k); ctx.lineTo(-6 * k, -15 * k); ctx.moveTo(3 * k, -10 * k); ctx.lineTo(6 * k, -15 * k); });
      break;
    case 'stinger': // a wasp tail up
      P(() => { ctx.beginPath(); ctx.ellipse(0, 4 * k, 6 * k, 9 * k, 0, 0, Math.PI * 2); });
      L(() => { ctx.beginPath(); ctx.moveTo(0, -5 * k); ctx.lineTo(0, -15 * k); });
      L(() => { ctx.beginPath(); ctx.moveTo(-9 * k, 0); ctx.lineTo(9 * k, 0); });
      break;
    case 'targe': // a foe shield
      P(() => {
        ctx.beginPath();
        ctx.moveTo(0, -13 * k); ctx.lineTo(11 * k, -8 * k); ctx.lineTo(10 * k, 6 * k);
        ctx.quadraticCurveTo(5 * k, 12 * k, 0, 14 * k); ctx.quadraticCurveTo(-5 * k, 12 * k, -10 * k, 6 * k);
        ctx.lineTo(-11 * k, -8 * k); ctx.closePath();
      });
      break;
    case 'wisp': // a floating wisp
      P(() => { ctx.beginPath(); ctx.arc(0, -2 * k, 7 * k, 0, Math.PI * 2); });
      L(() => { ctx.beginPath(); ctx.moveTo(-5 * k, 4 * k); ctx.quadraticCurveTo(0, 10 * k, 5 * k, 4 * k); });
      break;
    case 'lamp': // a lamp on a pole
      L(() => { ctx.beginPath(); ctx.moveTo(0, 14 * k); ctx.lineTo(0, -4 * k); });
      P(() => { ctx.beginPath(); ctx.rect(-5 * k, -14 * k, 10 * k, 10 * k); });
      L(() => { ctx.beginPath(); ctx.moveTo(-9 * k, -4 * k); ctx.lineTo(9 * k, -4 * k); });
      break;
    case 'caw': // a crow with spread wings
      P(() => {
        ctx.beginPath();
        ctx.moveTo(0, -2 * k); ctx.quadraticCurveTo(-8 * k, -10 * k, -15 * k, -6 * k);
        ctx.quadraticCurveTo(-9 * k, 1 * k, -3 * k, 3 * k);
        ctx.lineTo(-2 * k, 8 * k); ctx.lineTo(2 * k, 8 * k); ctx.lineTo(3 * k, 3 * k);
        ctx.quadraticCurveTo(9 * k, 1 * k, 15 * k, -6 * k);
        ctx.quadraticCurveTo(8 * k, -10 * k, 0, -2 * k);
      });
      break;
    case 'ram': // a horned ram
      P(() => { ctx.beginPath(); ctx.ellipse(0, 4 * k, 9 * k, 7 * k, 0, 0, Math.PI * 2); });
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-4 * k, -2 * k); ctx.quadraticCurveTo(-9 * k, -12 * k, -2 * k, -14 * k);
        ctx.quadraticCurveTo(-3 * k, -8 * k, 2 * k, -3 * k); ctx.closePath();
      });
      P(() => {
        ctx.beginPath();
        ctx.moveTo(4 * k, -2 * k); ctx.quadraticCurveTo(9 * k, -12 * k, 2 * k, -14 * k);
        ctx.quadraticCurveTo(3 * k, -8 * k, -2 * k, -3 * k); ctx.closePath();
      });
      break;
    case 'warden': // boss: a tall static warden
      P(() => {
        ctx.beginPath();
        ctx.moveTo(-8 * k, 14 * k); ctx.lineTo(-6 * k, -6 * k); ctx.lineTo(-3 * k, -13 * k);
        ctx.lineTo(3 * k, -13 * k); ctx.lineTo(6 * k, -6 * k); ctx.lineTo(8 * k, 14 * k); ctx.closePath();
      });
      L(() => {
        ctx.beginPath(); ctx.moveTo(-5 * k, -4 * k); ctx.lineTo(-11 * k, -10 * k);
        ctx.moveTo(5 * k, -4 * k); ctx.lineTo(11 * k, -10 * k);
      });
      L(() => { ctx.beginPath(); ctx.moveTo(-3 * k, -9 * k); ctx.lineTo(3 * k, -9 * k); });
      break;
    default:
      P(() => { ctx.beginPath(); ctx.arc(0, 0, 10 * k, 0, Math.PI * 2); });
  }
  ctx.restore();
}

/** A soft glow behind a unit token. */
export function tokenGlow(ctx, x, y, r, color, strength = 0.35) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.6);
  g.addColorStop(0, alpha(color, strength));
  g.addColorStop(1, alpha(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
