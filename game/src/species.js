// species.js — the fifteen fish of Lantern Tide: rarity, size, worth, colours and how hard each fights.
// spots: [pond, river, pier] weights. hours: [dawn, day, dusk, night] appetite multipliers.
// shape: body profile the renderer draws (round, long, flat, eel, whiskered, koi, lantern).
export const RARITY = [
  { name: 'Common', stars: 1, color: '#b8c4c9' },
  { name: 'Uncommon', stars: 2, color: '#7fd08a' },
  { name: 'Rare', stars: 3, color: '#5fb6e8' },
  { name: 'Epic', stars: 4, color: '#c792ea' },
  { name: 'Legendary', stars: 5, color: '#ffc94d' },
];

export const SPECIES = [
  { id: 'minnow', name: 'Silver Minnow', rarity: 0, kg: [0.05, 0.3], cm: [6, 14], coins: 4, fight: 0.25, shape: 'long', spots: [10, 8, 4], hours: [1, 1.2, 1, 0.5], body: '#c9d8dd', belly: '#eef6f7', fin: '#8fb3ba', stripe: '#7fa6b0', blurb: 'A flash of tin in the shallows.' },
  { id: 'perch', name: 'Sun Perch', rarity: 0, kg: [0.2, 0.9], cm: [12, 28], coins: 9, fight: 0.4, shape: 'round', spots: [9, 6, 3], hours: [1.1, 1.3, 0.9, 0.4], body: '#e8a33d', belly: '#ffe3ae', fin: '#c96f2e', stripe: '#8a5a24', blurb: 'Wears the morning on its flank.' },
  { id: 'carp', name: 'Moss Carp', rarity: 0, kg: [0.8, 3.2], cm: [25, 55], coins: 16, fight: 0.55, shape: 'round', spots: [8, 5, 2], hours: [1, 1, 1.1, 0.7], body: '#7d9b57', belly: '#d9e2b8', fin: '#5c7a3e', stripe: '#4d6834', blurb: 'Slow, heavy, and fond of lilies.' },
  { id: 'trout', name: 'Brook Trout', rarity: 1, kg: [0.4, 1.6], cm: [20, 42], coins: 22, fight: 0.65, shape: 'long', spots: [2, 10, 1], hours: [1.3, 1, 1.2, 0.5], body: '#5f8f7b', belly: '#f2e3c2', fin: '#d97b4f', stripe: '#e8e0c8', blurb: 'Cold-water sprinter, speckled rose.' },
  { id: 'catfish', name: 'Whisker Catfish', rarity: 1, kg: [1.2, 5.5], cm: [35, 80], coins: 30, fight: 0.8, shape: 'whiskered', spots: [5, 6, 6], hours: [0.7, 0.6, 1.2, 1.4], body: '#5d6d8a', belly: '#c3cbdb', fin: '#44536e', stripe: '#39465e', blurb: 'Reads the riverbed with its whiskers.' },
  { id: 'bass', name: 'Reed Bass', rarity: 1, kg: [0.7, 2.8], cm: [28, 52], coins: 34, fight: 0.85, shape: 'round', spots: [6, 7, 5], hours: [1.2, 0.9, 1.3, 0.6], body: '#4e7d4a', belly: '#e6eec9', fin: '#3a6138', stripe: '#2e4d2c', blurb: 'Ambushes from the reed shadow.' },
  { id: 'eel', name: 'Glass Eel', rarity: 2, kg: [0.3, 1.1], cm: [40, 75], coins: 48, fight: 0.7, shape: 'eel', spots: [3, 5, 7], hours: [0.5, 0.4, 1.1, 1.6], body: '#9fd8d2', belly: '#e8fbf7', fin: '#6fb8b0', stripe: '#5aa79f', blurb: 'A ribbon of river glass.' },
  { id: 'koi', name: 'Ember Koi', rarity: 2, kg: [1.0, 4.0], cm: [35, 70], coins: 65, fight: 0.75, shape: 'koi', spots: [6, 1, 3], hours: [1.2, 1.1, 1.2, 0.8], body: '#f4f0e6', belly: '#ffffff', fin: '#e86a3d', stripe: '#e86a3d', blurb: 'A pond lantern that swims.' },
  { id: 'pike', name: 'Spear Pike', rarity: 2, kg: [1.5, 6.5], cm: [50, 105], coins: 72, fight: 1.05, shape: 'long', spots: [3, 8, 2], hours: [1.3, 0.8, 1.2, 0.5], body: '#6b8f4e', belly: '#eef0d0', fin: '#4d6b36', stripe: '#dfe8b8', blurb: 'All jaw and patience.' },
  { id: 'ray', name: 'Dusk Ray', rarity: 3, kg: [2.5, 9.0], cm: [55, 110], coins: 120, fight: 1.15, shape: 'flat', spots: [0, 2, 8], hours: [0.6, 0.5, 1.4, 1.3], body: '#7a6ba8', belly: '#d9d2f2', fin: '#5d4f8a', stripe: '#a89ad6', blurb: 'Flies slow over the pier sand.' },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 3, kg: [4.0, 14.0], cm: [80, 160], coins: 150, fight: 1.3, shape: 'whiskered', spots: [1, 6, 5], hours: [0.8, 0.7, 1.1, 1.2], body: '#6e7b7a', belly: '#d5dbd4', fin: '#4f5c5b', stripe: '#394544', blurb: 'Older than the dock it haunts.' },
  { id: 'moonfish', name: 'Moonfish', rarity: 3, kg: [0.9, 2.6], cm: [30, 55], coins: 140, fight: 0.9, shape: 'round', spots: [2, 1, 7], hours: [0.4, 0.3, 1.3, 1.8], body: '#cfd9f2', belly: '#ffffff', fin: '#93a8d8', stripe: '#ffe9a8', blurb: 'Rises only when the lanterns light.' },
  { id: 'golden', name: 'Golden Carp', rarity: 4, kg: [1.5, 5.0], cm: [40, 75], coins: 300, fight: 1.0, shape: 'koi', spots: [3, 1, 2], hours: [1.4, 0.8, 1.4, 0.9], body: '#f2b93d', belly: '#ffe9ae', fin: '#d98a2e', stripe: '#fff3c9', blurb: 'The pond keeps one secret.' },
  { id: 'lantern', name: 'Lantern Leviathan', rarity: 4, kg: [6.0, 18.0], cm: [110, 190], coins: 420, fight: 1.55, shape: 'lantern', spots: [0, 0, 4], hours: [0.2, 0.1, 1.0, 1.9], body: '#3d5a73', belly: '#b8d2e2', fin: '#2c4256', stripe: '#ffd97a', blurb: 'Its lure is the pier\u2019s last light.' },
  { id: 'boot', name: 'Old Boot', rarity: 0, kg: [0.4, 0.9], cm: [26, 30], coins: 1, fight: 0.15, shape: 'boot', spots: [4, 4, 4], hours: [1, 1, 1, 1], body: '#7a5c3e', belly: '#a8845c', fin: '#5c442c', stripe: '#4a3620', blurb: 'Somebody\u2019s left foot, long retired.' },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id) || SPECIES[0]; }

// Weight the species table for a spot, an hour band, bait and cast accuracy.
export function biteWeights(spotIndex, hourBand, bait, hotspot) {
  return SPECIES.map((sp) => {
    let w = sp.spots[spotIndex] * sp.hours[hourBand];
    if (sp.id === 'boot') w *= bait.junk;
    else w *= 1 + bait.rarity * sp.rarity * 0.55;
    if (hotspot && sp.rarity >= 2) w *= 1.8;
    if (hotspot && sp.rarity === 0) w *= 0.55;
    return w;
  });
}
