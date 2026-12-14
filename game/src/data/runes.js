// The 28 runes: one-use battle items drafted at the camp, each with a kind
// the battle rules resolve and a price in renown.

export const RUNES = [
  { id: 'spark_rune', name: 'Spark Rune', price: 20, kind: 'damage', value: 6, rng: 3, blurb: 'Deal 6 static damage to a foe in range.' },
  { id: 'surge_rune', name: 'Surge Rune', price: 24, kind: 'signal', value: 5, rng: 0, blurb: 'Gain 5 Signal at once.' },
  { id: 'ward_rune', name: 'Ward Rune', price: 22, kind: 'shield', value: 8, rng: 2, blurb: 'An ally takes 8 less damage next hit.' },
  { id: 'mend_rune', name: 'Mend Rune', price: 26, kind: 'heal', value: 12, rng: 2, blurb: 'Restore 12 HP to an ally.' },
  { id: 'haste_rune', name: 'Haste Rune', price: 20, kind: 'ap', value: 40, rng: 2, blurb: 'An ally gains 40 AP.' },
  { id: 'gale_rune', name: 'Gale Rune', price: 24, kind: 'push', value: 1, rng: 2, blurb: 'Push a foe one tile away.' },
  { id: 'mirror_rune', name: 'Mirror Rune', price: 28, kind: 'copy', value: 1, rng: 1, blurb: 'Repeat the last order for free.' },
  { id: 'frost_rune', name: 'Frost Rune', price: 22, kind: 'root', value: 1, rng: 2, blurb: 'A foe cannot move for a round.' },
  { id: 'ember_rune', name: 'Ember Rune', price: 25, kind: 'burn', value: 4, rng: 2, blurb: 'A foe burns for 4 a round, two rounds.' },
  { id: 'echo_rune', name: 'Echo Rune', price: 30, kind: 'echo', value: 1, rng: 0, blurb: 'The next order costs no Signal.' },
  { id: 'anchor_rune', name: 'Anchor Rune', price: 26, kind: 'beacon', value: 1, rng: 2, blurb: 'A short relay beacon for two rounds.' },
  { id: 'veil_rune', name: 'Veil Rune', price: 24, kind: 'stealth', value: 1, rng: 1, blurb: 'A foe ignores this ally next round.' },
  { id: 'chain_rune', name: 'Chain Rune', price: 28, kind: 'chain', value: 2, rng: 2, blurb: 'Two chain-pushes cost 2 less.' },
  { id: 'tide_rune', name: 'Tide Rune', price: 24, kind: 'flood', value: 2, rng: 3, blurb: 'Floods a tile for two rounds.' },
  { id: 'stone_rune', name: 'Stone Rune', price: 20, kind: 'terrain', value: 2, rng: 2, blurb: 'Raises a tile one terrace.' },
  { id: 'wind_rune', name: 'Wind Rune', price: 18, kind: 'storm', value: 1, rng: 0, blurb: 'The storm holds still this round.' },
  { id: 'iron_rune', name: 'Iron Rune', price: 22, kind: 'brace', value: 1, rng: 1, blurb: 'An ally halves the next hit.' },
  { id: 'venom_rune', name: 'Venom Rune', price: 26, kind: 'poison', value: 3, rng: 2, blurb: 'A foe takes 3 a round, three rounds.' },
  { id: 'lumen_rune', name: 'Lumen Rune', price: 20, kind: 'reveal', value: 1, rng: 0, blurb: 'Reveal the next two storm rows.' },
  { id: 'thunder_rune', name: 'Thunder Rune', price: 34, kind: 'blast', value: 8, rng: 3, blurb: '8 damage to every foe beside a tile.' },
  { id: 'siphon_rune', name: 'Siphon Rune', price: 28, kind: 'drain', value: 5, rng: 2, blurb: 'Deal 5 and heal 5.' },
  { id: 'blink_rune', name: 'Blink Rune', price: 26, kind: 'blink', value: 1, rng: 0, blurb: 'Teleport an ally three tiles.' },
  { id: 'shard_rune', name: 'Shard Rune', price: 22, kind: 'damage', value: 4, rng: 4, blurb: '4 damage at long range.' },
  { id: 'oath_rune', name: 'Oath Rune', price: 32, kind: 'buff', value: 8, rng: 2, blurb: 'An ally gains +8 hit for a round.' },
  { id: 'grave_rune', name: 'Grave Rune', price: 30, kind: 'revive', value: 6, rng: 1, blurb: 'A fallen ally returns with 6 HP.' },
  { id: 'spite_rune', name: 'Spite Rune', price: 24, kind: 'counter', value: 1, rng: 1, blurb: 'An ally counters the next hit.' },
  { id: 'map_rune', name: 'Map Rune', price: 18, kind: 'scout', value: 1, rng: 0, blurb: 'Shows every foe on the map this round.' },
  { id: 'dawn_rune', name: 'Dawn Rune', price: 36, kind: 'revive_all', value: 3, rng: 0, blurb: 'Every fallen ally returns with 3 HP.' },
];

/** Rune by id (undefined for an unknown one). */
export function getRune(id) {
  return RUNES.find((r) => r.id === id);
}
