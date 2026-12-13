// spots.js — the three fishing spots, the day clock bands, weather and the tackle shop catalogue.
export const SPOTS = [
  {
    id: 'pond', name: 'Willow Pond', tag: 'Lily shade, gentle fish',
    sky: ['#a8dcf0', '#e8f6e9'], hills: '#7fb069', farTrees: '#5d9261', nearTrees: '#3e6b4f',
    water: ['#4fa8a0', '#2e7d7b'], waterLine: '#bfe8dd', dock: '#8a6a4a', accent: '#ffb703',
    current: 0, hotspot: { x: 0.72, label: 'lily patch' }, sunX: 0.78, sunY: 0.16,
  },
  {
    id: 'river', name: 'Heron River', tag: 'Fast water, fighting fish',
    sky: ['#9fd4ee', '#fdf3d8'], hills: '#6aa287', farTrees: '#4e8266', nearTrees: '#2f5d46',
    water: ['#3f9db8', '#256d8a'], waterLine: '#c4ecf5', dock: '#7d6248', accent: '#fb8500',
    current: 1, hotspot: { x: 0.58, label: 'deep seam' }, sunX: 0.62, sunY: 0.12,
  },
  {
    id: 'pier', name: 'Lantern Pier', tag: 'Dusk water, rare visitors',
    sky: ['#3b4371', '#e88ca0'], hills: '#4a4e7d', farTrees: '#3a3f66', nearTrees: '#2b2f4f',
    water: ['#33526e', '#1d3348'], waterLine: '#ffd9a0', dock: '#5c4a3a', accent: '#ffd166',
    current: 0.4, hotspot: { x: 0.8, label: 'lantern glow' }, sunX: 0.3, sunY: 0.34, dusk: true,
  },
];

// The day runs 05:30 -> 22:00, then wraps to a new morning. Bands drive species appetite.
export function hourBand(hour) {
  if (hour < 8.5) return 0;          // dawn
  if (hour < 16.5) return 1;         // day
  if (hour < 19.5) return 2;         // dusk
  return 3;                          // night
}
export const BAND_NAMES = ['Dawn', 'Daytime', 'Dusk', 'Night'];

export const WEATHERS = [
  { id: 'sun', name: 'Sunny', icon: 'sun', bite: 1.0, note: 'calm water' },
  { id: 'breeze', name: 'Breeze', icon: 'wind', bite: 1.15, note: 'ripples hide the line' },
  { id: 'rain', name: 'Soft rain', icon: 'rain', bite: 1.35, note: 'fish rise to the rain' },
  { id: 'mist', name: 'Mist', icon: 'mist', bite: 1.2, note: 'rare fish feel brave' },
];

export const RODS = [
  { id: 'twig', name: 'Willow Twig', price: 0, reach: 0.72, control: 1.0, note: 'Short casts, honest work.' },
  { id: 'bamboo', name: 'Bamboo Rod', price: 120, reach: 0.88, control: 1.18, note: 'Farther casts, kinder tension.' },
  { id: 'carbon', name: 'Carbon Lantern Rod', price: 420, reach: 1.0, control: 1.38, note: 'Reaches the deep water.' },
];
export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, bite: 1.0, rarity: 0, junk: 1.0, note: 'Everyone likes a worm.' },
  { id: 'shrimp', name: 'River Shrimp', price: 60, bite: 1.25, rarity: 0.5, junk: 0.6, note: 'Faster bites, finer fish.' },
  { id: 'lure', name: 'Copper Lure', price: 180, bite: 1.1, rarity: 1.0, junk: 0.25, note: 'Predators cannot resist.' },
  { id: 'glow', name: 'Glow Moth', price: 380, bite: 1.35, rarity: 1.6, junk: 0.1, note: 'For the fish that fear daylight.' },
];
export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, strength: 1.0, note: 'Snaps if you bully it.' },
  { id: 'silk', name: 'Silk Line', price: 150, strength: 1.5, note: 'Forgives a hard run.' },
  { id: 'star', name: 'Starlight Line', price: 450, strength: 2.2, note: 'Nearly a promise.' },
];
