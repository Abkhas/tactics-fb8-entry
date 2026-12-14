// The 20 medals a map can earn, each with the condition the victory report
// checks and a renown value. A map's rank (S, A, B, C) is decided by how many
// it earned and how fast it ended.

export const MEDALS = [
  { id: 'first_blood', name: 'First Signal', cond: 'kill', value: 1, blurb: 'Land the first kill.' },
  { id: 'no_losses', name: 'Whole Squad', cond: 'no_losses', blurb: 'Win with no unit lost.' },
  { id: 'flawless', name: 'Untouched', cond: 'no_damage', blurb: 'Win without taking a hit.' },
  { id: 'swift', name: 'Swift Command', cond: 'rounds_le', value: 6, blurb: 'Win in 6 rounds or fewer.' },
  { id: 'lightning', name: 'Lightning Command', cond: 'rounds_le', value: 4, blurb: 'Win in 4 rounds or fewer.' },
  { id: 'relay_keep', name: 'Relay Keeper', cond: 'relay_used', blurb: 'Keep a relay standing at the end.' },
  { id: 'flood_push', name: 'Into the Flood', cond: 'flood_kills', value: 2, blurb: 'Push 2 foes into the flood.' },
  { id: 'chain_master', name: 'Chain Master', cond: 'chain_5', blurb: 'Land a chain of 5 or more.' },
  { id: 'height_work', name: 'High Ground', cond: 'height_kills', value: 3, blurb: '3 kills from higher ground.' },
  { id: 'marksman', name: 'Long Shot', cond: 'range_kills', value: 3, blurb: '3 kills at 3 tiles or more.' },
  { id: 'thrifty', name: 'Thrifty', cond: 'signal_left', value: 6, blurb: 'End with 6 or more Signal.' },
  { id: 'burner', name: 'Burner', cond: 'signal_spent', value: 20, blurb: 'Spend 20 Signal in one map.' },
  { id: 'boss_slayer', name: 'Warden Slayer', cond: 'boss_kill', blurb: 'Kill the map boss.' },
  { id: 'pacifist', name: 'Storm Rider', cond: 'storm_survive', value: 3, blurb: 'Survive 3 rounds in storm tiles.' },
  { id: 'rune_use', name: 'Rune Work', cond: 'runes_used', value: 2, blurb: 'Use 2 runes.' },
  { id: 'overkill', name: 'Overkill', cond: 'overkill', value: 6, blurb: 'Deal 6 more damage than a foe had HP.' },
  { id: 'crit', name: 'Lucky Strike', cond: 'crits', value: 2, blurb: 'Land 2 crits.' },
  { id: 'counter', name: 'Counterplay', cond: 'counters', value: 2, blurb: 'Counter 2 attacks.' },
  { id: 'rescue', name: 'Rescue', cond: 'heal_full', blurb: 'Heal an ally to full from below half.' },
  { id: 'no_rune', name: 'Bare Hands', cond: 'no_runes', blurb: 'Win without using a rune.' },
];

/** Medal by id (undefined for an unknown one). */
export function getMedal(id) {
  return MEDALS.find((m) => m.id === id);
}
