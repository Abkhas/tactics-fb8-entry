// The victory report: the grade, the ledger of every point that made it, the
// medals earned, the squad as it came out, and the choice of the next map. Every
// number here is the battle's own: the ledger rows are the same rows the grade
// was computed from, so they always sum to the score shown.
import { COLORS, FONTS, alpha, card, pill, roundRect, text, textWidth } from '../render/theme.js';
import { HEIGHT, WIDTH, beginFrame } from '../render/frame.js';
import { getMedal } from '../data/medals.js';
import { getClass } from '../data/classes.js';
import { gradeOf, ledgerRows, earnMedals } from '../core/rounds.js';
import { nextMaps } from '../core/campaign.js';
import { drawBand, drawFooterSpec } from '../render/hud.js';
import { COUNTS } from './battle.js';

export function createReportScreen(canvas, state, run, { onContinue } = {}) {
  const ctx = canvas.getContext('2d');
  const dpr = canvas.width / WIDTH;
  const medals = state.medals.length > 0 ? state.medals : earnMedals(state);
  const grade = gradeOf(state);
  const rows = ledgerRows(state);
  const total = rows.reduce((n, r) => n + r.value, 0);
  const options = nextMaps(run);
  const ui = { hoverMap: options[0]?.id ?? null, hoverContinue: false };

  const NEXT_TOP = 440;

  function draw() {
    beginFrame(ctx, dpr);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, '#eef4f4');
    sky.addColorStop(0.55, '#f6efe0');
    sky.addColorStop(1, '#efe4cd');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    drawBand(ctx, {
      width: WIDTH,
      title: 'VICTORY REPORT',
      subtitle: `${state.map.name.toUpperCase()} · ${state.difficulty.name.toUpperCase()} · ROUND ${state.round}`,
      chips: [
        { label: `SCORE ${grade.score}`, fill: alpha(COLORS.signalBright, 0.25), ink: '#7a5600', border: COLORS.signal },
        { label: `CHAIN ×${state.maxChain}`, fill: alpha(COLORS.squadBright, 0.14), ink: COLORS.squad, border: COLORS.squadBright },
      ],
    });

    // The grade.
    const gx = 20;
    const gy = 92;
    card(ctx, gx, gy, 240, 320, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'RANK', gx + 18, gy + 26, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.6 });
    ctx.save();
    ctx.beginPath();
    ctx.arc(gx + 120, gy + 130, 78, 0, Math.PI * 2);
    ctx.fillStyle = alpha(COLORS.signalBright, 0.18);
    ctx.fill();
    ctx.strokeStyle = COLORS.signal;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    text(ctx, grade.grade, gx + 120, gy + 156, { font: '800 96px "Segoe UI", system-ui, sans-serif', fill: COLORS.ink, align: 'center', baseline: 'middle' });
    text(ctx, 'RANK', gx + 120, gy + 214, { font: FONTS.tiny, fill: COLORS.inkSoft, align: 'center', spacing: 2 });
    text(ctx, `${grade.score}`, gx + 18, gy + 260, { font: FONTS.num, fill: COLORS.ink });
    text(ctx, 'POINTS', gx + 18 + textWidth(ctx, `${grade.score}`, FONTS.num) + 8, gy + 260, { font: FONTS.tiny, fill: COLORS.inkSoft });
    text(ctx, 'S needs 88 · A 72 · B 56', gx + 18, gy + 292, { font: FONTS.small, fill: COLORS.inkFaint });

    // The ledger: every row, then the total it sums to.
    const lx = 276;
    const ly = 92;
    const lw = 600;
    const lh = 320;
    card(ctx, lx, ly, lw, lh, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'THE LEDGER', lx + 18, ly + 24, { font: FONTS.h3, fill: COLORS.ink, spacing: 1.2 });
    text(ctx, 'EVERY POINT, NAMED', lx + lw - 18, ly + 24, { font: FONTS.tiny, fill: COLORS.inkFaint, align: 'right', spacing: 1.4 });
    const rowH = 24;
    rows.forEach((row, i) => {
      const ry = ly + 44 + i * rowH;
      text(ctx, row.label, lx + 18, ry + 12, { font: FONTS.small, fill: COLORS.inkSoft });
      text(ctx, `${row.value >= 0 ? '+' : ''}${row.value}`, lx + lw - 18, ry + 12, { font: FONTS.mono, fill: row.value >= 0 ? COLORS.ink : COLORS.kill, align: 'right' });
    });
    const ty = ly + 44 + rows.length * rowH + 8;
    ctx.fillStyle = COLORS.lineStrong;
    ctx.fillRect(lx + 18, ty, lw - 36, 1.5);
    text(ctx, 'TOTAL', lx + 18, ty + 24, { font: FONTS.h3, fill: COLORS.ink });
    text(ctx, `${total}`, lx + lw - 18, ty + 26, { font: FONTS.num, fill: COLORS.ink, align: 'right' });
    const check = rows.map((r) => r.value).join(' + ').replace(/\+ -/g, '- ') + ` = ${total}`;
    text(ctx, check, lx + 18, ly + lh - 12, { font: FONTS.mono, fill: COLORS.inkFaint });

    // Medals.
    const mx = 892;
    const my = 92;
    const mw = 368;
    const mh = 320;
    card(ctx, mx, my, mw, mh, { border: COLORS.bossBright, fill: COLORS.paper });
    text(ctx, 'MEDALS EARNED', mx + 18, my + 24, { font: FONTS.h3, fill: COLORS.boss, spacing: 1.2 });
    text(ctx, `${medals.length} OF ${COUNTS.medals}`, mx + mw - 18, my + 24, { font: FONTS.tiny, fill: COLORS.inkFaint, align: 'right', spacing: 1.4 });
    medals.slice(0, 12).forEach((id, i) => {
      const medal = getMedal(id);
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = mx + 16 + col * 172;
      const by = my + 40 + row * 34;
      roundRect(ctx, bx, by, 164, 28, 7);
      ctx.fillStyle = alpha(COLORS.bossBright, 0.1);
      ctx.fill();
      ctx.strokeStyle = alpha(COLORS.bossBright, 0.5);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx + 15, by + 14, 6, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.bossBright;
      ctx.fill();
      text(ctx, (medal?.name ?? id).toUpperCase(), bx + 27, by + 15, { font: FONTS.tiny, fill: COLORS.ink, baseline: 'middle' });
    });
    if (medals.length > 12) text(ctx, `+${medals.length - 12} MORE`, mx + mw - 18, my + mh - 14, { font: FONTS.tiny, fill: COLORS.inkFaint, align: 'right' });

    // The next map choice.
    card(ctx, 20, NEXT_TOP, 1240, 132, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'NEXT MAP', 38, NEXT_TOP + 26, { font: FONTS.h3, fill: COLORS.ink, spacing: 1.2 });
    text(ctx, 'PICK ONE', 38, NEXT_TOP + 44, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.4 });
    options.slice(0, 2).forEach((map, i) => {
      const bx = 250 + i * 360;
      const by = NEXT_TOP + 16;
      const on = ui.hoverMap === map.id;
      roundRect(ctx, bx, by, 340, 100, 9);
      ctx.fillStyle = on ? alpha(COLORS.signalBright, 0.2) : alpha(COLORS.ink, 0.035);
      ctx.fill();
      ctx.strokeStyle = on ? COLORS.signal : COLORS.line;
      ctx.lineWidth = on ? 2 : 1;
      ctx.stroke();
      text(ctx, `ACT ${map.act} · PAR ${map.par}`, bx + 16, by + 22, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.4 });
      text(ctx, map.name.toUpperCase(), bx + 16, by + 48, { font: FONTS.h2, fill: COLORS.ink });
      text(ctx, map.blurb ?? '', bx + 16, by + 68, { font: FONTS.small, fill: COLORS.inkSoft });
      text(ctx, `PAR ${map.par} ROUNDS · REWARD ${map.reward}`, bx + 16, by + 86, { font: FONTS.tiny, fill: COLORS.inkFaint });
      if (on) pill(ctx, 'CHOSEN', bx + 270, by + 14, { fill: alpha(COLORS.signalBright, 0.3), ink: '#7a5600', border: COLORS.signal, h: 16 });
    });

    // The squad as it came out.
    const sy = NEXT_TOP + 148;
    card(ctx, 20, sy, 960, 96, { border: COLORS.line, fill: alpha(COLORS.paper, 0.92) });
    text(ctx, 'SQUAD', 38, sy + 24, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.4 });
    state.units.filter((u) => u.side === 'squad').forEach((u, i) => {
      const ux = 38 + i * 230;
      const cls = getClass(u.cls);
      text(ctx, u.name.toUpperCase(), ux, sy + 48, { font: FONTS.h3, fill: COLORS.ink });
      text(ctx, `${cls?.name ?? 'Squad'} · ${u.hp}/${u.maxHp} HP`, ux, sy + 64, { font: FONTS.tiny, fill: COLORS.inkFaint });
      roundRect(ctx, ux, sy + 72, 200, 6, 3);
      ctx.fillStyle = alpha(COLORS.ink, 0.1);
      ctx.fill();
      roundRect(ctx, ux, sy + 72, 200 * Math.max(0, u.hp / u.maxHp), 6, 3);
      ctx.fillStyle = COLORS.squadBright;
      ctx.fill();
    });

    // Continue.
    const bx = 1018;
    const by = sy + 10;
    roundRect(ctx, bx, by, 242, 76, 10);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();
    text(ctx, 'CONTINUE', bx + 20, by + 32, { font: FONTS.h2, fill: COLORS.paper, spacing: 1 });
    text(ctx, 'TO THE CAMP', bx + 20, by + 52, { font: FONTS.tiny, fill: alpha(COLORS.paper, 0.6), spacing: 1.4 });

    drawFooterSpec(ctx, COUNTS, WIDTH, 770);
  }

  function handleMove(x, y) {
    if (y >= NEXT_TOP + 16 && y <= NEXT_TOP + 116) {
      const i = Math.floor((x - 250) / 360);
      if (i >= 0 && i < options.length) ui.hoverMap = options[i].id;
    }
  }

  function handleClick(x, y) {
    if (y >= NEXT_TOP + 16 && y <= NEXT_TOP + 116) {
      const i = Math.floor((x - 250) / 360);
      if (i >= 0 && i < options.length) {
        ui.hoverMap = options[i].id;
        run.mapId = options[i].id;
      }
    }
    if (x >= 1018 && x <= 1260 && y >= NEXT_TOP + 158 && y <= NEXT_TOP + 234) onContinue?.(ui.hoverMap);
  }

  function handleKey(key) {
    if (key === 'Enter' || key === ' ') onContinue?.(ui.hoverMap);
  }

  return { state, run, ui, draw, handleMove, handleClick, handleKey, grade, rows, total };
}
