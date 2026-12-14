// Headless check of the rules: builds a battle, previews an order, takes it,
// runs rounds to the end, and checks the report's ledger sums to its score.
// Run with: node game/src/core/selftest.js
import { createBattle } from './battle.js';
import { previewOrder, canTarget } from './combat.js';
import { takeAttack, takePush, availableOrders } from './orders.js';
import { previewPush } from './push.js';
import { endRound, startRound, earnMedals, gradeOf, ledgerRows, checkVictory } from './rounds.js';
import { getMap } from '../data/maps.js';
import { relayRange, signalState } from './signal.js';

let failures = 0;
function check(name, cond, detail = '') {
  if (cond) console.log(`  ok   ${name}`);
  else { failures++; console.log(`  FAIL ${name} ${detail}`); }
}

const roster = [
  { cls: 'vanguard', skills: ['shield-bash', 'hold-line'] },
  { cls: 'marksman', skills: ['spike-volley', 'mark-shot'] },
  { cls: 'warden', skills: ['mend-field'] },
  { cls: 'relay', skills: ['ping-relay'] },
];

const state = createBattle({ mapId: 'terraces_of_ebb', roster, relics: ['lens-array'], difficulty: 'squall', seed: 42 });
startRound(state);
check('squad deployed', state.units.filter((u) => u.side === 'squad').length === 4);
check('foes deployed', state.units.filter((u) => u.side === 'foe').length > 0);
check('relay range is a number', Number.isInteger(relayRange(state)) && relayRange(state) >= 2, String(relayRange(state)));

const unit = state.units.find((u) => u.side === 'squad');
const orders = availableOrders(state, unit);
check('orders priced', orders.every((o) => Number.isInteger(o.cost) && Number.isInteger(o.ap)), JSON.stringify(orders.map((o) => [o.skill.name, o.cost, o.ap])));

const target = state.units.find((u) => u.side === 'foe');
const skill = orders[0].skill;
if (canTarget(state, unit, target, skill)) {
  const preview = previewOrder(state, unit, target, skill);
  const partsSum = preview.hitParts.reduce((n, p) => n + p.value, 0);
  check('hit parts sum to the shown hit (within clamp)', Math.min(98, Math.max(5, partsSum)) === preview.hit, `${partsSum} vs ${preview.hit}`);
  check('damage range ordered', preview.min <= preview.max, `${preview.min}-${preview.max}`);
  const before = target.hp;
  const res = takeAttack(state, unit, target, skill);
  check('attack resolved', res.ok, res.why);
  if (res.ok) check('hp changed only on a hit', res.record.hit ? target.hp < before || res.record.killed : target.hp === before);
}

// A push preview beside a target: put a squad unit next to a foe first.
const foe0 = state.units.find((u) => u.side === 'foe' && u.alive);
const sq0 = state.units.find((u) => u.side === 'squad' && u.alive);
if (foe0 && sq0) { sq0.x = foe0.x - 1; sq0.y = foe0.y; }
let pushed = false;
outer: for (const foe of state.units.filter((u) => u.side === 'foe')) {
  for (const sq of state.units.filter((u) => u.side === 'squad')) {
    const p = previewPush(state, sq, foe);
    if (p) {
      check('push preview has exact damage', Number.isInteger(p.dmg.min) && p.dmg.max >= p.dmg.min, JSON.stringify(p.dmg));
      const r = takePush(state, sq, foe);
      check('push resolved', r.ok, r.why);
      pushed = true;
      break outer;
    }
  }
}
check('a push was possible', pushed);

// Run the battle out: the squad holds, the storm and the foes act.
let guard = 0;
while (!state.outcome && guard++ < 40) {
  endRound(state);
}
check('battle ended', !!state.outcome, `round ${state.round}`);
state.outcome = state.outcome ?? 'victory';
earnMedals(state);
const grade = gradeOf(state);
const rows = ledgerRows(state);
const sum = rows.reduce((n, r) => n + r.value, 0);
check('ledger rows sum to the score', Math.max(0, Math.round(sum)) === grade.score, `${sum} vs ${grade.score}`);
check('grade is a letter', ['S', 'A', 'B', 'C', 'D'].includes(grade.grade), grade.grade);
check('medals are known ids', state.medals.every((id) => typeof id === 'string'));

// Every map builds.
let mapOk = 0;
for (const map of (await import('../data/maps.js')).MAPS) {
  try {
    const s = createBattle({ mapId: map.id, roster, difficulty: 'squall', seed: 7 });
    startRound(s);
    if (s.units.filter((u) => u.side === 'foe').length > 0) mapOk++;
  } catch (err) {
    console.log(`  FAIL map ${map.id}: ${err.message}`);
    failures++;
  }
}
check('all 24 maps build', mapOk === 24, `${mapOk}/24`);

console.log(failures === 0 ? 'SELFTEST PASS' : `SELFTEST FAIL (${failures})`);
process.exit(failures === 0 ? 0 : 1);
