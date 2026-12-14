// The camp: the act's map road on the left, the draft of three priced relics,
// runes and recruits in the middle, and the roster on the right. One screen,
// because a camp is one decision: what to bring to the next map.
import { COLORS, FONTS, alpha, card, pill, roundRect, text, textWidth } from '../render/theme.js';
import { HEIGHT, WIDTH, beginFrame } from '../render/frame.js';
import { mapsOfAct } from '../data/maps.js';
import { getRelic } from '../data/relics.js';
import { getRune } from '../data/runes.js';
import { getClass } from '../data/classes.js';
import { getMedal } from '../data/medals.js';
import { rollCampChoices, takeCampOffer, xpToNext } from '../core/campaign.js';
import { drawBand, drawFooterSpec } from '../render/hud.js';
import { COUNTS } from './battle.js';

const ROWS = 3;

export function createCampScreen(canvas, run, { onStart } = {}) {
  const ctx = canvas.getContext('2d');
  const dpr = canvas.width / WIDTH;
  const choices = rollCampChoices(run);
  const ui = { hoverOffer: { kind: 'relics', index: 0 }, hoverMap: run.mapId };

  const MAP_X = 20;
  const MAP_Y = 92;
  const MAP_W = 380;
  const MAP_H = 566;
  const CAMP_X = 412;
  const CAMP_Y = 92;
  const CAMP_W = 476;
  const CAMP_H = 566;
  const ROST_X = 900;
  const ROST_Y = 92;
  const ROST_W = 360;
  const ROST_H = 566;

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
      title: 'SIGNALFALL',
      subtitle: `CAMP · ACT ${run.act} · ${run.cleared.length} MAPS CLEARED`,
      chips: [
        { label: `GOLD ${run.gold}`, fill: alpha(COLORS.signalBright, 0.25), ink: '#7a5600', border: COLORS.signal },
        { label: `RELICS ${run.relics.length}`, fill: alpha(COLORS.squadBright, 0.14), ink: COLORS.squad, border: COLORS.squadBright },
        { label: `MEDALS ${run.medals.length}`, fill: alpha(COLORS.bossBright, 0.12), ink: COLORS.boss, border: COLORS.bossBright },
      ],
    });

    drawMap();
    drawDraft();
    drawRoster();

    // The bottom bar: what this screen is for, and the way out.
    card(ctx, 20, 670, 1240, 88, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'DRAFT ONE OFFER, THEN TAKE THE ROAD', 40, 700, { font: FONTS.h3, fill: COLORS.ink, spacing: 1 });
    text(ctx, 'Relics, runes and recruits are priced in gold. Gold comes from cleared maps and kills.', 40, 720, { font: FONTS.small, fill: COLORS.inkSoft });
    const bx = 1000;
    const by = 682;
    roundRect(ctx, bx, by, 242, 62, 10);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();
    text(ctx, 'TO BATTLE', bx + 20, by + 26, { font: FONTS.h2, fill: COLORS.paper, spacing: 1 });
    text(ctx, (mapsOfAct(run.act).find((m) => m.id === run.mapId)?.name ?? 'NEXT MAP').toUpperCase(), bx + 20, by + 44, { font: FONTS.tiny, fill: alpha(COLORS.paper, 0.6), spacing: 1.2 });

    drawFooterSpec(ctx, COUNTS, WIDTH, 770);
  }

  function drawMap() {
    card(ctx, MAP_X, MAP_Y, MAP_W, MAP_H, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'THE ROAD', MAP_X + 18, MAP_Y + 26, { font: FONTS.h3, fill: COLORS.ink, spacing: 1.2 });
    text(ctx, `ACT ${run.act}`, MAP_X + MAP_W - 18, MAP_Y + 26, { font: FONTS.tiny, fill: COLORS.inkFaint, align: 'right', spacing: 1.4 });
    const actMaps = mapsOfAct(run.act);
    const rowH = 54;
    const top = MAP_Y + 48;
    // The road line behind the nodes.
    ctx.save();
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(MAP_X + 42, top + rowH / 2);
    ctx.lineTo(MAP_X + 42, top + (actMaps.length - 1) * rowH + rowH / 2);
    ctx.stroke();
    ctx.restore();

    actMaps.slice(0, 8).forEach((map, i) => {
      const y = top + i * rowH;
      const cleared = run.cleared.includes(map.id);
      const current = map.id === run.mapId;
      const hover = ui.hoverMap === map.id;
      if (current || hover) {
        roundRect(ctx, MAP_X + 10, y, MAP_W - 20, rowH - 8, 8);
        ctx.fillStyle = current ? alpha(COLORS.signalBright, 0.2) : alpha(COLORS.ink, 0.04);
        ctx.fill();
        if (current) {
          ctx.strokeStyle = COLORS.signal;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }
      // The node.
      ctx.beginPath();
      ctx.arc(MAP_X + 42, y + (rowH - 8) / 2, 12, 0, Math.PI * 2);
      ctx.fillStyle = cleared ? COLORS.squad : current ? COLORS.signal : COLORS.paperDeep;
      ctx.fill();
      ctx.strokeStyle = cleared ? COLORS.squad : current ? COLORS.signal : COLORS.lineStrong;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, cleared ? '✓' : String(i + 1), MAP_X + 42, y + (rowH - 8) / 2 + 1, {
        font: FONTS.tiny, fill: cleared || current ? COLORS.paper : COLORS.inkSoft, align: 'center', baseline: 'middle',
      });
      text(ctx, map.name.toUpperCase(), MAP_X + 66, y + 18, { font: FONTS.h3, fill: current ? COLORS.ink : cleared ? COLORS.inkSoft : COLORS.inkFaint });
      text(ctx, `PAR ${map.par} · ${map.reward} G`, MAP_X + 66, y + 34, { font: FONTS.tiny, fill: COLORS.inkFaint });
      if (map.boss) pill(ctx, 'BOSS', MAP_X + MAP_W - 70, y + 10, { fill: alpha(COLORS.bossBright, 0.12), ink: COLORS.boss, border: COLORS.bossBright, h: 16 });
      if (current) pill(ctx, 'NEXT', MAP_X + MAP_W - 70, y + 10, { fill: alpha(COLORS.signalBright, 0.3), ink: '#7a5600', border: COLORS.signal, h: 16 });
    });
  }

  function offerList(kind) {
    return choices[kind] ?? [];
  }

  function drawOfferRow(kind, index, y) {
    const offer = offerList(kind)[index];
    if (!offer) return;
    const data = kind === 'relics' ? getRelic(offer.id) : kind === 'runes' ? getRune(offer.id) : getClass(offer.id);
    const on = ui.hoverOffer.kind === kind && ui.hoverOffer.index === index;
    const afford = run.gold >= offer.price;
    roundRect(ctx, CAMP_X + 12, y, CAMP_W - 24, 44, 8);
    ctx.fillStyle = on ? alpha(COLORS.signalBright, 0.18) : alpha(COLORS.ink, 0.03);
    if (on) ctx.fill();
    if (on) {
      ctx.strokeStyle = COLORS.signal;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    const tint = kind === 'relics' ? COLORS.squad : kind === 'runes' ? COLORS.storm : COLORS.boss;
    ctx.beginPath();
    ctx.arc(CAMP_X + 32, y + 22, 9, 0, Math.PI * 2);
    ctx.fillStyle = alpha(tint, 0.22);
    ctx.fill();
    ctx.strokeStyle = tint;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, (data?.name ?? offer.id).toUpperCase(), CAMP_X + 48, y + 18, { font: FONTS.h3, fill: COLORS.ink });
    text(ctx, (data?.blurb ?? data?.tagline ?? '').slice(0, 62), CAMP_X + 48, y + 33, { font: FONTS.tiny, fill: COLORS.inkSoft });
    const price = `${offer.price} G`;
    const pw = textWidth(ctx, price, FONTS.mono) + 16;
    roundRect(ctx, CAMP_X + CAMP_W - 24 - pw, y + 12, pw, 20, 10);
    ctx.fillStyle = afford ? alpha(COLORS.signalBright, 0.3) : alpha(COLORS.ink, 0.08);
    ctx.fill();
    text(ctx, price, CAMP_X + CAMP_W - 24 - pw + 8, y + 23, { font: FONTS.mono, fill: afford ? '#7a5600' : COLORS.inkFaint, baseline: 'middle' });
    if (!afford) text(ctx, 'NEED GOLD', CAMP_X + CAMP_W - 24 - pw - 6, y + 23, { font: FONTS.tiny, fill: COLORS.kill, align: 'right', baseline: 'middle' });
  }

  function drawDraft() {
    card(ctx, CAMP_X, CAMP_Y, CAMP_W, CAMP_H, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'CAMP DRAFT', CAMP_X + 18, CAMP_Y + 26, { font: FONTS.h3, fill: COLORS.ink, spacing: 1.2 });
    text(ctx, `${run.gold} GOLD`, CAMP_X + CAMP_W - 18, CAMP_Y + 26, { font: FONTS.tiny, fill: '#7a5600', align: 'right', spacing: 1.2 });

    const sections = [
      { kind: 'relics', title: 'RELICS', note: 'carried into every map', tint: COLORS.squad },
      { kind: 'runes', title: 'RUNES', note: 'one use each', tint: COLORS.storm },
      { kind: 'recruits', title: 'RECRUITS', note: 'join the roster', tint: COLORS.boss },
    ];
    let y = CAMP_Y + 44;
    for (const section of sections) {
      text(ctx, section.title, CAMP_X + 18, y + 12, { font: FONTS.tiny, fill: section.tint, spacing: 1.6 });
      text(ctx, section.note, CAMP_X + 18 + textWidth(ctx, section.title, FONTS.tiny) + 16, y + 12, { font: FONTS.tiny, fill: COLORS.inkFaint });
      y += 20;
      for (let i = 0; i < ROWS; i++) {
        drawOfferRow(section.kind, i, y);
        y += 48;
      }
      y += 8;
    }
  }

  function drawRoster() {
    card(ctx, ROST_X, ROST_Y, ROST_W, ROST_H, { border: COLORS.lineStrong, fill: COLORS.paper });
    text(ctx, 'ROSTER', ROST_X + 18, ROST_Y + 26, { font: FONTS.h3, fill: COLORS.ink, spacing: 1.2 });
    text(ctx, `${run.roster.length} OF 6`, ROST_X + ROST_W - 18, ROST_Y + 26, { font: FONTS.tiny, fill: COLORS.inkFaint, align: 'right', spacing: 1.4 });
    run.roster.slice(0, 4).forEach((member, i) => {
      const y = ROST_Y + 44 + i * 106;
      const cls = getClass(member.cls);
      roundRect(ctx, ROST_X + 12, y, ROST_W - 24, 98, 9);
      ctx.fillStyle = alpha(COLORS.ink, 0.03);
      ctx.fill();
      ctx.strokeStyle = COLORS.line;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ROST_X + 40, y + 30, 17, 0, Math.PI * 2);
      ctx.fillStyle = alpha(cls?.tint ?? COLORS.ink, 0.2);
      ctx.fill();
      ctx.strokeStyle = cls?.tint ?? COLORS.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, member.cls.slice(0, 3).toUpperCase(), ROST_X + 40, y + 31, { font: FONTS.tiny, fill: COLORS.ink, align: 'center', baseline: 'middle' });
      text(ctx, (cls?.name ?? member.cls).toUpperCase(), ROST_X + 66, y + 24, { font: FONTS.h3, fill: COLORS.ink });
      text(ctx, `LEVEL ${member.level} · ${member.hpBonus > 0 ? `+${member.hpBonus} HP` : 'BASE HP'}`, ROST_X + 66, y + 40, { font: FONTS.tiny, fill: COLORS.inkFaint });
      // XP.
      const need = xpToNext(member.level);
      roundRect(ctx, ROST_X + 24, y + 54, ROST_W - 48, 6, 3);
      ctx.fillStyle = alpha(COLORS.ink, 0.1);
      ctx.fill();
      roundRect(ctx, ROST_X + 24, y + 54, (ROST_W - 48) * Math.min(1, member.xp / need), 6, 3);
      ctx.fillStyle = COLORS.signal;
      ctx.fill();
      text(ctx, `XP ${member.xp}/${need}`, ROST_X + 24, y + 74, { font: FONTS.tiny, fill: COLORS.inkSoft });
      let sx = ROST_X + 24 + 70;
      for (const skill of member.skills.slice(0, 3)) {
        const pw = pill(ctx, skill.replace(/_/g, ' ').toUpperCase(), sx, y + 64, { h: 16, fill: alpha(COLORS.squadBright, 0.12), ink: COLORS.squad, border: COLORS.squadBright });
        sx += pw + 4;
      }
    });

    if (run.roster.length > 4) text(ctx, `+${run.roster.length - 4} MORE IN THE BAG`, ROST_X + 18, ROST_Y + 500, { font: FONTS.tiny, fill: COLORS.inkFaint });

    // The medals shelf under the roster.
    const my = ROST_Y + ROST_H - 96;
    text(ctx, 'MEDAL SHELF', ROST_X + 18, my, { font: FONTS.tiny, fill: COLORS.inkFaint, spacing: 1.4 });
    if (run.medals.length === 0) text(ctx, 'None yet. Win a map.', ROST_X + 18, my + 22, { font: FONTS.small, fill: COLORS.inkFaint });
    run.medals.slice(0, 6).forEach((id, i) => {
      const medal = getMedal(id);
      const col = i % 2;
      const row = Math.floor(i / 2);
      pill(ctx, (medal?.name ?? id).toUpperCase(), ROST_X + 18 + col * 168, my + 10 + row * 24, { h: 18, fill: alpha(COLORS.bossBright, 0.1), ink: COLORS.boss, border: COLORS.bossBright });
    });
  }

  function handleMove(x, y) {
    // Offers.
    let oy = CAMP_Y + 64;
    for (const kind of ['relics', 'runes', 'recruits']) {
      for (let i = 0; i < ROWS; i++) {
        if (x >= CAMP_X + 12 && x <= CAMP_X + CAMP_W - 12 && y >= oy && y <= oy + 44) ui.hoverOffer = { kind, index: i };
        oy += 48;
      }
      oy += 28;
    }
    // Map road.
    const top = MAP_Y + 48;
    const idx = Math.floor((y - top) / 54);
    const actMaps = mapsOfAct(run.act);
    if (x >= MAP_X && x <= MAP_X + MAP_W && idx >= 0 && idx < Math.min(8, actMaps.length)) ui.hoverMap = actMaps[idx].id;
  }

  function handleClick(x, y) {
    let oy = CAMP_Y + 64;
    for (const kind of ['relics', 'runes', 'recruits']) {
      for (let i = 0; i < ROWS; i++) {
        if (x >= CAMP_X + 12 && x <= CAMP_X + CAMP_W - 12 && y >= oy && y <= oy + 44) {
          const offer = offerList(kind)[i];
          if (offer && takeCampOffer(run, kind, offer.id)) {
            ui.hoverOffer = { kind, index: 0 };
          }
        }
        oy += 48;
      }
      oy += 28;
    }
    const top = MAP_Y + 48;
    const idx = Math.floor((y - top) / 54);
    const actMaps = mapsOfAct(run.act);
    if (x >= MAP_X && x <= MAP_X + MAP_W && idx >= 0 && idx < Math.min(8, actMaps.length) && run.cleared.includes(actMaps[idx].id)) {
      run.mapId = actMaps[idx].id;
      ui.hoverMap = run.mapId;
    }
    if (x >= 1000 && x <= 1242 && y >= 682 && y <= 744) onStart?.(run.mapId);
  }

  function handleKey(key) {
    if (key === 'Enter' || key === ' ') onStart?.(run.mapId);
  }

  return { run, ui, choices, draw, handleMove, handleClick, handleKey };
}
