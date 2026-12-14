// Boot: set up the canvas, read ?shot= and ?seed=, and open either a staged
// scene or a fresh campaign battle. The loop is a fixed-step tick so the game
// runs the same on any display; the shots are drawn once and left still.
import { setupCanvas } from './render/frame.js';
import { createBattleScreen } from './screens/battle.js';
import { createCampScreen } from './screens/camp.js';
import { createReportScreen } from './screens/report.js';
import { campShot, coverShot, pushShot, reportShot, stageTarget } from './shots.js';
import { createBattle } from './core/battle.js';
import { startRound } from './core/rounds.js';
import { createCampaign } from './core/campaign.js';
import { loadRun } from './core/campaign.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
setupCanvas(canvas);

window.addEventListener('error', (e) => {
  status.textContent = `ERROR ${e.message} @ ${e.filename}:${e.lineno}:${e.colno}`;
});
window.addEventListener('unhandledrejection', (e) => {
  status.textContent = `REJECTION ${e.reason && e.reason.stack ? e.reason.stack : e.reason}`;
});

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

let screen = null;

if (shot === 'cover') {
  const scene = coverShot(seed);
  screen = createBattleScreen(canvas, scene.state);
  stageTarget(screen, scene);
} else if (shot === 'push') {
  const scene = pushShot(seed);
  screen = createBattleScreen(canvas, scene.state);
  stageTarget(screen, scene);
} else if (shot === 'camp') {
  const scene = campShot(seed);
  screen = createCampScreen(canvas, scene.run);
} else if (shot === 'report') {
  const scene = reportShot(seed);
  screen = createReportScreen(canvas, scene.state, scene.run);
} else {
  // A fresh campaign's first battle.
  const saved = readSave();
  const run = saved ?? createCampaign({ seed, difficulty: 'squall' });
  const state = createBattle({
    mapId: run.mapId,
    roster: run.roster.map((m) => ({ cls: m.cls, skills: m.skills, hpBonus: m.hpBonus })),
    relics: run.relics,
    runes: run.runes,
    difficulty: run.difficulty,
    seed,
  });
  startRound(state);
  screen = createBattleScreen(canvas, state, { onEnd: () => {} });
}

function readSave() {
  try {
    const text = localStorage.getItem('signalfall.run');
    return text ? loadRun(text) : null;
  } catch {
    return null;
  }
}

function draw() {
  screen.draw();
}

if (screen) {
  draw();
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 1280;
    const y = ((e.clientY - r.top) / r.height) * 800;
    screen.handleMove?.(x, y);
    draw();
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 1280;
    const y = ((e.clientY - r.top) / r.height) * 800;
    screen.handleClick?.(x, y);
    draw();
  });
  window.addEventListener('keydown', (e) => {
    screen.handleKey?.(e.key);
    draw();
  });
  status.textContent = 'SIGNALFALL ready.';
}
