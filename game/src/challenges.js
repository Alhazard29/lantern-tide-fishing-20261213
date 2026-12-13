// challenges.js — Lantern Tide's daily challenges: three small errands the keeper
// chalks on the pier board each morning, drawn deterministically from the day seed
// so every angler sees the same board. main.js feeds catches in; finishing an
// errand pays coins and a line of keeper approval.

export const CHALLENGE_POOL = [
  { id: 'pond-patrol', name: 'Pond Patrol', goal: 3, reward: 30,
    brief: 'Catch 3 fish at Willow Pond', match: (c, ctx) => ctx.spotIndex === 0 },
  { id: 'river-runner', name: 'River Runner', goal: 3, reward: 35,
    brief: 'Catch 3 fish at Heron River', match: (c, ctx) => ctx.spotIndex === 1 },
  { id: 'lantern-watch', name: 'Lantern Watch', goal: 2, reward: 45,
    brief: 'Catch 2 fish at Lantern Pier', match: (c, ctx) => ctx.spotIndex === 2 },
  { id: 'heavy-basket', name: 'Heavy Basket', goal: 2, reward: 40,
    brief: 'Catch 2 fish over 2 kg', match: (c) => c.kg >= 2 },
  { id: 'trophy-hunter', name: 'Trophy Hunter', goal: 1, reward: 60,
    brief: 'Catch 1 fish over 5 kg', match: (c) => c.kg >= 5 },
  { id: 'rare-air', name: 'Rare Air', goal: 1, reward: 50,
    brief: 'Catch 1 rare or better fish', match: (c) => c.species.rarity >= 2 },
  { id: 'epic-errand', name: 'Epic Errand', goal: 1, reward: 90,
    brief: 'Catch 1 epic or better fish', match: (c) => c.species.rarity >= 3 },
  { id: 'small-fry', name: 'Small Fry Society', goal: 4, reward: 25,
    brief: 'Catch 4 fish under 1 kg', match: (c) => c.kg < 1 },
  { id: 'coin-collector', name: 'Coin Collector', goal: 150, reward: 40,
    brief: 'Earn 150 coins from catches', match: null, measure: (c) => c.coins },
  { id: 'rich-haul', name: 'Rich Haul', goal: 400, reward: 80,
    brief: 'Earn 400 coins from catches', match: null, measure: (c) => c.coins },
  { id: 'morning-shift', name: 'Morning Shift', goal: 2, reward: 30,
    brief: 'Catch 2 fish before noon', match: (c, ctx) => ctx.hour < 12 },
  { id: 'evening-shift', name: 'Evening Shift', goal: 2, reward: 35,
    brief: 'Catch 2 fish after 17:00', match: (c, ctx) => ctx.hour >= 17 },
  { id: 'variety-pack', name: 'Variety Pack', goal: 4, reward: 55,
    brief: 'Catch 4 different species', match: null, distinctSpecies: true },
  { id: 'hotspot-harvest', name: 'Hotspot Harvest', goal: 2, reward: 45,
    brief: 'Catch 2 fish from a hot spot cast', match: (c, ctx) => ctx.fromHotspot === true },
  { id: 'tournament-star', name: 'Tournament Star', goal: 3, reward: 50,
    brief: 'Catch 3 fish in the tournament', match: (c, ctx) => ctx.inTournament === true },
  { id: 'steady-hand', name: 'Steady Hand', goal: 5, reward: 40,
    brief: 'Catch 5 fish without a snap or escape between', match: null, streak: true },
];

const KEEPER_APPROVAL = [
  'The keeper chalks a tick and pretends not to smile.',
  'Board updated. The heron witnessed it, which makes it official.',
  'Errand done. The lanterns burn a little prouder tonight.',
  'The keeper pays up and adds your name in smaller, neater letters.',
  'Done and dusted. Somewhere, a fish tells the others about you.',
];

function hashSeed(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash >>> 0;
}

export function boardForDay(dayKey) {
  const pool = CHALLENGE_POOL.slice();
  let state = hashSeed('lantern-tide:' + String(dayKey));
  const drawn = [];
  while (drawn.length < 3 && pool.length > 0) {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    const index = state % pool.length;
    drawn.push(pool.splice(index, 1)[0]);
  }
  return drawn;
}

export function createBoard(dayKey) {
  return {
    dayKey: String(dayKey),
    entries: boardForDay(dayKey).map((challenge) => ({
      challenge,
      progress: 0,
      done: false,
      speciesSeen: {},
      streak: 0,
    })),
    paidOut: 0,
  };
}

function entryProgress(entry, catchRecord, context) {
  const challenge = entry.challenge;
  if (challenge.distinctSpecies) {
    entry.speciesSeen[catchRecord.species.id] = true;
    return Object.keys(entry.speciesSeen).length;
  }
  if (challenge.streak) {
    entry.streak += 1;
    return entry.streak;
  }
  if (typeof challenge.measure === 'function') {
    return entry.progress + challenge.measure(catchRecord);
  }
  if (typeof challenge.match === 'function' && challenge.match(catchRecord, context)) {
    return entry.progress + 1;
  }
  return entry.progress;
}

export function recordBoardCatch(board, catchRecord, context) {
  const finished = [];
  for (const entry of board.entries) {
    if (entry.done) continue;
    entry.progress = entryProgress(entry, catchRecord, context || {});
    if (entry.progress >= entry.challenge.goal) {
      entry.done = true;
      board.paidOut += entry.challenge.reward;
      finished.push(entry.challenge);
    }
  }
  return finished;
}

export function recordBoardLoss(board) {
  for (const entry of board.entries) {
    if (entry.challenge.streak && !entry.done) {
      entry.streak = 0;
      entry.progress = 0;
    }
  }
}

export function boardLines(board) {
  return board.entries.map((entry) => {
    const mark = entry.done ? '[x]' : '[ ]';
    const shown = Math.min(entry.progress, entry.challenge.goal);
    return mark + ' ' + entry.challenge.name + ': ' + entry.challenge.brief
      + ' (' + shown + '/' + entry.challenge.goal + ', ' + entry.challenge.reward + ' coins)';
  });
}

export function boardComplete(board) {
  return board.entries.every((entry) => entry.done);
}

export function approvalLine(challenge) {
  const index = hashSeed(challenge.id) % KEEPER_APPROVAL.length;
  return 'Challenge done: ' + challenge.name + ' (+' + challenge.reward + ' coins). '
    + KEEPER_APPROVAL[index];
}

export function boardSummary(board) {
  const done = board.entries.filter((entry) => entry.done).length;
  if (done === 0) return 'The pier board waits: three errands, chalk still fresh.';
  if (done < board.entries.length) {
    return done + ' of ' + board.entries.length + ' board errands done (' + board.paidOut + ' coins paid).';
  }
  return 'Board cleared (' + board.paidOut + ' coins paid). The keeper chalks tomorrow\u2019s early.';
}
