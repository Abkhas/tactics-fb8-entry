// The campaign: one run over the three acts. It tracks the squad's levels,
// HP carried between maps, relics, medals, the map cleared and the record of
// every battle. A run is a plain object so it can be saved as JSON.
import { getClass } from '../data/classes.js';
import { getMap, mapsOfAct as mapsByAct } from '../data/maps.js';
import { getRelic } from '../data/relics.js';
import { getMedal } from '../data/medals.js';
import { createRandom, pickAt, shuffleAt } from './random.js';

/** A new campaign with a fixed squad of four classes. */
export function createCampaign({ seed = 1, difficulty = 'squall', classes = ['vanguard', 'marksman', 'warden', 'relay'] } = {}) {
  return {
    seed: seed >>> 0,
    difficulty,
    act: 1,
    mapIndex: 0,
    mapId: mapsByAct(1)[0].id,
    cleared: [],
    roster: classes.map((cls, i) => ({
      cls,
      level: 1,
      xp: 0,
      hpBonus: 0,
      skills: getClass(cls).skills.slice(0, 2),
      alive: true,
    })),
    relics: [],
    runes: [],
    medals: [],
    battles: [],
    signalPoints: 0,
    gold: 0,
    campChoices: null,
    finished: false,
    won: false,
  };
}

/** Total XP to the next level. */
export function xpToNext(level) {
  return 20 + level * 10;
}

/** Add XP to every living squad member and level them up at the threshold. */
export function awardXp(run, amount) {
  const ups = [];
  for (const member of run.roster) {
    if (!member.alive) continue;
    member.xp += amount;
    while (member.xp >= xpToNext(member.level)) {
      member.xp -= xpToNext(member.level);
      member.level += 1;
      member.hpBonus += 6;
      const cls = getClass(member.cls);
      const nextSkill = cls.skills.find((s) => !member.skills.includes(s));
      if (nextSkill) member.skills.push(nextSkill);
      ups.push({ cls: member.cls, level: member.level });
    }
  }
  return ups;
}

/** Record a finished battle and mark its map cleared. */
export function recordBattle(run, state, grade) {
  const entry = {
    mapId: state.mapId,
    outcome: state.outcome,
    round: state.round,
    grade: grade.grade,
    score: grade.score,
    kills: state.stats.kills,
    losses: state.stats.losses,
    medals: state.medals.slice(),
    chain: state.maxChain,
  };
  run.battles.push(entry);
  if (state.outcome === 'victory' && !run.cleared.includes(state.mapId)) {
    run.cleared.push(state.mapId);
    run.signalPoints += 1 + (grade.grade === 'S' ? 1 : 0);
    run.gold += 10 + state.stats.kills * 2;
  }
  for (const id of state.medals) if (!run.medals.includes(id)) run.medals.push(id);
  if (state.outcome === 'victory') {
    const ups = awardXp(run, 8 + state.stats.kills * 3 + state.maxChain * 2);
    run.lastUps = ups;
  }
  return entry;
}

/** Move to the next uncleared map of the act, or the next act. */
export function advance(run) {
  const actMaps = mapsByAct(run.act);
  const index = actMaps.findIndex((m) => !run.cleared.includes(m.id) && m.id !== run.mapId);
  if (index >= 0) {
    run.mapId = actMaps[index].id;
    run.mapIndex = index;
    return run.mapId;
  }
  if (run.act < 3) {
    run.act += 1;
    const next = mapsByAct(run.act);
    run.mapId = next[0].id;
    run.mapIndex = 0;
    return run.mapId;
  }
  run.finished = true;
  run.won = true;
  return null;
}

/** Has the run lost: every squad member down in a battle. */
export function markDefeat(run) {
  run.finished = true;
  run.won = false;
}

/** The three camp choices: one relic, one rune, one recruit at prices. */
export function rollCampChoices(run) {
  if (run.campChoices) return run.campChoices;
  const relicPool = shuffleAt(run.seed, `camp:relic:${run.cleared.length}`, RELIC_POOL).slice(0, 3);
  const runePool = shuffleAt(run.seed, `camp:rune:${run.cleared.length}`, RUNE_POOL).slice(0, 3);
  const recruitPool = shuffleAt(run.seed, `camp:recruit:${run.cleared.length}`, RECRUIT_POOL).slice(0, 3);
  const priced = (id, base, i) => ({ id, price: base + i * 2 });
  run.campChoices = {
    relics: relicPool.map((id, i) => priced(id, 6, i)),
    runes: runePool.map((id, i) => priced(id, 4, i)),
    recruits: recruitPool.map((id, i) => priced(id, 8, i)),
  };
  return run.campChoices;
}

// Small pools for the camp draft; the data modules hold the full tables.
const RELIC_POOL = ['glass_lens', 'whet_stone', 'twin_prong', 'iron_heel', 'chain_hook', 'amber_bead', 'lantern_core', 'crit_prism', 'steady_dish', 'reed_mat', 'quiet_drum', 'brass_eye'];
const RUNE_POOL = ['spark_rune', 'surge_rune', 'ward_rune', 'mend_rune', 'gale_rune', 'tide_rune'];
const RECRUIT_POOL = ['lancer', 'sapper', 'shademark', 'anchorite', 'stormcaller', 'tidekeeper'];

/** Take a camp offer if it can be afforded. */
export function takeCampOffer(run, kind, id) {
  const choices = rollCampChoices(run);
  const list = choices[kind];
  const offer = list.find((o) => o.id === id);
  if (!offer || run.gold < offer.price) return false;
  run.gold -= offer.price;
  if (kind === 'relics') run.relics.push(id);
  else if (kind === 'runes') run.runes.push(id);
  else if (kind === 'recruits' && run.roster.length < 6) {
    const cls = getClass(id);
    run.roster.push({ cls: id, level: 1, xp: 0, hpBonus: 0, skills: cls.skills.slice(0, 2), alive: true });
  }
  run.campChoices = null;
  return true;
}

/** The map after this one, for the "next map" choice on the report. */
export function nextMaps(run) {
  const actMaps = mapsByAct(run.act).filter((m) => m.id !== run.mapId && !run.cleared.includes(m.id));
  if (actMaps.length > 0) return actMaps.slice(0, 2);
  if (run.act < 3) return mapsByAct(run.act + 1).slice(0, 2);
  return [];
}

/** A summary of the run for the campaign screen. */
export function runSummary(run) {
  const cleared = run.cleared.length;
  const total = 24;
  return {
    act: run.act,
    cleared,
    total,
    relics: run.relics.map((id) => getRelic(id)).filter(Boolean),
    medals: run.medals.map((id) => getMedal(id)).filter(Boolean),
    battles: run.battles.length,
    won: run.won,
    finished: run.finished,
  };
}

/** Serialise the run (save). */
export function saveRun(run) {
  return JSON.stringify(run);
}

/** Read a saved run. */
export function loadRun(text) {
  return JSON.parse(text);
}

/** A deterministic tie-break pick for the report's next map. */
export function pickNextMap(run, seedKey) {
  const options = nextMaps(run);
  if (options.length === 0) return null;
  const rng = createRandom((run.seed ^ seedKey.length) >>> 0);
  return options[Math.floor(rng() * options.length)];
}
