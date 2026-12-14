// The 56 skills, four per class. Each order has a kind the battle rules
// understand, an AP price and the numbers it uses.
//   kind: 'slash'  a melee or ranged hit on one foe
//         'shove'  a hit that also pushes the foe away
//         'pull'   a hit that drags the foe toward the caster
//         'mark'   a debuff on one foe
//         'heal'   restores HP to one ally
//         'place'  puts a charge or beacon on a tile
//         'buff'   a timed bonus on the caster or an ally
//         'blast'  area damage around one tile
//         'root'   stops a foe's movement for a round
// dmg is added to the unit's own damage range, acc to its hit chance.

export const SKILLS = [
  // vanguard
  { id: 'cleave', cls: 'vanguard', name: 'Cleave', kind: 'slash', ap: 48, dmg: [2, 4], acc: 4, rng: 1, blurb: 'Wide swing. Splashes the tile beside the target.' },
  { id: 'guard_break', cls: 'vanguard', name: 'Guard Break', kind: 'mark', ap: 40, dmg: [0, 0], acc: 10, rng: 1, mark: 'broken', blurb: 'Target loses its terrain bonus for a round.' },
  { id: 'rally_cry', cls: 'vanguard', name: 'Rally Cry', kind: 'buff', ap: 36, dmg: [0, 0], acc: 0, rng: 2, buff: 'rally', blurb: 'Allies near the target gain +8 hit for a round.' },
  { id: 'quake_step', cls: 'vanguard', name: 'Quake Step', kind: 'blast', ap: 60, dmg: [4, 6], acc: 6, rng: 1, blurb: 'Ground slam. Hits every foe next to the tile.' },
  // lancer
  { id: 'pierce', cls: 'lancer', name: 'Pierce', kind: 'slash', ap: 40, dmg: [2, 3], acc: 6, rng: 2, blurb: 'Two-tile thrust that ignores cover.' },
  { id: 'lance_dash', cls: 'lancer', name: 'Lance Dash', kind: 'shove', ap: 56, dmg: [1, 3], acc: 4, rng: 2, blurb: 'Hits and pushes the foe one tile back.' },
  { id: 'impale', cls: 'lancer', name: 'Impale', kind: 'slash', ap: 64, dmg: [5, 7], acc: -4, rng: 2, blurb: 'Heavy thrust, less accurate.' },
  { id: 'spear_wall', cls: 'lancer', name: 'Spear Wall', kind: 'buff', ap: 32, dmg: [0, 0], acc: 0, rng: 0, buff: 'wall', blurb: 'Gain +10 hit on foes that move into range.' },
  // relay
  { id: 'extend', cls: 'relay', name: 'Extend', kind: 'buff', ap: 40, dmg: [0, 0], acc: 0, rng: 3, buff: 'extend', blurb: 'Relay range +1 around the caster for a round.' },
  { id: 'ping', cls: 'relay', name: 'Ping', kind: 'mark', ap: 28, dmg: [0, 0], acc: 0, rng: 5, mark: 'pinged', blurb: 'Marks a foe through the storm: no cover.' },
  { id: 'rebroadcast', cls: 'relay', name: 'Rebroadcast', kind: 'buff', ap: 52, dmg: [0, 0], acc: 0, rng: 4, buff: 'rebroadcast', blurb: 'One ally acts at full AP outside the relay.' },
  { id: 'jamm', cls: 'relay', name: 'Jamm', kind: 'mark', ap: 48, dmg: [0, 0], acc: 8, rng: 4, mark: 'jammed', blurb: 'Foe loses 30 AP next round.' },
  // marksman
  { id: 'aimed', cls: 'marksman', name: 'Aimed Shot', kind: 'slash', ap: 48, dmg: [3, 5], acc: 8, rng: 4, blurb: 'Careful shot with a bonus to hit.' },
  { id: 'overwatch', cls: 'marksman', name: 'Overwatch', kind: 'buff', ap: 36, dmg: [0, 0], acc: 0, rng: 0, buff: 'overwatch', blurb: 'Shoot the first foe that moves in range.' },
  { id: 'wind_read', cls: 'marksman', name: 'Wind Read', kind: 'buff', ap: 30, dmg: [0, 0], acc: 0, rng: 0, buff: 'windread', blurb: 'Ignore height and storm penalties for a round.' },
  { id: 'snipe', cls: 'marksman', name: 'Snipe', kind: 'slash', ap: 72, dmg: [7, 9], acc: 2, rng: 6, blurb: 'Longest reach in the squad. Costs most AP.' },
  // wader
  { id: 'shallows', cls: 'wader', name: 'Shallows', kind: 'buff', ap: 26, dmg: [0, 0], acc: 0, rng: 0, buff: 'shallows', blurb: 'Move through flood at no extra cost.' },
  { id: 'drag', cls: 'wader', name: 'Drag', kind: 'pull', ap: 44, dmg: [1, 2], acc: 6, rng: 3, blurb: 'Hauls a foe one tile closer.' },
  { id: 'undertow', cls: 'wader', name: 'Undertow', kind: 'shove', ap: 50, dmg: [2, 3], acc: 4, rng: 1, blurb: 'Shoves a foe toward the storm row.' },
  { id: 'flood_step', cls: 'wader', name: 'Flood Step', kind: 'slash', ap: 46, dmg: [3, 4], acc: 6, rng: 2, blurb: 'Bonus damage on a flooded foe.' },
  // charger
  { id: 'surge', cls: 'charger', name: 'Surge', kind: 'slash', ap: 40, dmg: [2, 3], acc: 6, rng: 1, blurb: 'A kill refunds 60 AP.' },
  { id: 'sprint', cls: 'charger', name: 'Sprint', kind: 'buff', ap: 30, dmg: [0, 0], acc: 0, rng: 0, buff: 'sprint', blurb: '+2 move for a round.' },
  { id: 'trample', cls: 'charger', name: 'Trample', kind: 'shove', ap: 54, dmg: [2, 3], acc: 2, rng: 1, blurb: 'Charge through: hit and push two tiles.' },
  { id: 'second_wind', cls: 'charger', name: 'Second Wind', kind: 'heal', ap: 42, dmg: [0, 0], acc: 0, rng: 0, heal: 8, blurb: 'A kill this round restores 8 HP.' },
  // warden
  { id: 'bulwark', cls: 'warden', name: 'Bulwark', kind: 'buff', ap: 34, dmg: [0, 0], acc: 0, rng: 0, buff: 'bulwark', blurb: 'Take 4 less damage this round.' },
  { id: 'shield_bash', cls: 'warden', name: 'Shield Bash', kind: 'shove', ap: 46, dmg: [1, 2], acc: 8, rng: 1, blurb: 'Shove with a high hit chance.' },
  { id: 'hold_line', cls: 'warden', name: 'Hold Line', kind: 'buff', ap: 40, dmg: [0, 0], acc: 0, rng: 2, buff: 'holdline', blurb: 'Adjacent allies gain +10 hit.' },
  { id: 'counter', cls: 'warden', name: 'Counter', kind: 'buff', ap: 48, dmg: [0, 0], acc: 0, rng: 0, buff: 'counter', blurb: 'Strike back once when hit.' },
  // sapper
  { id: 'charge', cls: 'sapper', name: 'Static Charge', kind: 'place', ap: 40, dmg: [6, 8], acc: 0, rng: 3, blurb: 'A charge on a tile: 6-8 to whoever ends there.' },
  { id: 'detonate', cls: 'sapper', name: 'Detonate', kind: 'blast', ap: 56, dmg: [7, 9], acc: 0, rng: 3, blurb: 'Blows every charge within range.' },
  { id: 'fuse', cls: 'sapper', name: 'Fuse', kind: 'buff', ap: 28, dmg: [0, 0], acc: 0, rng: 0, buff: 'fuse', blurb: 'Next charge costs 20 AP less.' },
  { id: 'tripwire', cls: 'sapper', name: 'Tripwire', kind: 'root', ap: 44, dmg: [0, 0], acc: 10, rng: 2, blurb: 'A foe cannot move for a round.' },
  // wayfinder
  { id: 'scout', cls: 'wayfinder', name: 'Scout', kind: 'buff', ap: 30, dmg: [0, 0], acc: 0, rng: 0, buff: 'scout', blurb: 'Reveals the next storm row for a round.' },
  { id: 'shortcut', cls: 'wayfinder', name: 'Shortcut', kind: 'buff', ap: 36, dmg: [0, 0], acc: 0, rng: 3, buff: 'shortcut', blurb: 'One ally gains +2 move.' },
  { id: 'signal_flare', cls: 'wayfinder', name: 'Signal Flare', kind: 'buff', ap: 48, dmg: [0, 0], acc: 0, rng: 4, buff: 'flare', blurb: 'All allies gain +15 hit for a round.' },
  { id: 'path_mark', cls: 'wayfinder', name: 'Path Mark', kind: 'mark', ap: 32, dmg: [0, 0], acc: 0, rng: 3, mark: 'pathmark', blurb: 'Foe takes +3 damage from every hit.' },
  // bulwark
  { id: 'wall', cls: 'bulwark', name: 'Wall', kind: 'buff', ap: 24, dmg: [0, 0], acc: 0, rng: 0, buff: 'wallstance', blurb: 'Cannot move this round: +12 hit instead.' },
  { id: 'brace', cls: 'bulwark', name: 'Brace', kind: 'buff', ap: 20, dmg: [0, 0], acc: 0, rng: 0, buff: 'brace', blurb: 'Halve the next hit taken.' },
  { id: 'slam', cls: 'bulwark', name: 'Slam', kind: 'shove', ap: 48, dmg: [2, 4], acc: 2, rng: 1, blurb: 'Slow, heavy shove.' },
  { id: 'relay_stand', cls: 'bulwark', name: 'Relay Stand', kind: 'buff', ap: 40, dmg: [0, 0], acc: 0, rng: 0, buff: 'relaystand', blurb: 'Act as a relay this round.' },
  // stormcaller
  { id: 'static', cls: 'stormcaller', name: 'Static', kind: 'slash', ap: 44, dmg: [2, 3], acc: 4, rng: 3, blurb: 'Chains for 2 to a wet tile beside the target.' },
  { id: 'arc', cls: 'stormcaller', name: 'Arc', kind: 'blast', ap: 60, dmg: [4, 6], acc: 2, rng: 3, blurb: 'Splashes every foe around the target.' },
  { id: 'ground', cls: 'stormcaller', name: 'Ground', kind: 'root', ap: 46, dmg: [2, 3], acc: 6, rng: 3, blurb: 'Roots a foe in place for a round.' },
  { id: 'eye_draw', cls: 'stormcaller', name: 'Eye Draw', kind: 'buff', ap: 38, dmg: [0, 0], acc: 0, rng: 0, buff: 'eyedraw', blurb: 'The storm row holds still this round.' },
  // shademark
  { id: 'mark', cls: 'shademark', name: 'Mark', kind: 'mark', ap: 30, dmg: [0, 0], acc: 0, rng: 2, mark: 'marked', blurb: 'Allies hit the foe 15% more.' },
  { id: 'shade_step', cls: 'shademark', name: 'Shade Step', kind: 'buff', ap: 34, dmg: [0, 0], acc: 0, rng: 0, buff: 'shadestep', blurb: 'Teleport two tiles through the gloom.' },
  { id: 'hex', cls: 'shademark', name: 'Hex', kind: 'mark', ap: 42, dmg: [0, 0], acc: 4, rng: 2, mark: 'hexed', blurb: 'Foe deals 4 less damage next round.' },
  { id: 'eclipse', cls: 'shademark', name: 'Eclipse', kind: 'blast', ap: 64, dmg: [3, 5], acc: 0, rng: 3, blurb: 'Dark burst, marks every foe it hits.' },
  // tidekeeper
  { id: 'undertow2', cls: 'tidekeeper', name: 'Undertow', kind: 'pull', ap: 42, dmg: [1, 2], acc: 6, rng: 2, blurb: 'Pulls a foe one tile closer.' },
  { id: 'tide_wall', cls: 'tidekeeper', name: 'Tide Wall', kind: 'buff', ap: 38, dmg: [0, 0], acc: 0, rng: 2, buff: 'tidewall', blurb: 'An ally in flood takes 3 less damage.' },
  { id: 'flood_gate', cls: 'tidekeeper', name: 'Flood Gate', kind: 'place', ap: 52, dmg: [0, 0], acc: 0, rng: 3, blurb: 'Floods a tile early for two rounds.' },
  { id: 'draw_down', cls: 'tidekeeper', name: 'Draw Down', kind: 'blast', ap: 58, dmg: [3, 4], acc: 4, rng: 2, blurb: 'Hits and pulls every foe beside the tile.' },
  // anchorite
  { id: 'beacon', cls: 'anchorite', name: 'Beacon', kind: 'place', ap: 44, dmg: [0, 0], acc: 0, rng: 2, blurb: 'A fixed relay beacon, range 3, for the map.' },
  { id: 'mend', cls: 'anchorite', name: 'Mend', kind: 'heal', ap: 40, dmg: [0, 0], acc: 0, rng: 3, heal: 10, blurb: 'Restores 10 HP to one ally.' },
  { id: 'sanctify', cls: 'anchorite', name: 'Sanctify', kind: 'buff', ap: 46, dmg: [0, 0], acc: 0, rng: 2, buff: 'sanctify', blurb: 'An ally ignores the storm penalty.' },
  { id: 'lantern', cls: 'anchorite', name: 'Lantern', kind: 'buff', ap: 34, dmg: [0, 0], acc: 0, rng: 0, buff: 'lantern', blurb: 'Relay range +2 this round.' },
];

/** Skill by id (undefined for an unknown one). */
export function getSkill(id) {
  return SKILLS.find((s) => s.id === id);
}

/** The four skills of a class, in table order. */
export function skillsOf(cls) {
  return SKILLS.filter((s) => s.cls === cls);
}
