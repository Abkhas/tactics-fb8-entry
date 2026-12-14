// The 6 difficulties. A difficulty scales foes, the storm and the reward, and
// is chosen when a campaign starts.

export const DIFFICULTIES = [
  { id: 'calm', name: 'Calm Air', foe_hp: 0.85, foe_dmg: 0.85, storm_dmg: 0.7, renown: 0.8, blurb: 'The storm is slow to bite. For a first walk.' },
  { id: 'drizzle', name: 'Drizzle', foe_hp: 0.95, foe_dmg: 0.95, storm_dmg: 0.9, renown: 0.9, blurb: 'A light storm. The tutorial pace.' },
  { id: 'squall', name: 'Squall', foe_hp: 1.0, foe_dmg: 1.0, storm_dmg: 1.0, renown: 1.0, blurb: 'The intended fight. Every signal counts.' },
  { id: 'gale', name: 'Gale', foe_hp: 1.12, foe_dmg: 1.1, storm_dmg: 1.15, renown: 1.15, blurb: 'Faster storm, tougher foes.' },
  { id: 'tempest', name: 'Tempest', foe_hp: 1.25, foe_dmg: 1.2, storm_dmg: 1.3, renown: 1.3, blurb: 'The storm eats a row every round you waste.' },
  { id: 'eye', name: 'Eye of the Storm', foe_hp: 1.4, foe_dmg: 1.35, storm_dmg: 1.5, renown: 1.5, blurb: 'No margin. No mercy. No mistakes.' },
];

/** Difficulty by id, the squall for an unknown one. */
export function getDifficulty(id) {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[2];
}
