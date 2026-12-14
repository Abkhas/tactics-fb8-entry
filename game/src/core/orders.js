// Orders: the priced actions a squad unit issues. An order is taken, paid for
// in AP and Signal, its numbers are rolled from the battle seed, and it is
// applied to the board. Every order returns a record the log and the animation
// read, so what is shown and what happened are the same roll.
import { getSkill } from '../data/skills.js';
import { getRune } from '../data/runes.js';
import { addStatus, hasStatus, tickStatuses } from './units.js';
import { canTarget, damageRange, hitChance, isFlanked, previewOrder } from './combat.js';
import { advanceStorm, tilesInRange, tileAt } from './grid.js';
import { chainCost, orderAp, orderCost, placeBeacon, relayRange } from './signal.js';
import { logLine } from './battle.js';
import { pushOrder } from './push.js';

/** The plain strike order for a unit: its first damaging skill or a default. */
export function strikeSkill(unit) {
  for (const id of unit.skills) {
    const skill = getSkill(id);
    if (skill && (skill.kind === 'attack' || skill.kind === 'shot' || skill.kind === 'melee')) return skill;
  }
  return getSkill('strike') ?? {
    id: 'strike', name: 'Strike', kind: 'attack', ap: 40, rng: unit.rng, acc: 0, dmg: [0, 0],
    desc: 'A plain attack with the unit\'s weapon.',
  };
}

/** Every order a squad unit can take right now, with its price and targets. */
export function availableOrders(state, unit) {
  const out = [];
  for (const id of unit.skills) {
    const skill = getSkill(id);
    if (!skill) continue;
    const cost = orderCost(state, skill);
    const ap = orderAp(skill);
    const affordable = unit.ap >= ap && state.signal >= cost;
    const targets = skill.kind === 'place'
      ? tilesInRange(state.board, unit.x, unit.y, skill.rng).filter((t) => !state.units.some((u) => u.alive && u.x === t.x && u.y === t.y))
      : state.units.filter((u) => u.alive && canTarget(state, unit, u, skill));
    out.push({ skill, cost, ap, affordable, targets });
  }
  const pushCost = chainCost(state, state.pushesThisRound);
  out.push({
    skill: { id: 'push', name: 'Push relay', kind: 'push', ap: 20, rng: 1, acc: 0, dmg: [0, 0], desc: 'Move the relay forward and chain-push a foe.' },
    cost: pushCost,
    ap: 20,
    affordable: unit.ap >= 20 && state.signal >= pushCost,
    targets: [],
  });
  return out;
}

/** Roll a hit: the chance compared to a seeded roll. */
function rollHit(state, chance, key) {
  const roll = Math.floor(state.seedRoll(key) * 100) + 1;
  return { roll, hit: roll <= chance };
}

/** Roll damage in [min, max] for a key. */
function rollDamage(state, min, max, key) {
  return state.seedInt(key, min, max);
}

/**
 * Take an attack order. Returns { ok, record } where record has the preview,
 * the roll, the damage and the result.
 */
