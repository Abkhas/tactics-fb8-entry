// The hit and damage math, in one place so the preview and the resolved order
// can never disagree. A hit chance is a base plus named parts that sum to the
// shown number: height, flank, cover, terrain, marks and buffs. Damage is a
// range rolled from the battle seed.
import { getSkill } from '../data/skills.js';
import { coverAlong, hasLineOfSight } from './line.js';
import { heightAt } from './grid.js';
import { coverOf, hasStatus } from './units.js';

/** A hit chance as its whole plus a list of named parts, each an integer. */
export function hitChance(state, attacker, target, skill) {
  const parts = [];
  const base = Math.round(attacker.acc + (skill?.acc ?? 0));
  parts.push({ label: 'base', value: base });
  const h = heightAt(state.board, attacker.x, attacker.y) - heightAt(state.board, target.x, target.y);
  if (h > 0) parts.push({ label: `height +${h}`, value: h * 3 + state.relicValue('height_bonus', 0) });
  if (h < 0) parts.push({ label: `height ${h}`, value: h * 3 });
  if (isFlanked(state, attacker, target)) parts.push({ label: 'flank', value: 12 + state.relicValue('flank_bonus', 0) });
  const cover = Math.max(coverOf(state.board, target), coverAlong(state.board, attacker.x, attacker.y, target.x, target.y) > 0 ? 0 : 0);
  if (cover > 0) parts.push({ label: 'cover', value: -cover });
  if (hasStatus(target, 'marked')) parts.push({ label: 'marked', value: 15 + state.relicValue('mark_bonus', 0) });
  if (hasStatus(target, 'pinged')) parts.push({ label: 'pinged', value: 8 });
  if (hasStatus(target, 'pathmark')) parts.push({ label: 'path', value: 0 });
  if (hasStatus(attacker, 'rally')) parts.push({ label: 'rally', value: 8 });
  if (hasStatus(attacker, 'flare')) parts.push({ label: 'flare', value: 15 });
  if (hasStatus(attacker, 'holdline')) parts.push({ label: 'line', value: 10 });
  if (hasStatus(attacker, 'wall')) parts.push({ label: 'spear', value: 10 });
  if (hasStatus(attacker, 'wallstance')) parts.push({ label: 'stance', value: 12 });
  if (hasStatus(attacker, 'overwatch')) parts.push({ label: 'watch', value: 10 });
  if (hasStatus(attacker, 'windread')) parts.push({ label: 'wind', value: 10 });
  if (state.edict.effect === 'hit') parts.push({ label: 'edict', value: state.edict.value });
  if (attacker.side === 'squad') parts.push({ label: 'lens', value: state.relicValue('hit', 0) });
  if (attacker.side === 'foe') parts.push({ label: 'foe', value: state.edict.effect === 'foe_acc' ? state.edict.value : 0 });
  const sum = parts.reduce((n, p) => n + p.value, 0);
  const total = clamp(sum, 5, 98);
  // When the floor or ceiling moves the number, show the cap as its own part so
  // the printed parts always add up to the printed chance.
  if (total !== sum) parts.push({ label: total === 98 ? 'cap' : 'floor', value: total - sum });
  return { total, parts: parts.filter((p) => p.value !== 0 || p.label === 'base') };
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

/** Is the target flanked: two or more squad units beside it, or one and the attacker opposite. */
export function isFlanked(state, attacker, target) {
  const around = state.units.filter((u) => u.alive && u.side !== target.side && Math.max(Math.abs(u.x - target.x), Math.abs(u.y - target.y)) === 1);
  if (around.length >= 2) return true;
  if (around.length === 1 && around[0].id === attacker.id) {
    const oppX = target.x * 2 - attacker.x;
    const oppY = target.y * 2 - attacker.y;
    return state.units.some((u) => u.alive && u.side !== target.side && u.x === oppX && u.y === oppY);
  }
  return false;
}

/** The damage range of an order: min and max, each part named. */
export function damageRange(state, attacker, target, skill) {
  const parts = [];
  const lo = attacker.dmg[0] + (skill?.dmg?.[0] ?? 0);
  const hi = attacker.dmg[1] + (skill?.dmg?.[1] ?? 0);
  parts.push({ label: 'weapon', value: hi, lo });
  if (attacker.side === 'squad') parts.push({ label: 'whet', value: state.relicValue('damage', 0) });
  if (attacker.side === 'foe' && state.edict.effect === 'foe_damage') parts.push({ label: 'edict', value: state.edict.value });
  if (hasStatus(target, 'pathmark')) parts.push({ label: 'path', value: 3 });
  if (hasStatus(attacker, 'hexed')) parts.push({ label: 'hex', value: -4 });
  if (hasStatus(target, 'marked')) parts.push({ label: 'mark', value: 1 });
  if (hasStatus(target, 'bulwark')) parts.push({ label: 'guard', value: -4 });
  const bonus = parts.filter((p) => p.label !== 'weapon').reduce((n, p) => n + p.value, 0);
  return {
    min: Math.max(1, lo + bonus),
    max: Math.max(1, hi + bonus),
    parts,
  };
}

/** Can this attacker take this order at this target at all (range, sight). */
export function canTarget(state, attacker, target, skill) {
  if (!target || !target.alive || target.side === attacker.side) return false;
  const rng = skill ? skill.rng : attacker.rng;
  const d = Math.max(Math.abs(attacker.x - target.x), Math.abs(attacker.y - target.y));
  if (d > rng + (attacker.side === 'squad' ? state.relicValue('rng_bonus', 0) : 0)) return false;
  if (d === 0) return false;
  if (!hasLineOfSight(state.board, attacker.x, attacker.y, target.x, target.y)) return false;
  return true;
}

/** Will this order kill the target (its max damage reaches its HP). */
export function willKill(state, attacker, target, skill) {
  const range = damageRange(state, attacker, target, skill);
  return range.max >= target.hp;
}

/** The skill a unit will use for a plain attack (its first damaging one). */
export function basicSkill(unit) {
  for (const id of unit.skills) {
    const skill = getSkill(id);
    if (skill && skill.kind !== 'buff' && skill.kind !== 'heal' && skill.kind !== 'place') return skill;
  }
  return null;
}

/** The full order preview: hit parts, damage range, kill, expected damage. */
export function previewOrder(state, attacker, target, skill) {
  const hit = hitChance(state, attacker, target, skill);
  const dmg = damageRange(state, attacker, target, skill);
  const kill = dmg.max >= target.hp;
  const expected = ((hit.total / 100) * (dmg.min + dmg.max)) / 2;
  const critChance = attacker.side === 'squad' ? state.relicValue('crit', 0) : 0;
  return {
    hit: hit.total,
    hitParts: hit.parts,
    min: dmg.min,
    max: dmg.max,
    dmgParts: dmg.parts,
    kill,
    expected: Math.round(expected * 10) / 10,
    crit: critChance,
  };
}

/** Describe a hit's parts as one line, e.g. "65+15 height+12 flank". */
export function describeHit(preview) {
  const base = preview.hitParts.find((p) => p.label === 'base');
  const extra = preview.hitParts.filter((p) => p.label !== 'base' && p.value !== 0);
  let text = `${preview.hit}% = ${base?.value ?? 0}`;
  for (const p of extra) text += `${p.value >= 0 ? '+' : ''}${p.value} ${p.label}`;
  if (preview.crit > 0) text += ` · crit +${preview.crit}%`;
  return text;
}
