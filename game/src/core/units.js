// Making and reading units. A unit is one fighter on the board, squad or foe,
// with its stats, its position, its AP for this round and its statuses. The
// functions here are pure: they build unit objects and answer questions about
// them, and the battle state changes them.
import { getBoss } from '../data/bosses.js';
import { getClass } from '../data/classes.js';
import { getFoe } from '../data/foes.js';
import { getTerrain } from '../data/terraces.js';
import { heightAt, tileAt } from './grid.js';

let nextId = 1;

/** Reset the id counter (a new battle starts its units at 1 again). */
export function resetUnitIds() {
  nextId = 1;
}

function baseUnit(kind, side, template) {
  return {
    id: `${kind === 'boss' ? 'B' : side === 'squad' ? 'U' : 'F'}${nextId++}`,
    kind,
    side,
    template: template.id,
    name: template.name,
    x: 0,
    y: 0,
    hp: template.hp,
    maxHp: template.hp,
    ap: template.ap,
    maxAp: template.ap,
    move: template.move,
    rng: template.rng,
    dmg: template.dmg.slice(),
    acc: template.acc,
    tint: template.tint,
    shape: template.shape,
    cls: template.cls ?? null,
    ai: template.ai ?? null,
    statuses: {},
    alive: true,
    acted: false,
    moved: false,
    skills: template.skills ? template.skills.slice() : [],
    patternIndex: 0,
    telegraph: null,
  };
}

/** A squad unit of a class. */
export function makeSquadUnit(classId) {
  const cls = getClass(classId);
  const unit = baseUnit('squad', 'squad', cls);
  unit.cls = cls.id;
  unit.shape = cls.shape;
  return unit;
}

/** A foe of a foe template, scaled by a difficulty multiplier. */
export function makeFoeUnit(foeId, hpScale = 1, dmgScale = 1) {
  const foe = getFoe(foeId);
  const unit = baseUnit('foe', 'foe', foe);
  unit.maxHp = Math.round(foe.hp * hpScale);
  unit.hp = unit.maxHp;
  unit.dmg = [Math.round(foe.dmg[0] * dmgScale), Math.round(foe.dmg[1] * dmgScale)];
  return unit;
}

/** A boss unit, scaled like a foe. */
export function makeBossUnit(bossId, hpScale = 1, dmgScale = 1) {
  const boss = getBoss(bossId);
  const unit = baseUnit('boss', 'foe', boss);
  unit.maxHp = Math.round(boss.hp * hpScale);
  unit.hp = unit.maxHp;
  unit.dmg = [Math.round(boss.dmg[0] * dmgScale), Math.round(boss.dmg[1] * dmgScale)];
  unit.radius = boss.radius;
  unit.pattern = boss.pattern;
  unit.blurb = boss.blurb;
  return unit;
}

/** A copy of a unit (the snapshot the AI looks ahead with). */
export function cloneUnit(unit) {
  return {
    ...unit,
    dmg: unit.dmg.slice(),
    skills: unit.skills.slice(),
    statuses: { ...unit.statuses },
    pattern: unit.pattern ? unit.pattern.map((p) => ({ ...p })) : undefined,
    telegraph: unit.telegraph ? { ...unit.telegraph, tiles: unit.telegraph.tiles.map((t) => ({ ...t })) } : null,
  };
}

/** Is a unit alive and on the board. */
export function isAlive(unit) {
  return unit.alive && unit.hp > 0;
}

/** Has a status and, when given, rounds left. */
export function hasStatus(unit, name, rounds) {
  const st = unit.statuses[name];
  if (!st) return false;
  return rounds === undefined || st.rounds > 0;
}

/** Add or refresh a status with a number of rounds and an optional value. */
export function addStatus(unit, name, rounds, value = 1) {
  unit.statuses[name] = { rounds, value };
}

/** Tick every status down a round and drop the expired. */
export function tickStatuses(unit) {
  for (const name of Object.keys(unit.statuses)) {
    const st = unit.statuses[name];
    st.rounds -= 1;
    if (st.rounds <= 0) delete unit.statuses[name];
  }
}

/** Cover from the terrain a unit stands on. */
export function coverOf(board, unit) {
  const terrain = getTerrain(tileAt(board, unit.x, unit.y)?.terrainId ?? 'meadow');
  if (hasStatus(unit, 'broken')) return 0;
  return terrain.cover;
}

/** Height bonus: +3 hit per terrace above the target. */
export function heightBonus(board, attacker, target) {
  const diff = heightAt(board, attacker.x, attacker.y) - heightAt(board, target.x, target.y);
  return Math.max(0, diff) * 3;
}

/** The effective max HP of a unit, relics included. */
export function maxHpOf(unit, relicValue) {
  return unit.maxHp + (unit.side === 'squad' ? relicValue('hp', 0) : 0);
}
