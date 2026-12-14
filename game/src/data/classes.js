// The 14 classes of the squad. A unit's class fixes its stats, its move and its
// first skill; the other skills are learned through the campaign's skill tree.
// rng is the attack range in tiles, ap the action points it gets each round.

export const CLASSES = [
  { id: 'vanguard', name: 'Vanguard', tag: 'VAN', hp: 46, ap: 144, move: 4, rng: 1, dmg: [11, 14], acc: 80, skills: ['cleave'], tint: '#e9a24b', shape: 'blade', blurb: 'Front-line breaker. High HP, short reach.' },
  { id: 'lancer', name: 'Lancer', tag: 'LAN', hp: 40, ap: 144, move: 5, rng: 2, dmg: [9, 12], acc: 78, skills: ['pierce'], tint: '#f4d35e', shape: 'spear', blurb: 'Reaches two tiles away without closing.' },
  { id: 'relay', name: 'Relay', tag: 'RLY', hp: 30, ap: 156, move: 4, rng: 1, dmg: [5, 7], acc: 74, skills: ['extend'], tint: '#63d6e8', shape: 'dish', blurb: 'Carries the signal. Extends relay range.' },
  { id: 'marksman', name: 'Marksman', tag: 'MRK', hp: 30, ap: 132, move: 3, rng: 4, dmg: [12, 15], acc: 74, skills: ['aimed'], tint: '#b8e986', shape: 'rifle', blurb: 'Long range, fragile, punishes height.' },
  { id: 'wader', name: 'Wader', tag: 'WAD', hp: 36, ap: 144, move: 4, rng: 1, dmg: [8, 11], acc: 76, skills: ['shallows'], tint: '#5fa8ff', shape: 'boot', blurb: 'Ignores flood penalty. Shoves enemies into it.' },
  { id: 'charger', name: 'Charger', tag: 'CHG', hp: 38, ap: 150, move: 5, rng: 1, dmg: [9, 12], acc: 76, skills: ['surge'], tint: '#ff8f5a', shape: 'bolt', blurb: 'Gains AP after a kill. Chases down stragglers.' },
  { id: 'warden', name: 'Warden', tag: 'WDN', hp: 48, ap: 138, move: 3, rng: 1, dmg: [10, 13], acc: 78, skills: ['bulwark'], tint: '#c9a0dc', shape: 'shield', blurb: 'Holds a tile. Shields its neighbours.' },
  { id: 'sapper', name: 'Sapper', tag: 'SAP', hp: 32, ap: 138, move: 4, rng: 1, dmg: [13, 16], acc: 70, skills: ['charge'], tint: '#f0785c', shape: 'mine', blurb: 'Places static charges on tiles.' },
  { id: 'wayfinder', name: 'Wayfinder', tag: 'WAY', hp: 32, ap: 150, move: 5, rng: 2, dmg: [7, 9], acc: 72, skills: ['scout'], tint: '#8ce0b0', shape: 'map', blurb: 'Reveals the storm row and buffs allies it sees.' },
  { id: 'bulwark', name: 'Bulwark', tag: 'BLW', hp: 52, ap: 132, move: 3, rng: 1, dmg: [9, 12], acc: 80, skills: ['wall'], tint: '#9aa7c7', shape: 'wall', blurb: 'Immobile anchor. Blocks lines of sight.' },
  { id: 'stormcaller', name: 'Stormcaller', tag: 'STM', hp: 28, ap: 144, move: 4, rng: 3, dmg: [11, 14], acc: 70, skills: ['static'], tint: '#7f8bff', shape: 'orb', blurb: 'Ranged static damage. Chains on wet tiles.' },
  { id: 'shademark', name: 'Shademark', tag: 'SHD', hp: 30, ap: 150, move: 4, rng: 2, dmg: [10, 13], acc: 76, skills: ['mark'], tint: '#a76bcf', shape: 'eye', blurb: 'Marks a foe: allies hit it 15% more.' },
  { id: 'tidekeeper', name: 'Tidekeeper', tag: 'TDK', hp: 34, ap: 144, move: 4, rng: 2, dmg: [7, 10], acc: 74, skills: ['undertow'], tint: '#3fd0b0', shape: 'wave', blurb: 'Pulls a foe a tile toward it.' },
  { id: 'anchorite', name: 'Anchorite', tag: 'ANC', hp: 40, ap: 138, move: 3, rng: 1, dmg: [6, 8], acc: 76, skills: ['beacon'], tint: '#ffd7a8', shape: 'anchor', blurb: 'Plants a fixed relay beacon. Heals beside it.' },
];

/** Class by id (undefined for an unknown one). */
export function getClass(id) {
  return CLASSES.find((c) => c.id === id);
}
