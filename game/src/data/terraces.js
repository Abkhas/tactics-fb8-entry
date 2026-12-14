// The 18 terrain types of the valley. A tile is one terrain; its height is
// the terrace it sits on (0 the lowest), move the AP it costs to enter, cover
// the hit penalty it gives a unit standing on it, and flood marks the ones
// the tide fills first.

export const TERRAINS = [
  { id: 'meadow', name: 'Meadow', short: 'GRS', height: 0, move: 1, cover: 0, flood: false, color: '#6f9a5f', blurb: 'Open ground. No cover.' },
  { id: 'terrace', name: 'Terrace', short: 'TRR', height: 1, move: 1, cover: 2, flood: false, color: '#8a9a6a', blurb: 'One step up: +1 height.' },
  { id: 'highland', name: 'Highland', short: 'HGH', height: 2, move: 1, cover: 4, flood: false, color: '#a3a878', blurb: 'Two steps up: +2 height.' },
  { id: 'summit', name: 'Summit', short: 'SMT', height: 3, move: 1, cover: 6, flood: false, color: '#c2b98a', blurb: 'The top terrace: +3 height, strong cover.' },
  { id: 'wall', name: 'Signal Wall', short: 'WLL', height: 3, move: Infinity, cover: 0, flood: false, color: '#7d6a5a', blurb: 'Blocks movement and line of sight.' },
  { id: 'boulder', name: 'Boulder', short: 'BLD', height: 2, move: Infinity, cover: 0, flood: false, color: '#8a8a8a', blurb: 'Blocks movement. Cover beside it.' },
  { id: 'scrub', name: 'Scrub', short: 'SCR', height: 0, move: 2, cover: 2, flood: false, color: '#5f8a4f', blurb: 'Rough ground: costs 2 move.' },
  { id: 'mud', name: 'Mud Flat', short: 'MUD', height: 0, move: 2, cover: 0, flood: false, color: '#7a6a4f', blurb: 'Rough and wet. Costs 2 move.' },
  { id: 'shallows', name: 'Shallows', short: 'SHL', height: 0, move: 1, cover: 0, flood: true, color: '#4f8fa8', blurb: 'Flooded. The tide fills it first.' },
  { id: 'flood', name: 'Flood', short: 'FLD', height: 0, move: 2, cover: 0, flood: true, color: '#3f6f97', blurb: 'Deep water: costs 2 and bites.' },
  { id: 'rapids', name: 'Rapids', short: 'RPD', height: 0, move: 3, cover: 0, flood: true, color: '#2f5f87', blurb: 'Fast water: costs 3 and bites.' },
  { id: 'reef', name: 'Reef', short: 'REF', height: 1, move: 2, cover: 3, flood: true, color: '#5f8f7f', blurb: 'Flooded cover, one step up.' },
  { id: 'bridge', name: 'Relay Bridge', short: 'BRG', height: 1, move: 1, cover: 0, flood: false, color: '#b09a6a', blurb: 'A dry span over the flood.' },
  { id: 'ash', name: 'Ash Field', short: 'ASH', height: 0, move: 1, cover: 1, flood: false, color: '#8a7a72', blurb: 'Burnt ground. Slight cover.' },
  { id: 'rubble', name: 'Rubble', short: 'RUB', height: 1, move: 2, cover: 4, flood: false, color: '#9a8a7a', blurb: 'Broken terrace: great cover, slow.' },
  { id: 'moss', name: 'Moss Terrace', short: 'MOS', height: 1, move: 1, cover: 3, flood: false, color: '#7f9a5f', blurb: 'Soft terrace: +1 height, good cover.' },
  { id: 'cliff', name: 'Cliff Face', short: 'CLF', height: 4, move: Infinity, cover: 0, flood: false, color: '#6a5a4a', blurb: 'Sheer rock. Blocks everything.' },
  { id: 'runestone', name: 'Runestone', short: 'RUN', height: 1, move: 1, cover: 2, flood: false, color: '#9f8fbf', blurb: 'A charged stone: +1 relay range beside it.' },
];

const BY_ID = new Map(TERRAINS.map((t) => [t.id, t]));

/** Terrain by id, the meadow for an unknown one. */
export function getTerrain(id) {
  return BY_ID.get(id) ?? TERRAINS[0];
}