export function takeAttack(state, attacker, target, skill) {
  if (!canTarget(state, attacker, target, skill)) return { ok: false, why: 'out of range or sight' };
  const ap = orderAp(skill);
  const cost = orderCost(state, skill);
  if (attacker.ap < ap) return { ok: false, why: 'not enough AP' };
  if (state.signal < cost) return { ok: false, why: 'not enough Signal' };

  const preview = previewOrder(state, attacker, target, skill);
  const key = `${state.round}:${attacker.id}:${target.id}:${skill.id}:${state.ordersThisRound}`;
  const { roll, hit } = rollHit(state, preview.hit, key);
  attacker.ap -= ap;
  state.signal -= cost;
  state.stats.signalSpent += cost;
  state.ordersThisRound += 1;

  const record = {
    kind: 'attack', attackerId: attacker.id, targetId: target.id, skillId: skill.id,
    preview, roll, hit, damage: 0, killed: false, crit: false,
  };

  if (hit) {
    let damage = rollDamage(state, preview.min, preview.max, `${key}:dmg`);
    const critRoll = state.seedRoll(`${key}:crit`) * 100;
    if (attacker.side === 'squad' && critRoll < preview.crit) {
      damage = Math.round(damage * 1.5);
      record.crit = true;
      state.stats.crits += 1;
    }
    if (attacker.side === 'squad' && hasStatus(target, 'marked') && state.relicValue('mark_damage', 0) > 0) {
      damage += state.relicValue('mark_damage', 0);
    }
    record.damage = damage;
    target.hp -= damage;
    if (attacker.side === 'squad') state.stats.damageDealt += damage;
    else state.stats.damageTaken += damage;
    if (target.hp > 0 && target.side === 'foe' && hasStatus(target, 'pathmark')) {
      target.hp -= 0;
    }
    if (target.hp <= 0) {
      record.killed = true;
      target.hp = 0;
      target.alive = false;
      state.stats.kills += attacker.side === 'squad' ? 1 : 0;
      state.stats.losses += attacker.side === 'foe' ? 1 : 0;
      if (attacker.side === 'foe') {
        const flooded = tileAt(state.board, target.x, target.y)?.flooded;
        if (flooded) state.stats.floodKills += 1;
      }
      logLine(state, `${attacker.name} fells ${target.name}`, 'kill');
    } else if (target.side === 'foe' && target.rng >= Math.max(Math.abs(target.x - attacker.x), Math.abs(target.y - attacker.y))) {
      // Foes strike back once when the attacker is inside their reach.
      const back = Math.min(target.dmg[1], Math.max(1, Math.floor(target.dmg[1] * 0.4)));
      attacker.hp = Math.max(0, attacker.hp - back);
      state.stats.counters += 1;
      state.stats.damageTaken += back;
      record.counter = back;
      if (attacker.hp <= 0) {
        attacker.alive = false;
        state.stats.losses += 1;
        record.killed = record.killed || true;
      }
    }
  }

  // Marks and pings are consumed by the order that used them.
  if (hit && target.statuses.marked) delete target.statuses.marked;
  logLine(state, `${attacker.name} ${hit ? 'hits' : 'misses'} ${target.name} (${preview.hit}% → ${hit ? record.damage : 0} dmg)`, hit ? 'good' : 'miss');
  return { ok: true, record };
}

/** Take a support order: heal, buff, place. */
export function takeSupport(state, unit, target, skill) {
  const ap = orderAp(skill);
  const cost = orderCost(state, skill);
  if (unit.ap < ap) return { ok: false, why: 'not enough AP' };
  if (state.signal < cost) return { ok: false, why: 'not enough Signal' };

  const record = { kind: skill.kind, attackerId: unit.id, targetId: target?.id ?? null, skillId: skill.id, amount: 0 };
  if (skill.kind === 'heal') {
    const amount = Math.round((target.maxHp - target.hp) * 0.5) + (skill.dmg?.[0] ?? 0);
    const healed = Math.min(amount, target.maxHp - target.hp);
    target.hp += healed;
    record.amount = healed;
    if (target.hp === target.maxHp) state.stats.healedFull += 1;
    logLine(state, `${unit.name} mends ${target.name} for ${healed}`, 'good');
  } else if (skill.kind === 'buff') {
    const status = skill.status ?? 'rally';
    addStatus(target, status, skill.rounds ?? 2, skill.value ?? 1);
    record.status = status;
    logLine(state, `${unit.name} gives ${target.name} ${status}`, 'good');
  } else if (skill.kind === 'place') {
    placeBeacon(state, target.x, target.y, skill.rounds ?? 99);
    record.at = { x: target.x, y: target.y };
    logLine(state, `${unit.name} sets a beacon at ${target.x},${target.y}`, 'good');
  }
  unit.ap -= ap;
  state.signal -= cost;
  state.stats.signalSpent += cost;
  state.ordersThisRound += 1;
  return { ok: true, record };
}

