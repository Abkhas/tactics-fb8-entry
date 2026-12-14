// The 28 foes the storm sends against the squad. Each is a unit template with
// stats, an attack range, a behaviour the AI reads and a tier that scales it up
// in later acts.
//   ai: 'hunter'  moves to the nearest squad unit and attacks
//       'chaser'  prefers the weakest squad unit
//       'guard'   holds near its post, attacks what comes close
//       'shover'  tries to push squad units toward the storm row
//       'ranger'  keeps its distance and shoots
//       'weaver'  moves around obstacles and flanks
//       'caller'  spawns a lesser foe every other round
//       'brute'   slow, heavy, smashes the nearest

export const FOES = [
  { id: 'mite', name: 'Gloom Mite', tier: 1, hp: 16, ap: 120, move: 4, rng: 1, dmg: [4, 6], acc: 66, ai: 'hunter', shape: 'mite', tint: '#8a7fa8' },
  { id: 'husk', name: 'Ash Husk', tier: 1, hp: 20, ap: 120, move: 3, rng: 1, dmg: [5, 7], acc: 68, ai: 'hunter', shape: 'husk', tint: '#a08a6a' },
  { id: 'spitter', name: 'Brine Spitter', tier: 1, hp: 14, ap: 132, move: 3, rng: 3, dmg: [4, 6], acc: 62, ai: 'ranger', shape: 'spitter', tint: '#5f9ea0' },
  { id: 'shunter', name: 'Shade Hunter', tier: 1, hp: 18, ap: 138, move: 5, rng: 1, dmg: [5, 8], acc: 70, ai: 'chaser', shape: 'stinger', tint: '#6a5f8a' },
  { id: 'targe', name: 'Targe Drone', tier: 1, hp: 26, ap: 108, move: 2, rng: 1, dmg: [4, 6], acc: 64, ai: 'guard', shape: 'targe', tint: '#7d8a6a' },
  { id: 'wisp', name: 'Static Wisp', tier: 1, hp: 12, ap: 144, move: 4, rng: 2, dmg: [4, 5], acc: 60, ai: 'weaver', shape: 'wisp', tint: '#7f8bff' },
  { id: 'rammer', name: 'Tide Rammer', tier: 2, hp: 24, ap: 132, move: 4, rng: 1, dmg: [6, 9], acc: 66, ai: 'shover', shape: 'ram', tint: '#4f8fbf' },
  { id: 'caw', name: 'Caw Sentry', tier: 2, hp: 18, ap: 138, move: 4, rng: 4, dmg: [5, 7], acc: 62, ai: 'ranger', shape: 'caw', tint: '#8a8a9a' },
  { id: 'husk2', name: 'Iron Husk', tier: 2, hp: 30, ap: 120, move: 3, rng: 1, dmg: [7, 10], acc: 68, ai: 'brute', shape: 'husk', tint: '#8a6a4a' },
  { id: 'lamp', name: 'Drowned Lamp', tier: 2, hp: 20, ap: 126, move: 3, rng: 2, dmg: [5, 6], acc: 66, ai: 'caller', shape: 'lamp', tint: '#6fbf9f' },
  { id: 'sting', name: 'Gloom Stinger', tier: 2, hp: 22, ap: 144, move: 5, rng: 1, dmg: [6, 9], acc: 70, ai: 'chaser', shape: 'stinger', tint: '#5f4f7a' },
  { id: 'wall', name: 'Storm Wall', tier: 2, hp: 34, ap: 96, move: 2, rng: 1, dmg: [5, 7], acc: 60, ai: 'guard', shape: 'targe', tint: '#6a7a8a' },
  { id: 'hound', name: 'Rivet Hound', tier: 2, hp: 20, ap: 150, move: 6, rng: 1, dmg: [6, 8], acc: 66, ai: 'hunter', shape: 'hound', tint: '#b08a5a' },
  { id: 'archer', name: 'Arc Archer', tier: 2, hp: 16, ap: 138, move: 3, rng: 5, dmg: [6, 8], acc: 58, ai: 'ranger', shape: 'caw', tint: '#9a7fbf' },
  { id: 'sapper', name: 'Fuse Sprite', tier: 3, hp: 18, ap: 132, move: 4, rng: 2, dmg: [7, 9], acc: 64, ai: 'weaver', shape: 'wisp', tint: '#f0785c' },
  { id: 'wardog', name: 'Warden Hound', tier: 3, hp: 28, ap: 144, move: 5, rng: 1, dmg: [8, 11], acc: 68, ai: 'chaser', shape: 'hound', tint: '#c97a4a' },
  { id: 'shrieker', name: 'Shrieker', tier: 3, hp: 22, ap: 126, move: 3, rng: 3, dmg: [7, 9], acc: 62, ai: 'caller', shape: 'wisp', tint: '#bf6a9a' },
  { id: 'golem', name: 'Slag Golem', tier: 3, hp: 42, ap: 108, move: 2, rng: 1, dmg: [9, 12], acc: 66, ai: 'brute', shape: 'husk', tint: '#8a5a4a' },
  { id: 'lance', name: 'Bolt Lancer', tier: 3, hp: 24, ap: 138, move: 4, rng: 2, dmg: [7, 10], acc: 66, ai: 'hunter', shape: 'stinger', tint: '#5a8abf' },
  { id: 'veil', name: 'Veil Weaver', tier: 3, hp: 20, ap: 144, move: 5, rng: 2, dmg: [6, 9], acc: 64, ai: 'weaver', shape: 'wisp', tint: '#8a5fbf' },
  { id: 'tower', name: 'Spire Turret', tier: 3, hp: 40, ap: 96, move: 1, rng: 5, dmg: [8, 10], acc: 60, ai: 'guard', shape: 'targe', tint: '#7a7a8a' },
  { id: 'maul', name: 'Storm Maul', tier: 4, hp: 34, ap: 132, move: 4, rng: 1, dmg: [10, 13], acc: 66, ai: 'brute', shape: 'husk', tint: '#8a4a4a' },
  { id: 'sniper', name: 'Long Gloom', tier: 4, hp: 22, ap: 144, move: 3, rng: 6, dmg: [9, 12], acc: 58, ai: 'ranger', shape: 'caw', tint: '#6a6a8a' },
  { id: 'pack', name: 'Pack Runner', tier: 4, hp: 24, ap: 156, move: 6, rng: 1, dmg: [8, 10], acc: 68, ai: 'chaser', shape: 'hound', tint: '#a06a5a' },
  { id: 'seer', name: 'Gloom Seer', tier: 4, hp: 26, ap: 138, move: 3, rng: 4, dmg: [8, 10], acc: 64, ai: 'caller', shape: 'lamp', tint: '#5fbf8f' },
  { id: 'breaker', name: 'Terrace Breaker', tier: 4, hp: 46, ap: 120, move: 3, rng: 1, dmg: [11, 14], acc: 64, ai: 'brute', shape: 'targe', tint: '#8a7a5a' },
  { id: 'flood', name: 'Flood Herald', tier: 4, hp: 28, ap: 138, move: 4, rng: 3, dmg: [8, 11], acc: 62, ai: 'shover', shape: 'ram', tint: '#3f8f8f' },
  { id: 'lancer', name: 'Storm Lancer', tier: 4, hp: 30, ap: 150, move: 5, rng: 2, dmg: [9, 12], acc: 68, ai: 'hunter', shape: 'stinger', tint: '#6a5a9a' },
];

/** Foe by id (undefined for an unknown one). */
export function getFoe(id) {
  return FOES.find((f) => f.id === id);
}
