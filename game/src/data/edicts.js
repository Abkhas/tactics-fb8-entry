// The 24 edicts: the storm's terms for a map, one active at a time. Each has
// a key the battle rules read and a line the HUD shows.

export const EDICTS = [
  { id: 'none', name: 'No Edict', effect: 'none', blurb: 'The storm keeps its usual pace.' },
  { id: 'quick_storm', name: 'Edict of the Quick Storm', effect: 'storm_speed', value: 2, blurb: 'The storm advances on every even round.' },
  { id: 'slow_storm', name: 'Edict of the Long Eye', effect: 'storm_speed', value: 0, blurb: 'The storm advances every other round.' },
  { id: 'thin_signal', name: 'Edict of Thin Signal', effect: 'signal_start', value: -3, blurb: 'You start with 3 less Signal.' },
  { id: 'fat_signal', name: 'Edict of Fat Signal', effect: 'signal_start', value: 4, blurb: 'You start with 4 more Signal.' },
  { id: 'sharp_air', name: 'Edict of Sharp Air', effect: 'foe_acc', value: 6, blurb: 'Foes gain +6 hit.' },
  { id: 'dull_air', name: 'Edict of Dull Air', effect: 'foe_acc', value: -6, blurb: 'Foes lose 6 hit.' },
  { id: 'hard_ground', name: 'Edict of Hard Ground', effect: 'foe_hp', value: 4, blurb: 'Foes have 4 more HP.' },
  { id: 'soft_ground', name: 'Edict of Soft Ground', effect: 'foe_hp', value: -4, blurb: 'Foes have 4 less HP.' },
  { id: 'rising_tide', name: 'Edict of the Rising Tide', effect: 'flood_spread', value: 1, blurb: 'Flood spreads a tile beside the storm each round.' },
  { id: 'dry_air', name: 'Edict of Dry Air', effect: 'flood_spread', value: 0, blurb: 'Flood does not spread this map.' },
  { id: 'greedy_storm', name: 'Edict of the Greedy Storm', effect: 'storm_damage', value: 3, blurb: 'The storm deals 3 more damage.' },
  { id: 'kind_storm', name: 'Edict of the Kind Storm', effect: 'storm_damage', value: -3, blurb: 'The storm deals 3 less damage.' },
  { id: 'heavy_orders', name: 'Edict of Heavy Orders', effect: 'order_cost', value: 1, blurb: 'Every order costs 1 more Signal.' },
  { id: 'light_orders', name: 'Edict of Light Orders', effect: 'order_cost', value: -1, blurb: 'Every order costs 1 less Signal.' },
  { id: 'blind_fog', name: 'Edict of Blind Fog', effect: 'hit', value: -8, blurb: 'All shots lose 8 hit.' },
  { id: 'clear_sky', name: 'Edict of Clear Sky', effect: 'hit', value: 8, blurb: 'All shots gain 8 hit.' },
  { id: 'swarm', name: 'Edict of the Swarm', effect: 'foe_count', value: 2, blurb: 'Two more foes on the map.' },
  { id: 'sparse', name: 'Edict of Sparse Ranks', effect: 'foe_count', value: -2, blurb: 'Two fewer foes on the map.' },
  { id: 'iron_will', name: 'Edict of Iron Will', effect: 'foe_damage', value: 2, blurb: 'Foes deal 2 more damage.' },
  { id: 'weak_will', name: 'Edict of Weak Will', effect: 'foe_damage', value: -2, blurb: 'Foes deal 2 less damage.' },
  { id: 'relay_song', name: 'Edict of the Relay Song', effect: 'relay_range', value: 1, blurb: 'Relays reach 1 further.' },
  { id: 'mute_relay', name: 'Edict of the Mute Relay', effect: 'relay_range', value: -1, blurb: 'Relays reach 1 less.' },
  { id: 'sudden_eye', name: 'Edict of the Sudden Eye', effect: 'boss_rage', value: 1, blurb: 'The boss acts twice every third round.' },
];

/** Edict by id, the none edict for an unknown one. */
export function getEdict(id) {
  return EDICTS.find((e) => e.id === id) ?? EDICTS[0];
}
