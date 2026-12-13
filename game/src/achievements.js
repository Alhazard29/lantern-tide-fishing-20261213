// achievements.js — Lantern Tide's achievement ledger: twenty-four small honours that
// remember how the day went, from the first nibble to the lantern-lit last cast.
// The tracker is pure state plus rules; main.js feeds it catch and day events and
// shows whatever it unlocks. Nothing here touches the canvas or the clock.

export const ACHIEVEMENTS = [
  { id: 'first-cast', name: 'First Cast', hint: 'Land a cast anywhere', tier: 'bronze',
    test: (s) => s.casts >= 1 },
  { id: 'first-fish', name: 'First Fish', hint: 'Catch your first fish', tier: 'bronze',
    test: (s) => s.catches >= 1 },
  { id: 'warm-hands', name: 'Warm Hands', hint: 'Catch 5 fish in a day', tier: 'bronze',
    test: (s) => s.catches >= 5 },
  { id: 'steady-angler', name: 'Steady Angler', hint: 'Catch 12 fish in a day', tier: 'silver',
    test: (s) => s.catches >= 12 },
  { id: 'full-basket', name: 'Full Basket', hint: 'Catch 25 fish in a day', tier: 'gold',
    test: (s) => s.catches >= 25 },
  { id: 'hotspot-reader', name: 'Hotspot Reader', hint: 'Land 3 casts in a hot spot', tier: 'bronze',
    test: (s) => s.hotspotCasts >= 3 },
  { id: 'hotspot-regular', name: 'Hotspot Regular', hint: 'Land 10 casts in a hot spot', tier: 'silver',
    test: (s) => s.hotspotCasts >= 10 },
  { id: 'perfect-strike', name: 'Perfect Strike', hint: 'Hook a fish with a perfect strike', tier: 'bronze',
    test: (s) => s.perfectStrikes >= 1 },
  { id: 'quick-hands', name: 'Quick Hands', hint: 'Land 5 perfect strikes', tier: 'silver',
    test: (s) => s.perfectStrikes >= 5 },
  { id: 'rare-find', name: 'Rare Find', hint: 'Catch a rare fish', tier: 'bronze',
    test: (s) => s.bestRarity >= 2 },
  { id: 'epic-find', name: 'Epic Find', hint: 'Catch an epic fish', tier: 'silver',
    test: (s) => s.bestRarity >= 3 },
  { id: 'legendary-find', name: 'Legendary Find', hint: 'Catch a legendary fish', tier: 'gold',
    test: (s) => s.bestRarity >= 4 },
  { id: 'heavy-lifter', name: 'Heavy Lifter', hint: 'Catch a fish over 3 kg', tier: 'bronze',
    test: (s) => s.heaviestKg >= 3 },
  { id: 'dockside-legend', name: 'Dockside Legend', hint: 'Catch a fish over 8 kg', tier: 'gold',
    test: (s) => s.heaviestKg >= 8 },
  { id: 'journal-keeper', name: 'Journal Keeper', hint: 'Record 6 species in the journal', tier: 'bronze',
    test: (s) => s.speciesSeen >= 6 },
  { id: 'naturalist', name: 'Naturalist', hint: 'Record 11 species in the journal', tier: 'silver',
    test: (s) => s.speciesSeen >= 11 },
  { id: 'complete-almanac', name: 'Complete Almanac', hint: 'Record every species in the journal', tier: 'gold',
    test: (s) => s.speciesSeen >= 15 },
  { id: 'quest-done', name: 'Catch of the Day', hint: 'Complete the daily quest', tier: 'silver',
    test: (s) => s.questsDone >= 1 },
  { id: 'tournament-entry', name: 'Tournament Entry', hint: 'Score in the 90-second tournament', tier: 'bronze',
    test: (s) => s.tournamentCatches >= 1 },
  { id: 'tournament-rush', name: 'Tournament Rush', hint: 'Catch 4 fish in one tournament', tier: 'silver',
    test: (s) => s.bestTournament >= 4 },
  { id: 'three-shores', name: 'Three Shores', hint: 'Catch a fish at every spot', tier: 'silver',
    test: (s) => s.spotsCaught >= 3 },
  { id: 'all-weathers', name: 'All Weathers', hint: 'Catch a fish in three kinds of weather', tier: 'silver',
    test: (s) => s.weathersCaught >= 3 },
  { id: 'lantern-hour', name: 'Lantern Hour', hint: 'Catch a fish at the pier after dusk', tier: 'bronze',
    test: (s) => s.duskPierCatches >= 1 },
  { id: 'level-five', name: 'Respected by Fish', hint: 'Reach level 5', tier: 'gold',
    test: (s) => s.level >= 5 },
];

export const TIER_POINTS = { bronze: 10, silver: 25, gold: 60 };

export function createTracker() {
  return {
    casts: 0,
    hotspotCasts: 0,
    catches: 0,
    perfectStrikes: 0,
    bestRarity: -1,
    heaviestKg: 0,
    speciesSeen: 0,
    questsDone: 0,
    tournamentCatches: 0,
    tournamentRun: 0,
    bestTournament: 0,
    spotsCaughtSet: {},
    spotsCaught: 0,
    weathersCaughtSet: {},
    weathersCaught: 0,
    duskPierCatches: 0,
    level: 1,
    coinsEarned: 0,
    snapped: 0,
    escaped: 0,
    unlocked: {},
    unlockOrder: [],
  };
}

function refreshDerived(tracker) {
  tracker.spotsCaught = Object.keys(tracker.spotsCaughtSet).length;
  tracker.weathersCaught = Object.keys(tracker.weathersCaughtSet).length;
  tracker.bestTournament = Math.max(tracker.bestTournament, tracker.tournamentRun);
}

