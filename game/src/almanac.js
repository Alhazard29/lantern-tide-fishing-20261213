// almanac.js — the Lantern Tide field almanac: short lore for every rarity tier,
// spot, weather and hour band, plus the dry one-line commentary the journal keeper
// mutters over each catch. Pure text and tiny lookups; main.js asks, this answers.

export const RARITY_LORE = [
  {
    tier: 0,
    name: 'Common',
    title: 'The honest backbone of the basket',
    lore: 'Common fish are the pond keeping its promise: cast, wait, and something will come.',
    keeperNote: 'Never apologise for a common fish. It still chose your bait.',
    marketNote: 'Sells for pocket coins and a clear conscience.',
  },
  {
    tier: 1,
    name: 'Uncommon',
    title: 'A notch above the everyday',
    lore: 'Uncommon fish keep slightly better hours and slightly worse company.',
    keeperNote: 'The journal underlines these in pencil, not ink. Yet.',
    marketNote: 'Worth a proper lunch and a small story at the dock.',
  },
  {
    tier: 2,
    name: 'Rare',
    title: 'The water keeping secrets',
    lore: 'A rare fish is the spot admitting it has been hiding something from you.',
    keeperNote: 'Write the hour down. Rare fish remember appointments.',
    marketNote: 'Collectors pay well; grandmothers pay in soup and respect.',
  },
  {
    tier: 3,
    name: 'Epic',
    title: 'A story with fins',
    lore: 'Epic fish arrive like weather: argued about before, exaggerated after.',
    keeperNote: 'Photograph it with your eyes first. The journal can wait.',
    marketNote: 'Name your price slowly. The buyer is already nodding.',
  },
  {
    tier: 4,
    name: 'Legendary',
    title: 'The lantern story itself',
    lore: 'Legendary fish are why the pier keeps a lantern lit after dusk.',
    keeperNote: 'Some keepers release them. The almanac records, it does not judge.',
    marketNote: 'Priceless, which the market interprets as very expensive.',
  },
];

export const SPOT_LORE = [
  {
    index: 0,
    name: 'Willow Pond',
    title: 'Where every angler starts',
    lore: 'The willow leans over the pond like it is listening for gossip, and the fish oblige.',
    dawnNote: 'Morning mist makes the pond look deeper than it is; the fish know better.',
    duskNote: 'By evening the pond trades in silhouettes and small, confident splashes.',
    keeperTip: 'Cast where the willow shadow ends. Shade is a menu, not a hiding place.',
  },
  {
    index: 1,
    name: 'Heron River',
    title: 'Moving water, moving opinions',
    lore: 'The river argues with every cast and respects the ones that argue back politely.',
    dawnNote: 'A heron supervises the early shift and files complaints about your posture.',
    duskNote: 'The current slows at dusk, as if the river also wants to hear the story end.',
    keeperTip: 'Let the bobber drift a breath before you judge the spot. Rivers edit slowly.',
  },
  {
    index: 2,
    name: 'Lantern Pier',
    title: 'Fishing by borrowed light',
    lore: 'The pier lanterns were lit for boats, but the fish adopted them generations ago.',
    dawnNote: 'Nobody fishes the pier at dawn. The lanterns are still telling secrets.',
    duskNote: 'After dusk the light pools on the water and the rare ones come to read it.',
    keeperTip: 'Aim for the edge of the lantern glow, where curiosity beats caution.',
  },
];

export const WEATHER_LORE = [
  {
    key: 'clear',
    title: 'Clear skies, honest water',
    lore: 'Clear weather shows every ripple, including the ones you invented.',
    appetite: 'Fish feed steadily and judge your shadow harshly.',
  },
  {
    key: 'breeze',
    title: 'A working breeze',
    lore: 'The breeze combs the surface and carries bait scent further than you cast.',
    appetite: 'Appetites rise with the ripple; strike a touch sooner.',
  },
  {
    key: 'overcast',
    title: 'Grey lid, green water',
    lore: 'Overcast light flattens the glare and emboldens fish that fear noon.',
    appetite: 'Shy species venture out under a grey sky.',
  },
  {
    key: 'rain',
    title: 'Rain writing on the pond',
    lore: 'Rain stipples the water until every splash looks like a bite, and some are.',
    appetite: 'Surface feeders rise; patience pays double.',
  },
  {
    key: 'golden',
    title: 'The golden hour',
    lore: 'Low sun gilds the line, the bobber, and briefly, the angler.',
    appetite: 'Everything feeds before dark. Everything.',
  },
];

