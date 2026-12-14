// The round loop: start a round, run the foes, advance the storm, end a round
// and decide the battle. A round is squad phase → foe phase → storm → next
// round. The storm front moves west one column per round, so the board gets
// smaller and a slow squad loses ground it cannot get back.
import { advanceStorm, spreadFlood, tickFlood } from './grid.js';
import { takeFoeTurn } from './ai.js';
import { computeTurnOrder, logLine, squadUnits, foeUnits, living, bossUnit } from './battle.js';
import { relayDecay } from './push.js';
import { roundAp } from './signal.js';
import { addStatus, tickStatuses } from './units.js';
import { getMedal } from '../data/medals.js';
import { getRune } from '../data/runes.js';

/** Begin a round: refresh AP from the relay, clear flags, set the first actor. */
export function startRound(state) {
  state.phase = 'squad';
  state.ordersThisRound = 0;
  state.pushesThisRound = 0;
  state.chain = 0;
  state.signal = Math.min(state.signalCap, state.signal + 2 + state.relicValue('signal_gain', 0));
  for (const unit of living(state)) {
    unit.ap = unit.side === 'squad' ? roundAp(state, unit) : unit.maxAp;
    unit.acted = false;
    unit.moved = false;
  }
  const squad = squadUnits(state);
  state.activeUnit = squad.length > 0 ? squad[0].id : null;
  computeTurnOrder(state);
  logLine(state, `Round ${state.round} · storm at column ${state.board.stormX}`, 'plain');
  return state;
}

/** The next squad unit that has not acted, or null. */
export function nextActor(state) {
  const next = squadUnits(state).find((u) => !u.acted);
  state.activeUnit = next ? next.id : null;
  return next ?? null;
}

/** Run every foe's turn once. */
export function runFoePhase(state) {
  state.phase = 'foe';
  state.activeUnit = null;
  for (const foe of foeUnits(state)) {
    if (!foe.alive) continue;
    takeFoeTurn(state, foe);
    if (checkDefeat(state)) return state;
  }
  return state;
}

/** Advance the storm and its flood, and damage units it swallows. */
export function stormPhase(state) {
  advanceStorm(state.board, 1);
  tickFlood(state.board);
  spreadFlood(state.board, state.board.stormX);
  state.stats.stormRounds += 1;
  for (const unit of living(state)) {
    if (unit.x < state.board.stormX) continue;
    const damage = 4 + state.round * 2;
    unit.hp -= damage;
    if (unit.side === 'squad') state.stats.damageTaken += damage;
    logLine(state, `${unit.name} is caught by the storm (-${damage})`, 'storm');
    if (unit.hp <= 0) {
      unit.hp = 0;
      unit.alive = false;
      if (unit.side === 'squad') state.stats.losses += 1;
      else state.stats.kills += 1;
    }
  }
  relayDecay(state);
}

/** Did the squad win: no foes left. */
export function checkVictory(state) {
  if (foeUnits(state).length === 0) {
    state.outcome = 'victory';
    return true;
  }
  return false;
}

/** Did the squad lose: no squad left. */
export function checkDefeat(state) {
  if (squadUnits(state).length === 0) {
    state.outcome = 'defeat';
    return true;
  }
  return false;
}

/** Finish a round: foe phase, storm, end-of-round effects, then the next round. */
export function endRound(state) {
  runFoePhase(state);
  if (checkDefeat(state)) return state;
  stormPhase(state);
  if (checkVictory(state)) return state;
  if (checkDefeat(state)) return state;
  for (const unit of living(state)) tickStatuses(unit);
  const boss = bossUnit(state);
  if (boss?.telegraph) {
    // A telegraph that was not landed this round stays visible one more round.
    if (boss.telegraph.age) boss.telegraph = null;
    else boss.telegraph.age = 1;
  }
  state.round += 1;
  startRound(state);
  return state;
}

/**
 * The medals earned by a finished battle. Each medal is a named, checkable
 * condition on the battle's stats, read from the same numbers the report shows.
 */