export function evaluate(tracker) {
  refreshDerived(tracker);
  const fresh = [];
  for (const achievement of ACHIEVEMENTS) {
    if (tracker.unlocked[achievement.id]) continue;
    let earned = false;
    try {
      earned = achievement.test(tracker) === true;
    } catch (err) {
      earned = false;
    }
    if (earned) {
      tracker.unlocked[achievement.id] = true;
      tracker.unlockOrder.push(achievement.id);
      fresh.push(achievement);
    }
  }
  return fresh;
}

export function recordCast(tracker, inHotspot) {
  tracker.casts += 1;
  if (inHotspot) tracker.hotspotCasts += 1;
  return evaluate(tracker);
}

export function recordStrike(tracker, quality) {
  if (quality >= 1) tracker.perfectStrikes += 1;
  return evaluate(tracker);
}

export function recordCatch(tracker, catchRecord, context) {
  tracker.catches += 1;
  tracker.coinsEarned += catchRecord.coins || 0;
  const rarity = catchRecord.species && typeof catchRecord.species.rarity === 'number'
    ? catchRecord.species.rarity
    : 0;
  tracker.bestRarity = Math.max(tracker.bestRarity, rarity);
  tracker.heaviestKg = Math.max(tracker.heaviestKg, catchRecord.kg || 0);
  if (context) {
    if (typeof context.journalCount === 'number') {
      tracker.speciesSeen = Math.max(tracker.speciesSeen, context.journalCount);
    }
    if (typeof context.spotIndex === 'number') {
      tracker.spotsCaughtSet[context.spotIndex] = true;
    }
    if (context.weatherName) {
      tracker.weathersCaughtSet[context.weatherName] = true;
    }
    if (context.spotIndex === 2 && typeof context.hour === 'number' && context.hour >= 17.5) {
      tracker.duskPierCatches += 1;
    }
    if (context.inTournament) {
      tracker.tournamentCatches += 1;
      tracker.tournamentRun += 1;
    }
    if (typeof context.level === 'number') {
      tracker.level = Math.max(tracker.level, context.level);
    }
  }
  return evaluate(tracker);
}

export function recordQuest(tracker) {
  tracker.questsDone += 1;
  return evaluate(tracker);
}

export function recordTournamentEnd(tracker) {
  refreshDerived(tracker);
  tracker.tournamentRun = 0;
  return evaluate(tracker);
}

export function recordLoss(tracker, result) {
  if (result === 'snapped') tracker.snapped += 1;
  if (result === 'escaped') tracker.escaped += 1;
  return evaluate(tracker);
}

export function recordLevel(tracker, level) {
  tracker.level = Math.max(tracker.level, level || 1);
  return evaluate(tracker);
}

export function achievementById(id) {
  for (const achievement of ACHIEVEMENTS) {
    if (achievement.id === id) return achievement;
  }
  return null;
}

export function unlockedCount(tracker) {
  return tracker.unlockOrder.length;
}

export function totalPoints(tracker) {
  let points = 0;
  for (const id of tracker.unlockOrder) {
    const achievement = achievementById(id);
    if (achievement) points += TIER_POINTS[achievement.tier] || 0;
  }
  return points;
}

export function nextGoals(tracker, limit) {
  const goals = [];
  for (const achievement of ACHIEVEMENTS) {
    if (tracker.unlocked[achievement.id]) continue;
    goals.push(achievement);
    if (goals.length >= (limit || 3)) break;
  }
  return goals;
}

export function toastText(achievement) {
  const medal = achievement.tier === 'gold' ? 'Gold' : achievement.tier === 'silver' ? 'Silver' : 'Bronze';
  return 'Achievement (' + medal + '): ' + achievement.name + ' — ' + achievement.hint + '.';
}

export function summaryLine(tracker) {
  const done = unlockedCount(tracker);
  const total = ACHIEVEMENTS.length;
  const points = totalPoints(tracker);
  if (done === 0) return 'No achievements yet — the first cast is waiting.';
  if (done === total) return 'Every achievement earned (' + points + ' points). The tide salutes you.';
  return done + ' of ' + total + ' achievements (' + points + ' points).';
}

export function progressRows(tracker) {
  return ACHIEVEMENTS.map((achievement) => ({
    id: achievement.id,
    name: achievement.name,
    hint: achievement.hint,
    tier: achievement.tier,
    points: TIER_POINTS[achievement.tier] || 0,
    done: tracker.unlocked[achievement.id] === true,
  }));
}

export function tierBreakdown(tracker) {
  const breakdown = { bronze: { done: 0, total: 0 }, silver: { done: 0, total: 0 }, gold: { done: 0, total: 0 } };
  for (const achievement of ACHIEVEMENTS) {
    const bucket = breakdown[achievement.tier];
    if (!bucket) continue;
    bucket.total += 1;
    if (tracker.unlocked[achievement.id]) bucket.done += 1;
  }
  return breakdown;
}

export function dayReport(tracker) {
  const lines = [];
  lines.push('Casts landed: ' + tracker.casts + ' (' + tracker.hotspotCasts + ' in a hot spot)');
  lines.push('Fish caught: ' + tracker.catches + ', heaviest ' + tracker.heaviestKg.toFixed(2) + ' kg');
  lines.push('Species in the journal: ' + tracker.speciesSeen + ' of 15');
  lines.push('Coins earned from catches: ' + tracker.coinsEarned);
  lines.push('Lines snapped: ' + tracker.snapped + ', fish escaped: ' + tracker.escaped);
  lines.push(summaryLine(tracker));
  return lines;
}
