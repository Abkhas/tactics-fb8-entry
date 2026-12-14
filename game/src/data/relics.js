// The 36 relics: passive boons carried into a map, priced in renown at the
// camp. Each has an effect key the battle rules read and a rarity (1 common,
// 2 rare, 3 mythic) that sets its price.

export const RELICS = [
  { id: 'copper_coil', name: 'Copper Coil', rarity: 1, price: 42, effect: 'signal_start', value: 6, blurb: '+6 Signal at the start of each map.' },
  { id: 'steady_dish', name: 'Steady Dish', rarity: 1, price: 48, effect: 'relay_range', value: 1, blurb: 'Every relay extends 1 tile further.' },
  { id: 'glass_lens', name: 'Glass Lens', rarity: 1, price: 46, effect: 'hit', value: 4, blurb: '+4 hit on every order.' },
  { id: 'iron_heel', name: 'Iron Heel', rarity: 1, price: 44, effect: 'move', value: 1, blurb: '+1 move for every unit.' },
  { id: 'whet_stone', name: 'Whet Stone', rarity: 1, price: 50, effect: 'damage', value: 1, blurb: '+1 damage on every hit.' },
  { id: 'wide_ear', name: 'Wide Ear', rarity: 1, price: 40, effect: 'signal_gain', value: 1, blurb: '+1 Signal each round.' },
  { id: 'dry_cloak', name: 'Dry Cloak', rarity: 1, price: 46, effect: 'flood_shield', value: 2, blurb: 'Flood deals 2 less damage to your units.' },
  { id: 'short_fuse', name: 'Short Fuse', rarity: 2, price: 72, effect: 'charge_damage', value: 3, blurb: 'Static charges deal +3.' },
  { id: 'amber_bead', name: 'Amber Bead', rarity: 2, price: 76, effect: 'ap', value: 12, blurb: '+12 AP each round.' },
  { id: 'storm_gauge', name: 'Storm Gauge', rarity: 2, price: 80, effect: 'storm_hold', value: 1, blurb: 'The storm holds still every 5th round.' },
  { id: 'twin_prong', name: 'Twin Prong', rarity: 2, price: 78, effect: 'flank_bonus', value: 6, blurb: 'Flanking gives 6 more hit.' },
  { id: 'brass_bell', name: 'Brass Bell', rarity: 2, price: 74, effect: 'heal_amp', value: 3, blurb: 'Every heal restores 3 more.' },
  { id: 'millstone', name: 'Millstone', rarity: 2, price: 70, effect: 'height_bonus', value: 4, blurb: 'Height gives 4 more hit.' },
  { id: 'quiet_drum', name: 'Quiet Drum', rarity: 2, price: 68, effect: 'kill_signal', value: 3, blurb: '+3 Signal on a kill.' },
  { id: 'salt_ring', name: 'Salt Ring', rarity: 2, price: 72, effect: 'root_resist', value: 1, blurb: 'Foes cannot root your units.' },
  { id: 'lantern_core', name: 'Lantern Core', rarity: 2, price: 82, effect: 'relay_radius', value: 1, blurb: 'Relay beacons reach 1 tile further.' },
  { id: 'split_tongue', name: 'Split Tongue', rarity: 3, price: 120, effect: 'double_order', value: 1, blurb: 'The first order each round costs 25% less.' },
  { id: 'black_glass', name: 'Black Glass', rarity: 3, price: 126, effect: 'crit', value: 12, blurb: '+12% chance to crit for double damage.' },
  { id: 'deep_root', name: 'Deep Root', rarity: 3, price: 118, effect: 'hp', value: 8, blurb: '+8 max HP for every unit.' },
  { id: 'storm_eye', name: 'Storm Eye', rarity: 3, price: 130, effect: 'storm_slow', value: 1, blurb: 'The storm advances every other round.' },
  { id: 'tide_clock', name: 'Tide Clock', rarity: 3, price: 122, effect: 'flood_damage', value: 2, blurb: 'Flood deals 2 more to foes.' },
  { id: 'chain_hook', name: 'Chain Hook', rarity: 3, price: 124, effect: 'chain_signal', value: 2, blurb: 'Chain-push costs 2 Signal less.' },
  { id: 'pale_comet', name: 'Pale Comet', rarity: 3, price: 128, effect: 'first_blood', value: 8, blurb: '+8 Signal after your first kill.' },
  { id: 'bone_dice', name: 'Bone Dice', rarity: 1, price: 38, effect: 'rng_bonus', value: 1, blurb: '+1 range on ranged orders.' },
  { id: 'tin_whistle', name: 'Tin Whistle', rarity: 1, price: 42, effect: 'initiative', value: 2, blurb: 'Your units act 2 sooner in the turn order.' },
  { id: 'moss_charm', name: 'Moss Charm', rarity: 1, price: 40, effect: 'terrain_ignore', value: 1, blurb: 'Rough terrain costs no extra move.' },
  { id: 'copper_nail', name: 'Copper Nail', rarity: 1, price: 36, effect: 'overwatch_damage', value: 2, blurb: 'Overwatch shots deal +2.' },
  { id: 'reed_mat', name: 'Reed Mat', rarity: 2, price: 66, effect: 'camp_heal', value: 6, blurb: 'Units start each map with 6 more HP.' },
  { id: 'echo_shell', name: 'Echo Shell', rarity: 2, price: 84, effect: 'mark_bonus', value: 10, blurb: 'Marked foes take 10% more hit from all.' },
  { id: 'wire_crown', name: 'Wire Crown', rarity: 2, price: 88, effect: 'ap_overflow', value: 8, blurb: 'AP over 144 carries 8 into the next round.' },
  { id: 'ash_coin', name: 'Ash Coin', rarity: 2, price: 70, effect: 'renown_gain', value: 15, blurb: '+15 renown after a map.' },
  { id: 'lumen_shard', name: 'Lumen Shard', rarity: 3, price: 132, effect: 'signal_cap', value: 8, blurb: 'Signal cap +8.' },
  { id: 'thorn_cage', name: 'Thorn Cage', rarity: 3, price: 116, effect: 'counter_damage', value: 4, blurb: 'Counters deal +4.' },
  { id: 'drowned_key', name: 'Drowned Key', rarity: 3, price: 134, effect: 'flood_walk', value: 1, blurb: 'Your units move through flood freely.' },
  { id: 'brass_eye', name: 'Brass Eye', rarity: 3, price: 138, effect: 'telegraph_read', value: 1, blurb: 'Boss telegraphs show exact damage.' },
  { id: 'quiet_bell', name: 'Quiet Bell', rarity: 1, price: 44, effect: 'medal_boost', value: 1, blurb: 'Map medals are 1 rank easier.' },
];

/** Relic by id (undefined for an unknown one). */
export function getRelic(id) {
  return RELICS.find((r) => r.id === id);
}
