// The foe brain. Each foe scores every legal action with the same numbers the
// preview shows a player, takes the best one, and falls back to closing the
// distance. Bosses follow their telegraph pattern: a slam is announced a round
// early on exact tiles, then lands there whatever moved.
import { canTarget, hitChance, damageRange, basicSkill } from './combat.js';
import { logLine } from './battle.js';
import { reachable, pathTo } from './pathfind.js';
import { addStatus } from './units.js';
import { tilesInRange, tileAt, heightAt } from './grid.js';
import { getSkill } from '../data/skills.js';

/** How good is attacking this target with this skill right now. */
export function scoreAttack(state, attacker, target, skill) {
  const hit = hitChance(state, attacker, target, skill).total;
  const dmg = damageRange(state, attacker, target, skill);
  const avg = (dmg.min + dmg.max) / 2;
  let score = (hit / 100) * avg * 10;
  if (avg >= target.hp) score += 120;              // a kill is worth far more
  else if (avg >= target.hp * 0.6) score += 30;    // finishing range
  if (target.cls === 'relay') score += 40;         // cut the relay
  if (target.hp / target.maxHp < 0.4) score += 12; // finish the wounded
  if (target.statuses.pathmark) score += 8;
  return score;
}

/** The best attack a foe can make from where it stands (target + skill + score). */
export function bestAttack(state, attacker) {
  let best = null;
  for (const target of state.units) {
    if (!target.alive || target.side === attacker.side) continue;
    for (const id of attacker.skills) {
      const skill = getSkill(id);
      if (!skill || skill.kind === 'heal' || skill.kind === 'buff') continue;
      if (!canTarget(state, attacker, target, skill)) continue;
      const score = scoreAttack(state, attacker, target, skill);
      if (!best || score > best.score) best = { target, skill, score };
    }
  }
  if (!best) {
    const plain = basicSkill(attacker);
    for (const target of state.units) {
      if (!target.alive || target.side === attacker.side) continue;
      if (!canTarget(state, attacker, target, plain)) continue;
      const score = scoreAttack(state, attacker, target, plain);
      if (!best || score > best.score) best = { target, skill: plain, score };
    }
  }
  return best;
}

/** A step toward the nearest squad unit, using the movement search. */
export function approach(state, unit, move) {
  const blockers = state.units.filter((u) => u.alive && u.id !== unit.id);
  const reached = reachable(state.board, unit, move, blockers);
  const squad = state.units.filter((u) => u.alive && u.side === 'squad');
  if (squad.length === 0) return null;
  let best = null;
  for (const node of reached.values()) {
    let nearest = Infinity;
    for (const s of squad) nearest = Math.min(nearest, Math.max(Math.abs(node.x - s.x), Math.abs(node.y - s.y)));
    const score = -nearest * 10 - node.cost * 0.1 + heightAt(state.board, node.x, node.y) * 2;
    if (!best || score > best.score) best = { ...node, score };
  }
  return best;
}

/** Take one foe's turn: telegraph a boss slam, attack, or approach. */
export function takeFoeTurn(state, foe) {
  foe.ap = foe.maxAp;
  const boss = foe.kind === 'boss';
  if (boss && foe.telegraph) {
    // A telegraph from last round lands now, on the tiles it named.
    resolveTelegraph(state, foe);
    foe.telegraph = null;
    return { kind: 'slam' };
  }

  const attack = bestAttack(state, foe);
  if (attack) {
    const hit = hitChance(state, foe, attack.target, attack.skill);
    const dmg = damageRange(state, foe, attack.target, attack.skill);
    const key = `foe:${state.round}:${foe.id}:${attack.target.id}`;
    const roll = Math.floor(state.seedRoll(key) * 100) + 1;
    if (roll <= hit.total) {
      const damage = state.seedInt(`${key}:d`, dmg.min, dmg.max);
      attack.target.hp -= damage;
      state.stats.damageTaken += damage;
      logLine(state, `${foe.name} hits ${attack.target.name} for ${damage} (${hit.total}%)`, 'bad');
      if (attack.target.hp <= 0) {
        attack.target.hp = 0;
        attack.target.alive = false;
        state.stats.losses += 1;
        logLine(state, `${attack.target.name} falls`, 'kill');
      }
    } else {
      logLine(state, `${foe.name} misses ${attack.target.name} (${hit.total}%)`, 'miss');
    }
    return { kind: 'attack' };
  }

  // No shot: close in, or telegraph a boss slam when a squad unit is near.
  const squadNear = state.units.some((u) => u.alive && u.side === 'squad' && Math.max(Math.abs(u.x - foe.x), Math.abs(u.y - foe.y)) <= 3);
  if (boss && squadNear && !foe.telegraph) {
    telegraphSlam(state, foe);
    return { kind: 'telegraph' };
  }

  const step = approach(state, foe, foe.move);
  if (step) {
    foe.x = step.x;
    foe.y = step.y;
  }
  const after = bestAttack(state, foe);
  if (after) {
    const hit = hitChance(state, foe, after.target, after.skill);
    const dmg = damageRange(state, foe, after.target, after.skill);
    const key = `foe:${state.round}:${foe.id}:${after.target.id}:b`;
    const roll = Math.floor(state.seedRoll(key) * 100) + 1;
    if (roll <= hit.total) {
      const damage = state.seedInt(`${key}:d`, dmg.min, dmg.max);
      after.target.hp -= damage;
      state.stats.damageTaken += damage;
      logLine(state, `${foe.name} strikes ${after.target.name} for ${damage}`, 'bad');
      if (after.target.hp <= 0) {
        after.target.hp = 0;
        after.target.alive = false;
        state.stats.losses += 1;
      }
    }
    return { kind: 'attack' };
  }
  return { kind: 'move', to: step ? { x: step.x, y: step.y } : null };
}

