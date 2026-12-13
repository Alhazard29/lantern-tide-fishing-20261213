// mechanics.js — the pure fishing model: cast landing, bite timing and the tension fight.
// No canvas, no DOM: main.js feeds it inputs and renders what it decides.
import { SPECIES, biteWeights } from './species.js';
import { rngPickWeighted, rngRange } from './rng.js';

export const WATER_Y = 452;          // surface line in the 1280x800 scene
export const ANGLER_X = 238;
export const CAST_MIN_X = 430;
export const CAST_MAX_X = 1180;

// Charge power (0..1, ping-pong) plus rod reach decides where the bobber lands.
export function castLanding(power, rod) {
  const reach = CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * rod.reach;
  return CAST_MIN_X + (reach - CAST_MIN_X) * Math.pow(power, 0.92);
}
export function isHotspot(x, spot) {
  const hx = CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * spot.hotspot.x;
  return Math.abs(x - hx) < 78;
}

// How long until the real bite, after 0-3 telegraphed nibbles.
export function planBite(rng, bait, weather, hotspot) {
  const speed = bait.bite * weather.bite * (hotspot ? 1.25 : 1);
  const wait = rngRange(rng, 2.6, 6.5) / speed;
  const nibbles = [];
  const n = Math.floor(rng() * 3.4);
  for (let i = 0; i < n; i++) nibbles.push(wait * (0.3 + 0.55 * (i + rng() * 0.7) / Math.max(1, n)));
  return { wait, nibbles, window: rngRange(rng, 0.85, 1.25) };
}

export function rollSpecies(rng, spotIndex, band, bait, hotspot) {
  const weights = biteWeights(spotIndex, band, bait, hotspot);
  return rngPickWeighted(rng, SPECIES, (sp) => weights[SPECIES.indexOf(sp)]);
}

// A hooked fish: size rolled on a curve so trophies are rare, worth scales with weight.
export function rollCatch(rng, species, hookQuality) {
  const t = Math.pow(rng(), 1.6) * (0.75 + hookQuality * 0.45);
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * Math.min(1, t);
  const cm = species.cm[0] + (species.cm[1] - species.cm[0]) * Math.min(1, t);
  const coins = Math.max(1, Math.round(species.coins * (0.6 + kg / species.kg[1])));
  const xp = 4 + species.rarity * 6 + Math.round(kg * 2);
  return { species, kg, cm, coins, xp };
}

// The fight: distance in metres, tension 0..100, line strain and slack escape meters.
// Fish mood cycles calm -> pull -> run/jump, telegraphed so the player reads, not mashes.
export function startFight(rng, species, kg, startDist) {
  return {
    dist: startDist, maxDist: startDist, tension: 38, strain: 0, slack: 0,
    mood: 'calm', moodT: rngRange(rng, 0.8, 1.6), fishX: 0, jumpT: 0, jumpDur: 0,
    strength: species.fight * (0.7 + kg / species.kg[1] * 0.7),
    rngState: rng,
  };
}
export function stepFight(f, dt, reeling, rod, line, rng) {
  f.moodT -= dt;
  if (f.moodT <= 0) {
    const r = rng();
    if (f.mood === 'calm') f.mood = r < 0.55 ? 'pull' : (r < 0.82 ? 'run' : 'jump');
    else if (f.mood === 'pull') f.mood = r < 0.5 ? 'calm' : (r < 0.8 ? 'run' : 'jump');
    else f.mood = 'calm';
    f.moodT = f.mood === 'calm' ? rngRange(rng, 0.9, 1.9)
      : f.mood === 'pull' ? rngRange(rng, 0.8, 1.5)
      : f.mood === 'run' ? rngRange(rng, 0.7, 1.2) : 0.85;
    if (f.mood === 'jump') { f.jumpT = 0; f.jumpDur = 0.85; }
  }
  const pull = f.mood === 'calm' ? 0.35 : f.mood === 'pull' ? 1.0 : f.mood === 'run' ? 1.75 : 1.25;
  if (reeling) {
    f.tension += (16 + 30 * pull * f.strength) * dt / rod.control;
    f.dist -= (2.6 + rod.control) * dt * (f.mood === 'run' ? 0.25 : 1);
    if (f.mood === 'jump') f.tension += 26 * dt;   // hauling a jumping fish spikes the line
  } else {
    f.tension -= 34 * dt;
    if (f.mood === 'run') f.dist += 2.4 * f.strength * dt;
    else if (f.mood === 'pull') f.dist += 0.5 * dt;
  }
  f.tension = Math.max(0, Math.min(112, f.tension));
  if (f.tension > 88) f.strain += (f.tension - 88) * dt * 2.4 / line.strength;
  else f.strain = Math.max(0, f.strain - 14 * dt);
  if (f.tension < 9 && f.mood !== 'calm') f.slack += dt * 26;
  else f.slack = Math.max(0, f.slack - 18 * dt);
  f.dist = Math.min(f.maxDist + 6, f.dist);
  if (f.jumpDur > 0) { f.jumpT += dt; if (f.jumpT >= f.jumpDur) f.jumpDur = 0; }
  if (f.strain >= 100) return 'snapped';
  if (f.slack >= 100) return 'escaped';
  if (f.dist <= 0) return 'caught';
  return 'fighting';
}
export function tensionZone(t) {
  if (t < 12) return 'slack';
  if (t > 88) return 'danger';
  if (t > 72) return 'tight';
  return 'safe';
}