export const HOUR_LORE = [
  { band: 0, title: 'Early morning', lore: 'The day is unspent and the fish are still deciding who they are.' },
  { band: 1, title: 'Late morning', lore: 'Sun high enough to argue with; shade becomes strategy.' },
  { band: 2, title: 'Afternoon', lore: 'Warm water, slow thoughts, sudden decisions from below.' },
  { band: 3, title: 'Evening', lore: 'The light leans sideways and the pier starts its lantern shift.' },
  { band: 4, title: 'Dusk', lore: 'Dusk is the pond changing the subject to legends.' },
];

export const ANGLER_PROVERBS = [
  'A quiet bobber is not an empty pond; it is a negotiation.',
  'The fish you lose teaches the knot; the fish you land teaches the story.',
  'Cast where you would hide if you were lunch.',
  'Patience is just timing that has learned manners.',
  'Every hot spot was once somebody\u2019s lucky accident, repeated.',
  'The line sings before it snaps; learn the tune, ease the hand.',
  'A journal entry weighs nothing and keeps forever.',
  'Weather is the pond\u2019s mood ring; read it before you blame the bait.',
  'The best rod is the one already in your hands at dusk.',
  'Small fish, honest coins, long day: a fair trade.',
  'Strike at the plunge, not at the gossip of nibbles.',
  'The lantern does not attract fish; it attracts the brave ones.',
];

const CATCH_REMARKS = [
  'Into the journal it goes, with the hour underlined.',
  'The basket approves. The willow pretends not to watch.',
  'A clean catch. The keeper nods once, which is applause.',
  'Weight noted, pride noted, exaggeration postponed.',
  'That one fought like it had read the almanac too.',
  'The bobber rests. The story starts.',
  'Coins counted twice, just for the pleasure of it.',
  'Somewhere, a heron updates its opinion of you.',
  'The line held, the hands remembered, the fish agreed.',
  'A fine entry. The margin gets a small star.',
];

const RECORD_REMARKS = [
  'A new personal best — the journal page gets a ribbon.',
  'Heavier than the last legend you told. Update the legend.',
  'The keeper writes this one in ink, slowly, enjoying it.',
];

const NEW_SPECIES_REMARKS = [
  'A new species for the journal. The almanac grows a page.',
  'First of its kind in your basket. Name the day after it.',
  'The journal keeper sits up straighter. New ink required.',
];

function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function rarityLore(rarity) {
  const tier = Math.max(0, Math.min(RARITY_LORE.length - 1, rarity | 0));
  return RARITY_LORE[tier];
}

export function spotLore(spotIndex) {
  const index = Math.max(0, Math.min(SPOT_LORE.length - 1, spotIndex | 0));
  return SPOT_LORE[index];
}

export function weatherLore(weatherName) {
  const key = String(weatherName || '').toLowerCase();
  for (const entry of WEATHER_LORE) {
    if (key.indexOf(entry.key) !== -1) return entry;
  }
  return WEATHER_LORE[0];
}

export function hourLore(band) {
  const index = Math.max(0, Math.min(HOUR_LORE.length - 1, band | 0));
  return HOUR_LORE[index];
}

export function proverbFor(seedText) {
  return ANGLER_PROVERBS[hashText(String(seedText)) % ANGLER_PROVERBS.length];
}

export function catchRemark(catchRecord, flags) {
  const speciesId = catchRecord && catchRecord.species ? catchRecord.species.id : 'fish';
  const seed = speciesId + ':' + Math.round((catchRecord.kg || 0) * 100);
  if (flags && flags.newSpecies) {
    return NEW_SPECIES_REMARKS[hashText(seed) % NEW_SPECIES_REMARKS.length];
  }
  if (flags && flags.record) {
    return RECORD_REMARKS[hashText(seed) % RECORD_REMARKS.length];
  }
  return CATCH_REMARKS[hashText(seed) % CATCH_REMARKS.length];
}

export function journalFootnote(journalCount, totalSpecies) {
  const total = totalSpecies || 15;
  if (journalCount <= 0) return 'The journal is blank, which is just a promise with pages.';
  if (journalCount < 6) return 'Early pages: ' + journalCount + ' of ' + total + ' species recorded.';
  if (journalCount < 11) return 'A respectable journal: ' + journalCount + ' of ' + total + ' species recorded.';
  if (journalCount < total) return 'Nearly complete: ' + journalCount + ' of ' + total + ' species. The last ones hide well.';
  return 'Complete almanac: every species recorded. The keeper retires the pencil.';
}