/** The exact damage a telegraph will deal: one number, announced then landed. */
export function telegraphDamage(pattern, boss) {
  if (Array.isArray(pattern.dmg)) return Math.round((pattern.dmg[0] + pattern.dmg[1]) / 2);
  if (typeof pattern.dmg === 'number') return pattern.dmg;
  return Math.round(boss.dmg[1] * 1.2);
}

/** Announce a boss slam: the exact tiles it will hit next round. */
export function telegraphSlam(state, boss) {
  const pattern = boss.pattern?.[boss.patternIndex % (boss.pattern?.length ?? 1)] ?? { shape: 'cross', radius: 2, dmg: boss.dmg[1] };
  boss.patternIndex += 1;
  const tiles = slamTiles(state, boss, pattern);
  boss.telegraph = { tiles, dmg: telegraphDamage(pattern, boss), shape: pattern.shape ?? pattern.kind, label: pattern.name ?? pattern.label ?? 'Static Slam' };
  logLine(state, `${boss.name} telegraphs ${boss.telegraph.label} on ${tiles.length} tiles`, 'storm');
}

/** The tiles a slam covers from the boss's position. */
export function slamTiles(state, boss, pattern) {
  const r = pattern.radius ?? 2;
  const all = tilesInRange(state.board, boss.x, boss.y, r);
  if (pattern.shape === 'line') return all.filter((t) => t.y === boss.y);
  if (pattern.shape === 'ring') return all.filter((t) => Math.max(Math.abs(t.x - boss.x), Math.abs(t.y - boss.y)) === r);
  if (pattern.shape === 'cone') return all.filter((t) => t.x >= boss.x || t.y === boss.y);
  return all;
}

/** Land a telegraph: every unit on a named tile takes the announced damage. */
export function resolveTelegraph(state, boss) {
  const teleg = boss.telegraph;
  if (!teleg) return [];
  const hits = [];
  for (const t of teleg.tiles) {
    const unit = state.units.find((u) => u.alive && u.x === t.x && u.y === t.y);
    if (!unit) continue;
    unit.hp -= teleg.dmg;
    state.stats.damageTaken += unit.side === 'squad' ? teleg.dmg : 0;
    hits.push({ unit, damage: teleg.dmg });
    if (unit.hp <= 0) {
      unit.hp = 0;
      unit.alive = false;
      if (unit.side === 'squad') state.stats.losses += 1;
    }
  }
  logLine(state, `${boss.name} slams for ${teleg.dmg} on ${hits.length} unit(s)`, 'bad');
  return hits;
}

/** The boss's next telegraph without committing it (for the HUD panel). */
export function peekTelegraph(state, boss) {
  if (!boss) return null;
  if (boss.telegraph) return boss.telegraph;
  const pattern = boss.pattern?.[boss.patternIndex % (boss.pattern?.length ?? 1)];
  if (!pattern) return null;
  return { tiles: slamTiles(state, boss, pattern), dmg: telegraphDamage(pattern, boss), shape: pattern.shape ?? pattern.kind, label: pattern.name ?? pattern.label ?? 'Static Slam', preview: true };
}
