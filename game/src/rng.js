// rng.js — seeded random numbers so a ?seed= day always plays the same.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function rngRange(rng, lo, hi) { return lo + rng() * (hi - lo); }
export function rngInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
export function rngPickWeighted(rng, items, weightOf) {
  let total = 0;
  for (const it of items) total += Math.max(0, weightOf(it));
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (const it of items) { roll -= Math.max(0, weightOf(it)); if (roll <= 0) return it; }
  return items[items.length - 1];
}
export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const s = parseInt(q.get('seed') || '20261213', 10);
  return Number.isFinite(s) ? s : 20261213;
}
