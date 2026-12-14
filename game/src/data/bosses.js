// The 10 bosses, one per act arc. A boss is a big foe with a telegraph: each
// round it shows what it will do next round (a slam, a surge, a flood pull),
// and that attack lands on the telegraphed tiles when the round turns.
//   pattern: the moves it cycles through, each a kind the battle rules resolve
//   radius: how many tiles around its target the move hits
//   dmg: base damage of the telegraphed move

export const BOSSES = [
  {
    id: 'static_warden', name: 'The Static Warden', act: 1, hp: 80, ap: 132, move: 3, rng: 2, dmg: [10, 13], acc: 70,
    tint: '#7f8bff', shape: 'warden', radius: 1,
    pattern: [
      { kind: 'slam', name: 'Static Slam', dmg: [10, 13], radius: 1, blurb: 'Hits the marked tile and the four beside it.' },
      { kind: 'surge', name: 'Arc Surge', dmg: [8, 11], radius: 2, blurb: 'A ring of static around the marked tile.' },
      { kind: 'pull', name: 'Signal Pull', dmg: [6, 8], radius: 1, blurb: 'Drags units one tile toward the boss, then hits them.' },
    ],
    blurb: 'The storm has a keeper. It marks where it will strike a round before it does.',
  },
  {
    id: 'flood_choir', name: 'The Flood Choir', act: 1, hp: 90, ap: 126, move: 3, rng: 3, dmg: [9, 12], acc: 68,
    tint: '#3fd0b0', shape: 'lamp', radius: 1,
    pattern: [
      { kind: 'flood_burst', name: 'Tide Burst', dmg: [8, 10], radius: 2, blurb: 'Floods the marked tiles and hits whoever stands there.' },
      { kind: 'slam', name: 'Undertow', dmg: [10, 12], radius: 1, blurb: 'A heavy pull into the flood.' },
    ],
    blurb: 'Three voices under the water, one tide.',
  },
  {
    id: 'ash_prior', name: 'The Ash Prior', act: 2, hp: 100, ap: 138, move: 4, rng: 2, dmg: [11, 14], acc: 70,
    tint: '#f0785c', shape: 'husk', radius: 1,
    pattern: [
      { kind: 'slam', name: 'Cinder Slam', dmg: [12, 15], radius: 1, blurb: 'Burns the marked cross.' },
      { kind: 'summon', name: 'Ash Call', dmg: [0, 0], radius: 0, blurb: 'Calls an Ash Husk beside it.' },
      { kind: 'surge', name: 'Ember Ring', dmg: [9, 12], radius: 2, blurb: 'A burning ring at range.' },
    ],
    blurb: 'It kept the first fire. It wants it back.',
  },
  {
    id: 'brine_king', name: 'The Brine King', act: 2, hp: 110, ap: 120, move: 3, rng: 1, dmg: [12, 15], acc: 66,
    tint: '#4f8fbf', shape: 'targe', radius: 1,
    pattern: [
      { kind: 'slam', name: 'Tide Maul', dmg: [13, 16], radius: 2, blurb: 'A wide slam that leaves flood.' },
      { kind: 'pull', name: 'Draw Down', dmg: [7, 9], radius: 2, blurb: 'Pulls every unit two tiles in.' },
    ],
    blurb: 'He sits where the terraces drown.',
  },
  {
    id: 'wire_mother', name: 'The Wire Mother', act: 2, hp: 95, ap: 144, move: 4, rng: 3, dmg: [10, 13], acc: 72,
    tint: '#c9a0dc', shape: 'wisp', radius: 1,
    pattern: [
      { kind: 'summon', name: 'Brood', dmg: [0, 0], radius: 0, blurb: 'Calls two Gloom Mites.' },
      { kind: 'surge', name: 'Wire Lash', dmg: [10, 13], radius: 1, blurb: 'A lash down the line.' },
      { kind: 'root', name: 'Snare Field', dmg: [5, 7], radius: 2, blurb: 'Roots and hits.' },
    ],
    blurb: 'Every wire in the valley runs back to her.',
  },
  {
    id: 'glass_bishop', name: 'The Glass Bishop', act: 3, hp: 105, ap: 138, move: 3, rng: 4, dmg: [11, 14], acc: 70,
    tint: '#b8e986', shape: 'orb', radius: 2,
    pattern: [
      { kind: 'surge', name: 'Prism Burst', dmg: [12, 15], radius: 2, blurb: 'A burst of refracted static.' },
      { kind: 'summon', name: 'Reflect', dmg: [0, 0], radius: 0, blurb: 'Copies the last foe you killed beside it.' },
      { kind: 'slam', name: 'Shard Fall', dmg: [10, 12], radius: 1, blurb: 'Glass falls on the marked tile.' },
    ],
    blurb: 'It sees every angle of the storm at once.',
  },
  {
    id: 'drowned_general', name: 'The Drowned General', act: 3, hp: 120, ap: 132, move: 4, rng: 2, dmg: [12, 15], acc: 72,
    tint: '#5f8f7f', shape: 'spear', radius: 1,
    pattern: [
      { kind: 'slam', name: 'Pike Slam', dmg: [14, 17], radius: 1, blurb: 'A pike through the marked tile.' },
      { kind: 'pull', name: 'Formation Pull', dmg: [8, 10], radius: 2, blurb: 'Drags the line in and hits it.' },
      { kind: 'surge', name: 'Flood Charge', dmg: [11, 13], radius: 2, blurb: 'A charge that floods its path.' },
    ],
    blurb: 'He never surrendered the valley. He only sank it.',
  },
  {
    id: 'quiet_abbot', name: 'The Quiet Abbot', act: 3, hp: 110, ap: 150, move: 3, rng: 3, dmg: [11, 13], acc: 74,
    tint: '#ffd7a8', shape: 'anchor', radius: 1,
    pattern: [
      { kind: 'surge', name: 'Silence', dmg: [9, 11], radius: 2, blurb: 'Drains Signal and hits.' },
      { kind: 'root', name: 'Still Point', dmg: [6, 8], radius: 1, blurb: 'Roots the marked tile.' },
      { kind: 'slam', name: 'Bell Toll', dmg: [13, 16], radius: 2, blurb: 'The bell lands on the marked ring.' },
    ],
    blurb: 'He kept the relays singing. Now he keeps them quiet.',
  },
  {
    id: 'rust_cardinal', name: 'The Rust Cardinal', act: 3, hp: 130, ap: 126, move: 3, rng: 2, dmg: [13, 16], acc: 70,
    tint: '#c97a4a', shape: 'husk', radius: 1,
    pattern: [
      { kind: 'slam', name: 'Rust Fall', dmg: [15, 18], radius: 2, blurb: 'Corroding slam on the marked ring.' },
      { kind: 'summon', name: 'Rust Brood', dmg: [0, 0], radius: 0, blurb: 'Calls an Iron Husk.' },
      { kind: 'pull', name: 'Magnet Grip', dmg: [9, 11], radius: 2, blurb: 'Pulls and hits.' },
    ],
    blurb: 'The first relay rusted at his touch.',
  },
  {
    id: 'eye_of_the_storm', name: 'The Eye of the Storm', act: 3, hp: 150, ap: 144, move: 4, rng: 3, dmg: [14, 17], acc: 72,
    tint: '#9f7fff', shape: 'orb', radius: 2,
    pattern: [
      { kind: 'surge', name: 'Storm Ring', dmg: [13, 16], radius: 3, blurb: 'The whole ring around the eye.' },
      { kind: 'pull', name: 'Eye Draw', dmg: [8, 10], radius: 2, blurb: 'Pulls everything toward the center.' },
      { kind: 'slam', name: 'Eye Fall', dmg: [16, 19], radius: 2, blurb: 'The eye closes on the marked tiles.' },
      { kind: 'summon', name: 'Static Born', dmg: [0, 0], radius: 0, blurb: 'Calls a Storm Lancer.' },
    ],
    blurb: 'The storm was never weather. It is a will, and this is its eye.',
  },
];

/** Boss by id (undefined for an unknown one). */
export function getBoss(id) {
  return BOSSES.find((b) => b.id === id);
}
