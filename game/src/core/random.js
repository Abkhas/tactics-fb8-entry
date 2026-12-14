// A small seeded random source. Every roll in the game takes its seed from
// the battle's own seed and a labelled key, so a preview and the order it
// previews roll the same number.

/** mulberry32: a fast 32-bit PRNG returning floats in [0, 1). */
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a over a string: a stable 32-bit hash for seeding a roll by key. */
export function hashKey(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** One deterministic float in [0, 1) for a seed and a key such as "hit:3:u1:u7". */
export function rollAt(seed, key) {
  return createRandom((seed ^ hashKey(key)) >>> 0)();
}

/** One deterministic integer in [min, max] (both ends included) for a seed and a key. */
export function rollInt(seed, key, min, max) {
  const span = max - min + 1;
  return min + Math.min(span - 1, Math.floor(rollAt(seed, key) * span));
}

/** Pick one item of a list deterministically. */
export function pickAt(seed, key, list) {
  if (list.length === 0) return undefined;
  return list[rollInt(seed, key, 0, list.length - 1)];
}

/** A shuffled copy of a list, deterministic for a seed and key. */
export function shuffleAt(seed, key, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = rollInt(seed, `${key}:${i}`, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