export function earnMedals(state) {
  const earned = [];
  const add = (id) => {
    const medal = getMedal(id);
    if (medal) earned.push(id);
  };
  const s = state.stats;
  const won = state.outcome === 'victory';
  if (won) add('first_blood');
  if (s.losses === 0) add('no_losses');
  if (s.maxChain >= 5 || s.chainBest >= 5) add('chain_master');
  if (s.heightKills >= 3) add('height_work');
  if (s.rangeKills >= 3) add('marksman');
  if (s.crits >= 2) add('crit');
  if (s.counters >= 2) add('counter');
  if (s.runesUsed >= 2) add('rune_use');
  if (s.damageTaken === 0 && won) add('flawless');
  if (state.round <= 6 && won) add('swift');
  if (state.round <= 4 && won) add('lightning');
  if (s.floodKills >= 2) add('flood_push');
  if (state.map.boss && won) add('boss_slayer');
  if (s.signalSpent >= 20) add('burner');
  if (s.healedFull >= 1) add('rescue');
  if (state.signal >= 6 && won) add('thrifty');
  if (s.overkill >= 6) add('overkill');
  if (s.runesUsed === 0 && won) add('no_rune');
  if (squadUnits(state).some((u) => u.cls === 'relay') && won) add('relay_keep');
  state.medals = earned;
  return earned;
}

/** The letter grade of a finished battle, from its score. */
export function gradeOf(state) {
  const s = state.stats;
  let score = 0;
  score += state.outcome === 'victory' ? 60 : 0;
  score += Math.min(20, s.kills * 3);
  score += Math.min(15, state.maxChain * 4);
  score += Math.min(10, s.crits * 3);
  score += Math.min(10, s.runesUsed * 4);
  score -= s.losses * 8;
  score -= Math.min(15, Math.floor(s.damageTaken / 20));
  score -= state.round > 6 ? state.round - 6 : 0;
  score += Math.round(state.difficulty.renown * 6);
  const grade = score >= 88 ? 'S' : score >= 72 ? 'A' : score >= 56 ? 'B' : score >= 40 ? 'C' : 'D';
  return { score: Math.max(0, Math.round(score)), grade };
}

/** The ledger rows of the victory report: each a named count that sums to the score. */
export function ledgerRows(state) {
  const s = state.stats;
  const rows = [
    { label: 'Victory', value: state.outcome === 'victory' ? 60 : 0 },
    { label: `Foes felled ×3 (${s.kills})`, value: Math.min(20, s.kills * 3) },
    { label: `Best chain ×4 (${state.maxChain})`, value: Math.min(15, state.maxChain * 4) },
    { label: `Crits ×3 (${s.crits})`, value: Math.min(10, s.crits * 3) },
    { label: `Runes ×4 (${s.runesUsed})`, value: Math.min(10, s.runesUsed * 4) },
    { label: `Losses ×-8 (${s.losses})`, value: -s.losses * 8 },
    { label: `Damage taken ÷20 (${s.damageTaken})`, value: -Math.min(15, Math.floor(s.damageTaken / 20)) },
    { label: `Rounds over 6 (${state.round})`, value: state.round > 6 ? -(state.round - 6) : 0 },
    { label: `Difficulty ${state.difficulty.name}`, value: Math.round(state.difficulty.renown * 6) },
  ];
  return rows;
}

/** Apply rune effects that fire at round start. */
export function fireRoundRunes(state) {
  for (const entry of state.runes) {
    const rune = getRune(entry.id);
    if (!rune || entry.used) continue;
    if (rune.trigger === 'round') {
      rune.apply(state, { x: state.board.stormX, y: 5 });
      entry.used = true;
      state.stats.runesUsed += 1;
      logLine(state, `Rune ${rune.name} fires`, 'rune');
    }
  }
}

/** A rally for every squad unit when a boss falls. */
export function onBossDown(state) {
  for (const unit of squadUnits(state)) addStatus(unit, 'rally', 3);
  logLine(state, 'The Warden falls. The squad rallies.', 'kill');
}