export function spotBriefing(spotIndex, band, weatherName) {
  const spot = spotLore(spotIndex);
  const hour = hourLore(band);
  const weather = weatherLore(weatherName);
  return spot.name + ' — ' + spot.title + '. ' + hour.title + ': ' + weather.appetite;
}

export const TECHNIQUE_NOTES = [
  {
    id: 'charge-cast',
    name: 'The Charge Cast',
    steps: 'Hold to charge, release to send the bobber arcing toward the marked water.',
    keeperTip: 'Full power is a suggestion, not a virtue; the hot spot rewards aim.',
    commonMistake: 'Releasing at the top of the meter every time and blaming the wind.',
  },
  {
    id: 'nibble-reading',
    name: 'Reading Nibbles',
    steps: 'Small dips are gossip; the plunge is the sentence. Strike on the plunge.',
    keeperTip: 'Count the telegraphs. Two nibbles, then commitment, is the pond\u2019s rhythm.',
    commonMistake: 'Striking at the first dip and educating the fish for free.',
  },
  {
    id: 'tension-needle',
    name: 'The Tension Needle',
    steps: 'Reel to gain line, ease off when the needle reddens, never let it fall slack.',
    keeperTip: 'The needle is a conversation: pressure, pause, pressure, pause.',
    commonMistake: 'Holding reel through the red and donating bait to the river.',
  },
  {
    id: 'the-run',
    name: 'Surviving the Run',
    steps: 'When a hooked fish runs, give line and keep the angle low and steady.',
    keeperTip: 'A run ends; a snapped line is forever. Trade distance for time.',
    commonMistake: 'Winding against a run until something expensive gives way.',
  },
  {
    id: 'the-jump',
    name: 'The Jump',
    steps: 'A jumping fish shakes its head at the top of the arc; soften, then recover.',
    keeperTip: 'Dip the rod tip as it leaves the water and lift as it lands.',
    commonMistake: 'Keeping full tension through the jump and pulling the hook free.',
  },
  {
    id: 'hotspot-discipline',
    name: 'Hot Spot Discipline',
    steps: 'Land inside the marked water and rare fish take notice of the splash.',
    keeperTip: 'Trim your aim with the arrow keys; small corrections, big visitors.',
    commonMistake: 'Casting past the mark all day because further feels braver.',
  },
  {
    id: 'tournament-pace',
    name: 'Tournament Pace',
    steps: 'Ninety seconds: short casts, fast strikes, no admiring the catch card.',
    keeperTip: 'In a rush, common fish at speed beat legends at leisure.',
    commonMistake: 'Spending the tournament on one epic argument with a heavy fish.',
  },
];

export const TACKLE_LORE = [
  {
    kind: 'rod',
    title: 'Rods remember hands',
    lore: 'A better rod does not catch fish; it forgives the angler who almost did.',
    upgradeNote: 'Reach first, then forgiveness, then the quiet confidence of carbon.',
  },
  {
    kind: 'bait',
    title: 'Bait is an invitation',
    lore: 'Every bait is a rumour spread underwater about a meal worth travelling for.',
    upgradeNote: 'Richer bait shortens the wait and lengthens the guest list.',
  },
  {
    kind: 'line',
    title: 'Line is a promise',
    lore: 'The line is the thinnest part of the plan and the part the fish tests first.',
    upgradeNote: 'Stronger line buys seconds in the red, and seconds land legends.',
  },
];

export const SEASON_NOTES = [
  { name: 'First thaw', note: 'Cold water, slow fish, honest strikes. Dress warmer than the heron.' },
  { name: 'Willow shade', note: 'The pond\u2019s shadow is a dining room; cast to its edge at noon.' },
  { name: 'River rise', note: 'High water moves the hot spots and the heron\u2019s opinions alike.' },
  { name: 'Lantern festival', note: 'Extra lanterns on the pier; rare fish attend out of vanity.' },
  { name: 'Harvest dusk', note: 'Long evenings, full baskets, and the keeper chalking overtime.' },
  { name: 'First frost', note: 'Thin ice at the margins; the deep spots keep the last secrets.' },
];

export function techniqueById(id) {
  for (const technique of TECHNIQUE_NOTES) {
    if (technique.id === id) return technique;
  }
  return TECHNIQUE_NOTES[0];
}

export function tackleLore(kind) {
  for (const entry of TACKLE_LORE) {
    if (entry.kind === kind) return entry;
  }
  return TACKLE_LORE[0];
}

export function seasonNote(seedText) {
  return SEASON_NOTES[hashText(String(seedText)) % SEASON_NOTES.length];
}

export function rarityBadge(rarity) {
  const lore = rarityLore(rarity);
  return lore.name + ' — ' + lore.title;
}