/** The push order: the core choice of the turn. See push.js. */
export function takePush(state, unit, target) {
  return pushOrder(state, unit, target);
}

/** Use a rune: each rune once per map. */
export function useRune(state, slot, at) {
  const entry = state.runes[slot];
  if (!entry || entry.used) return { ok: false, why: 'rune spent' };
  const rune = getRune(entry.id);
  if (!rune) return { ok: false, why: 'unknown rune' };
  const result = rune.apply(state, at);
  if (!result || result.ok === false) return result ?? { ok: false };
  entry.used = true;
  state.stats.runesUsed += 1;
  logLine(state, `Rune ${rune.name}: ${result.text ?? ''}`, 'rune');
  return { ok: true, rune, result };
}

/** Spend AP to hold position (Hold: keep the relay, regain a little Signal). */
export function takeHold(state, unit) {
  if (unit.ap < 10) return { ok: false, why: 'not enough AP' };
  unit.ap -= 10;
  state.signal = Math.min(state.signalCap, state.signal + 2);
  logLine(state, `${unit.name} holds the line (+2 Signal)`, 'plain');
  return { ok: true };
}

/** Burn a mark: pay Signal to mark a foe for the next order (+15 hit). */
export function takeMark(state, unit, target) {
  const cost = Math.max(1, 2 - state.relicValue('mark_cost', 0));
  if (state.signal < cost || unit.ap < 10) return { ok: false, why: 'not enough AP or Signal' };
  unit.ap -= 10;
  state.signal -= cost;
  addStatus(target, 'marked', 2);
  logLine(state, `${unit.name} marks ${target.name}`, 'good');
  return { ok: true };
}

/** End a squad unit's turn. */
export function finishUnit(state, unit) {
  unit.acted = true;
  unit.ap = 0;
  state.activeUnit = null;
}

/** Tick the statuses at the end of a unit's turn. */
export function endUnitTurn(state, unit) {
  tickStatuses(unit);
}

/** Advance the storm one column and apply its effects. Returns the tiles lost. */
export function stormStep(state) {
  const before = state.board.stormX;
  advanceStorm(state.board, 1);
  state.stats.stormRounds += 1;
  const lost = [];
  for (const unit of state.units) {
    if (!unit.alive) continue;
    if (unit.x >= state.board.stormX) {
      const damage = 6 + state.round * 2;
      unit.hp -= damage;
      lost.push({ unit, damage });
      state.stats.damageTaken += unit.side === 'squad' ? damage : 0;
      if (unit.hp <= 0) {
        unit.hp = 0;
        unit.alive = false;
        if (unit.side === 'squad') state.stats.losses += 1;
        else state.stats.kills += 1;
      }
    }
  }
  logLine(state, `The storm takes column ${before - 1}`, 'storm');
  return lost;
}

/** The relay range this round (re-export for screens). */
export function currentRelayRange(state) {
  return relayRange(state);
}

/** Short label of an order, e.g. "Spike Volley · Signal 3 · AP 48". */
export function orderLabel(state, skill) {
  return `${skill.name} · Signal ${orderCost(state, skill)} · AP ${orderAp(skill)}`;
}

/** Is the target previewable (for drawing the exact numbers). */
export function previewFor(state, attacker, target, skill) {
  if (!canTarget(state, attacker, target, skill)) return null;
  return { preview: previewOrder(state, attacker, target, skill), flanked: isFlanked(state, attacker, target) };
}

/** The damage range without a roll (for the preview strip). */
export function rangeFor(state, attacker, target, skill) {
  return damageRange(state, attacker, target, skill);
}

/** The hit chance without a roll. */
export function chanceFor(state, attacker, target, skill) {
  return hitChance(state, attacker, target, skill);
}
