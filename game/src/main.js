// main.js — Lantern Tide game loop and state machine: title, cast, wait, strike, fight, catch.
// Also the ?demo=1 autoplay angler and the ?shot= posed states used for screenshots.
import { makeRng, seedFromQuery, rngRange } from './rng.js';
import { SPECIES, speciesById } from './species.js';
import { SPOTS, WEATHERS, RODS, BAITS, LINES, hourBand } from './spots.js';
import { WATER_Y, ANGLER_X, CAST_MIN_X, CAST_MAX_X, castLanding, isHotspot, planBite, rollSpecies, rollCatch, startFight, stepFight } from './mechanics.js';
import { drawScenery, drawAngler, drawBobber, drawLine, drawFish, rr, text } from './render.js';
import { drawTopBar, drawPrompt, drawPowerMeter, drawTension, drawCatchCard, drawJournal, drawShop, drawTitle, drawBanner } from './hud.js';
import { sfx, setMuted, unlockAudio } from './audio.js';
import { createTracker, recordCast, recordStrike, recordCatch, recordQuest, recordLoss, recordLevel, toastText, summaryLine } from './achievements.js';
import { catchRemark, spotBriefing, journalFootnote } from './almanac.js';
import { createBoard, recordBoardCatch, recordBoardLoss, approvalLine, boardSummary } from './challenges.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const rng = makeRng(seedFromQuery());
const DEMO = params.get('demo') === '1';
const SHOT = params.get('shot');

const g = {
  phase: 'title', t: 0, spotIndex: 0, hour: 7.2, band: 0, weather: WEATHERS[0], weatherT: 70,
  coins: 40, level: 1, xp: 0, xpNext: 40, caughtToday: 0, dayWorth: 0,
  rodIndex: 0, baitIndex: 0, lineIndex: 0,
  journal: {}, journalCount: 0, quest: null, tournament: 0, tourneyScore: 0,
  power: 0, powerDir: 1, aimTrim: 0, castX: 760, bobber: null, plan: null, waitT: 0, biteT: 0,
  fight: null, hooked: null, lastCatch: null, banner: null, bannerT: 0,
  overlay: null, paused: false, muted: false, holding: false, reelTickT: 0,
  particles: [], ripples: [], shadows: [], shopButtons: [], demoT: 0, demoCatches: 0,
  message: '', messageT: 0, castAnim: 0, newSpecies: false, record: false, questBonus: false,
};
g.quest = { species: SPECIES[3 + Math.floor(rng() * 6)], done: false };
g.achievements = createTracker();
g.board = createBoard('lantern-tide-day');
g.lastRemark = '';
for (let i = 0; i < 6; i++) g.shadows.push({ x: rngRange(rng, 420, 1180), y: WATER_Y + rngRange(rng, 60, 240), v: rngRange(rng, 12, 34) * (rng() < 0.5 ? -1 : 1), size: rngRange(rng, 46, 96), sp: SPECIES[Math.floor(rng() * 10)] });

const rod = () => RODS[g.rodIndex], bait = () => BAITS[g.baitIndex], line = () => LINES[g.lineIndex];
const spot = () => SPOTS[g.spotIndex];

function splash(x, y, n, color) {
  for (let i = 0; i < n; i++) g.particles.push({ x, y, vx: rngRange(rng, -90, 90), vy: rngRange(rng, -190, -40), life: rngRange(rng, 0.35, 0.8), r: rngRange(rng, 2, 5), color: color || 'rgba(230,248,255,.9)' });
  g.ripples.push({ x, y: WATER_Y + 5, r: 6, life: 1 });
}
function say(msg) { g.message = msg; g.messageT = 2.6; }

function startCharge() {
  if (g.phase !== 'idle') return;
  g.phase = 'charging'; g.power = 0; g.powerDir = 1;
}
function releaseCast() {
  if (g.phase !== 'charging') return;
  g.castX = Math.max(CAST_MIN_X, Math.min(CAST_MAX_X, castLanding(g.power, rod()) + g.aimTrim));
  g.phase = 'flying'; g.castAnim = 0;
  g.bobber = { x: ANGLER_X + 240, y: WATER_Y - 210, vx: (g.castX - (ANGLER_X + 240)) / 0.85, vy: -260, t: 0 };
  sfx.cast();
}
function landBobber() {
  g.phase = 'waiting'; g.waitT = 0;
  g.plan = planBite(rng, bait(), g.weather, isHotspot(g.castX, spot()));
  g.bobber = { x: g.castX, y: WATER_Y + 2, dip: 0 };
  splash(g.castX, WATER_Y, isHotspot(g.castX, spot()) ? 22 : 14);
  sfx.splash(false);
  const castUnlocks = recordCast(g.achievements, isHotspot(g.castX, spot()));
  if (castUnlocks.length > 0) say(toastText(castUnlocks[0]));
  else if (isHotspot(g.castX, spot())) say('Right in the ' + spot().hotspot.label + '! Rare fish notice that.');
}
function strike() {
  if (g.phase === 'waiting') { say('Too soon — that was only a nibble.'); g.phase = 'idle'; g.bobber = null; return; }
  if (g.phase !== 'bite') return;
  const react = g.biteT;
  const quality = react < 0.32 ? 1 : react < 0.62 ? 0.7 : 0.4;
  const species = rollSpecies(rng, g.spotIndex, g.band, bait(), isHotspot(g.castX, spot()));
  g.hooked = rollCatch(rng, species, quality);
  recordStrike(g.achievements, quality);
  const dist = Math.max(4, (g.castX - ANGLER_X) / 46);
  g.fight = startFight(rng, species, g.hooked.kg, dist);
  g.phase = 'fighting';
  splash(g.castX, WATER_Y, 26);
  sfx.strike();
  say(quality === 1 ? 'Perfect strike!' : quality === 0.7 ? 'Hooked!' : 'Just barely hooked…');
}
function endFight(result) {
  const c = g.hooked;
  if (result === 'caught') {
    g.caughtToday++; g.dayWorth += c.coins; g.coins += c.coins;
    if (g.tournament > 0) g.tourneyScore += c.coins;
    g.xp += c.xp;
    while (g.xp >= g.xpNext) { g.xp -= g.xpNext; g.level++; g.xpNext = 40 * g.level; say('Level ' + g.level + '! The fish respect you now.'); }
    const rec = g.journal[c.species.id];
    g.newSpecies = !rec;
    g.record = !rec || c.kg > rec.best;
    g.journal[c.species.id] = { count: (rec ? rec.count : 0) + 1, best: Math.max(rec ? rec.best : 0, c.kg) };
    g.journalCount = Object.keys(g.journal).length;
    g.questBonus = !g.quest.done && c.species.id === g.quest.species.id;
    if (g.questBonus) { g.quest.done = true; g.coins += 80; g.dayWorth += 80; sfx.quest(); }
    let unlocks = recordCatch(g.achievements, c, {
      journalCount: g.journalCount,
      spotIndex: g.spotIndex,
      weatherName: (g.weather && (g.weather.name || g.weather.label)) || '',
      hour: g.hour,
      inTournament: g.tournament > 0,
      level: g.level,
    });
    if (g.questBonus) unlocks = unlocks.concat(recordQuest(g.achievements));
    unlocks = unlocks.concat(recordLevel(g.achievements, g.level));
    const boardDone = recordBoardCatch(g.board, c, {
      spotIndex: g.spotIndex,
      hour: g.hour,
      inTournament: g.tournament > 0,
      fromHotspot: isHotspot(g.castX, spot()),
    });
    for (const challenge of boardDone) {
      g.coins += challenge.reward;
      g.dayWorth += challenge.reward;
    }
    g.lastRemark = catchRemark(c, { newSpecies: g.newSpecies, record: g.record });
    if (boardDone.length > 0) say(approvalLine(boardDone[0]) + ' ' + boardSummary(g.board));
    else if (unlocks.length > 0) say(toastText(unlocks[0]) + ' ' + summaryLine(g.achievements));
    else if (g.newSpecies || g.record) say(g.lastRemark + ' ' + journalFootnote(g.journalCount, SPECIES.length));
    g.lastCatch = c; g.phase = 'caught'; g.bannerT = 0;
    splash(ANGLER_X + 150, WATER_Y, 34);
    sfx.catchJingle(c.species.rarity); sfx.coin();
  } else {
    g.banner = result === 'snapped'
      ? { title: 'The line snapped!', sub: c.species.name + ' keeps your ' + bait().name.toLowerCase() + '. Ease off in the red.' }
      : { title: 'It shook free…', sub: c.species.name + ' slipped the hook. Keep the line taut, not slack.' };
    g.phase = 'banner'; g.bannerT = 2.4;
    recordLoss(g.achievements, result);
    recordBoardLoss(g.board);
    if (result === 'snapped') sfx.snap(); else sfx.escape();
  }
  g.fight = null; g.bobber = null;
}
function switchSpot(i) {
  if (g.phase === 'fighting' || g.phase === 'bite') return;
  g.spotIndex = i; g.phase = 'idle'; g.bobber = null;
  if (i === 2 && g.hour < 17) g.hour = 18.4;
  if (i === 0 && g.hour >= 19.5) g.hour = 7.2;
  say(spotBriefing(g.spotIndex, g.band, (g.weather && (g.weather.name || g.weather.label)) || '')
    + ' Hot spot: the ' + spot().hotspot.label + '.');
  sfx.click();
}
function buyOrEquip(kind, index) {
  const table = kind === 'rod' ? RODS : kind === 'bait' ? BAITS : LINES;
  const ownedKey = kind === 'rod' ? 'rodIndex' : kind === 'bait' ? 'baitIndex' : 'lineIndex';
  const item = table[index];
  if (index <= g[ownedKey]) { g[ownedKey] = index; sfx.click(); return; }
  if (index !== g[ownedKey] + 1) { say('Buy the ' + table[g[ownedKey] + 1].name + ' first.'); sfx.denied(); return; }
  if (g.coins < item.price) { say('Not enough coins for the ' + item.name + ' yet.'); sfx.denied(); return; }
  g.coins -= item.price; g[ownedKey] = index; sfx.buy();
  say(item.name + ' equipped! ' + item.note);
}

// ---------------------------------------------------------------- input
function press() {
  if (g.paused) { g.paused = false; return; }
  if (g.overlay) { if (g.overlay === 'journal') g.overlay = null; return; }
  if (g.phase === 'title') { g.phase = 'idle'; say('Hold to charge your cast — aim for the ' + spot().hotspot.label + '.'); return; }
  if (g.phase === 'caught' || g.phase === 'banner') { g.phase = 'idle'; return; }
  if (g.phase === 'idle') startCharge();
  else if (g.phase === 'waiting' || g.phase === 'bite') strike();
  g.holding = true;
}
function release() {
  g.holding = false;
  if (g.phase === 'charging') releaseCast();
}
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * 1280 / r.width, my = (e.clientY - r.top) * 800 / r.height;
  if (g.overlay === 'shop') {
    const b = g.shopButtons.find((b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
    if (b) buyOrEquip(b.kind, b.index); else g.overlay = null;
    return;
  }
  if (g.overlay === 'journal') { g.overlay = null; return; }
  press();
});
window.addEventListener('pointerup', release);
window.addEventListener('keydown', (e) => {
  unlockAudio();
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); press(); }
  else if (k === '1' || k === '2' || k === '3') switchSpot(Number(k) - 1);
  else if (k === 'j') g.overlay = g.overlay === 'journal' ? null : 'journal';
  else if (k === 'b') g.overlay = g.overlay === 'shop' ? null : 'shop';
  else if (k === 'p') g.paused = !g.paused;
  else if (k === 'm') { g.muted = !g.muted; setMuted(g.muted); }
  else if (k === 'h') { if (g.phase === 'idle') g.phase = 'title'; }
  else if (k === 't' && g.tournament <= 0 && g.phase !== 'fighting') { g.tournament = 90; g.tourneyScore = 0; say('Tournament! 90 seconds — every coin counts.'); sfx.quest(); }
  else if (k === 'arrowleft') g.aimTrim = Math.max(-90, g.aimTrim - 18);
  else if (k === 'arrowright') g.aimTrim = Math.min(90, g.aimTrim + 18);
});
window.addEventListener('keyup', (e) => { if (e.key === ' ') release(); });

// ---------------------------------------------------------------- demo angler
function demoStep(dt) {
  g.demoT -= dt;
  if (g.demoT > 0) return;
  if (g.phase === 'title') { press(); g.demoT = 0.6; }
  else if (g.phase === 'idle') {
    if (g.demoCatches > 0 && g.demoCatches % 3 === 0) { switchSpot((g.spotIndex + 1) % 3); g.demoCatches++; }
    g.aimTrim = 0; press(); g.demoT = 0.55 + rng() * 0.5;
  } else if (g.phase === 'charging') { release(); g.demoT = 0.4; }
  else if (g.phase === 'bite') { if (g.biteT > 0.22) { strike(); g.holding = true; } g.demoT = 0.05; }
  else if (g.phase === 'fighting') {
    const f = g.fight;
    g.holding = f.tension < 64 && f.mood !== 'jump' && !(f.mood === 'run' && f.tension > 55);
    g.demoT = 0.08;
  } else if (g.phase === 'caught' || g.phase === 'banner') { g.demoCatches++; press(); g.demoT = 0.8; }
  else g.demoT = 0.15;
}

// ---------------------------------------------------------------- update
function update(dt) {
  g.t += dt;
  if (g.paused || g.overlay) return;
  if (DEMO) demoStep(dt);
  g.hour += dt / 45;
  if (g.hour >= 22) { g.hour = 5.5; g.caughtToday = 0; g.dayWorth = 0; g.quest = { species: SPECIES[3 + Math.floor(rng() * 6)], done: false }; say('A new morning on the water.'); }
  g.band = hourBand(g.hour);
  g.weatherT -= dt;
  if (g.weatherT <= 0) { g.weather = WEATHERS[Math.floor(rng() * WEATHERS.length)]; g.weatherT = rngRange(rng, 60, 110); say(g.weather.name + ' — ' + g.weather.note + '.'); }
  if (g.tournament > 0) {
    g.tournament -= dt;
    if (g.tournament <= 0) { g.banner = { title: 'Tournament over!', sub: 'You landed ' + g.tourneyScore + ' coins of fish in 90 seconds.' }; g.phase = 'banner'; g.bannerT = 3; sfx.quest(); }
  }
  if (g.messageT > 0) g.messageT -= dt;
  for (const s of g.shadows) {
    s.x += s.v * dt;
    if (s.x < 400 || s.x > 1200) s.v *= -1;
    s.y += Math.sin(g.t * 0.9 + s.x * 0.01) * 6 * dt;
  }
  g.particles = g.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  g.ripples = g.ripples.filter((r) => (r.life -= dt * 0.7) > 0);
  for (const r of g.ripples) r.r += 46 * dt;

  if (g.phase === 'charging') {
    g.power += g.powerDir * dt * 1.15;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  } else if (g.phase === 'flying') {
    const b = g.bobber; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 640 * dt;
    if (b.y >= WATER_Y && b.vy > 0) landBobber();
  } else if (g.phase === 'waiting') {
    g.waitT += dt;
    g.bobber.dip = 0;
    for (const n of g.plan.nibbles) {
      if (Math.abs(g.waitT - n) < 0.16) { g.bobber.dip = 7; if (!g['nib' + n]) { g['nib' + n] = 1; sfx.nibble(); g.ripples.push({ x: g.castX, y: WATER_Y + 5, r: 5, life: 0.8 }); } }
    }
    if (g.waitT >= g.plan.wait) { g.phase = 'bite'; g.biteT = 0; sfx.bite(); splash(g.castX, WATER_Y, 16); }
  } else if (g.phase === 'bite') {
    g.biteT += dt;
    g.bobber.dip = 16 + Math.sin(g.t * 22) * 3;
    if (g.biteT > g.plan.window) {
      g.phase = 'idle'; g.bobber = null;
      say('It took the bait and left. Strike the moment it plunges!');
      sfx.escape();
    }
  } else if (g.phase === 'fighting') {
    const result = stepFight(g.fight, dt, g.holding, rod(), line(), rng);
    if (g.holding) { g.reelTickT -= dt; if (g.reelTickT <= 0) { sfx.reelTick(); g.reelTickT = 0.09; } }
    if (g.fight.tension > 88 && Math.random() < dt * 6) sfx.strain();
    if (result !== 'fighting') endFight(result);
  } else if (g.phase === 'banner') {
    g.bannerT -= dt;
    if (g.bannerT <= 0) g.phase = 'idle';
  }
}

// ---------------------------------------------------------------- draw
function fishFightPos() {
  const f = g.fight;
  const x = Math.min(1160, ANGLER_X + 130 + f.dist * 40);
  let y = WATER_Y + 74 + Math.sin(g.t * 2.2) * 12;
  let angle = 0;
  if (f.jumpDur > 0) {
    const k = f.jumpT / f.jumpDur;
    y = WATER_Y + 30 - Math.sin(k * Math.PI) * 150;
    angle = (k - 0.5) * -1.5;
  }
  return { x, y, angle };
}
function draw() {
  drawScenery(ctx, spot(), g.t, g.weather, g.hour);
  // ambient fish shadows
  ctx.globalAlpha = 0.34;
  for (const s of g.shadows) drawFish(ctx, s.sp, s.x, s.y, s.size, s.v > 0 ? 1 : -1, g.t, true);
  ctx.globalAlpha = 1;
  // hotspot ring
  if (g.phase === 'idle' || g.phase === 'charging') {
    const hx = CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * spot().hotspot.x;
    ctx.strokeStyle = 'rgba(255,209,102,.85)'; ctx.lineWidth = 3;
    ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.ellipse(hx, WATER_Y + 8, 78, 15, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, spot().hotspot.label, hx, WATER_Y + 36, 15, 'rgba(255,233,184,.95)', 'center');
    const aimX = g.phase === 'charging' ? castLanding(g.power, rod()) + g.aimTrim : castLanding(0.62, rod()) + g.aimTrim;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(aimX, WATER_Y + 8, 20, 6, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(aimX, WATER_Y - 26); ctx.lineTo(aimX, WATER_Y - 8); ctx.stroke();
  }
  // rod pose by phase
  let bend = 0.08, angle = -0.72;
  if (g.phase === 'charging') { angle = -0.72 - g.power * 0.55; bend = 0.1 + g.power * 0.35; }
  if (g.phase === 'flying') { angle = -0.25; bend = 0.3; }
  if (g.phase === 'waiting' || g.phase === 'bite') { angle = -0.55; bend = g.phase === 'bite' ? 0.55 : 0.16; }
  if (g.phase === 'fighting') { angle = -0.62; bend = 0.25 + g.fight.tension / 130; }
  const tip = drawAngler(ctx, g.t, bend, angle, g.holding);
  // line + bobber / fish
  if (g.phase === 'flying' && g.bobber) {
    drawLine(ctx, tip, g.bobber.x, g.bobber.y, 8);
    ctx.fillStyle = '#e64545'; ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(g.bobber.x, g.bobber.y + 3, 6, 0, 3.14); ctx.fill();
  }
  if ((g.phase === 'waiting' || g.phase === 'bite') && g.bobber) {
    const by = drawBobber(ctx, g.bobber.x, g.bobber.y, g.bobber.dip, g.t);
    drawLine(ctx, tip, g.bobber.x, by - 14, 30);
    if (g.phase === 'bite') {
      const pulse = 26 + Math.sin(g.t * 16) * 6;
      ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(g.bobber.x, WATER_Y + 6, pulse + 16, 11, 0, 0, 7); ctx.stroke();
      text(ctx, '!', g.bobber.x, WATER_Y - 58, 52, '#ff5a4a', 'center');
    } else if (g.bobber.dip > 2) text(ctx, '…', g.bobber.x, WATER_Y - 44, 30, 'rgba(255,246,224,.9)', 'center');
  }
  if (g.phase === 'fighting' && g.fight) {
    const pos = fishFightPos();
    ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(pos.angle); ctx.translate(-pos.x, -pos.y);
    drawFish(ctx, g.hooked.species, pos.x, pos.y, 120 + g.hooked.kg * 14, -1, g.t, false);
    ctx.restore();
    if (g.fight.jumpDur > 0 && Math.random() < 0.5) splash(pos.x, WATER_Y, 2);
    drawLine(ctx, tip, pos.x - 40, pos.y - 8, 6);
    if (g.fight.mood === 'run') text(ctx, 'It\u2019s running — let it tire!', pos.x, WATER_Y - 150, 25, '#ffd166', 'center');
    if (g.fight.mood === 'jump') text(ctx, 'It jumps — ease off!', pos.x, pos.y - 96, 26, '#ffd166', 'center');
  }
  if (g.phase === 'caught' && g.lastCatch) {
    drawFish(ctx, g.lastCatch.species, ANGLER_X + 150, WATER_Y - 66 + Math.sin(g.t * 3) * 5, 150, 1, g.t, false);
    drawLine(ctx, tip, ANGLER_X + 96, WATER_Y - 74, 10);
  }
  // particles + ripples
  for (const r of g.ripples) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * r.life) + ')'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 7); ctx.stroke();
  }
  for (const p of g.particles) { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }

  drawTopBar(ctx, g);
  if (g.messageT > 0 && g.phase !== 'title') {
    const w = Math.max(360, g.message.length * 10.5);
    rr(ctx, 640 - w / 2, 138, w, 40, 20); ctx.fillStyle = 'rgba(24,44,54,.85)'; ctx.fill();
    text(ctx, g.message, 640, 159, 18.5, '#ffe9b8', 'center');
  }
  if (g.phase === 'idle' && !g.overlay) drawPrompt(ctx, 'Hold to charge your cast', rod().name + '  ·  ' + bait().name + '  ·  arrows trim aim  ·  J journal  ·  B shop');
  if (g.phase === 'charging') drawPowerMeter(ctx, g.power, isHotspot(castLanding(g.power, rod()) + g.aimTrim, spot()));
  if (g.phase === 'waiting') drawPrompt(ctx, 'Wait for it…', 'Nibbles tease — strike only when the bobber plunges');
  if (g.phase === 'bite') drawPrompt(ctx, 'STRIKE!', 'Click or press SPACE now!', true);
  if (g.phase === 'fighting') drawTension(ctx, g.fight, g.hooked.species.name);
  if (g.phase === 'caught' && g.lastCatch) {
    drawCatchCard(ctx, g.lastCatch, g.t, g.newSpecies, g.record, g.questBonus);
    drawPrompt(ctx, 'Click to cast again', 'J journal  ·  B shop  ·  1/2/3 change spot');
  }
  if (g.phase === 'banner' && g.banner) drawBanner(ctx, g.banner.title, g.banner.sub);
  if (g.overlay === 'journal') drawJournal(ctx, g, g.t);
  if (g.overlay === 'shop') drawShop(ctx, g);
  if (g.phase === 'title') drawTitle(ctx, g.t);
  if (g.paused) drawBanner(ctx, 'Paused', 'Press P or click to keep fishing');
}

// ---------------------------------------------------------------- posed screenshot states
function poseShot(name) {
  const seedJournal = ['minnow', 'perch', 'carp', 'trout', 'bass', 'koi', 'catfish', 'eel', 'pike', 'moonfish', 'golden'];
  g.coins = 342; g.level = 4; g.xp = 86; g.xpNext = 160; g.caughtToday = 9; g.dayWorth = 486;
  g.rodIndex = 1; g.baitIndex = 1; g.lineIndex = 1;
  seedJournal.forEach((id, i) => { const sp = speciesById(id); g.journal[id] = { count: 1 + (i * 7) % 5, best: sp.kg[0] + (sp.kg[1] - sp.kg[0]) * 0.72 }; });
  g.journalCount = seedJournal.length;
  g.quest = { species: speciesById('koi'), done: false };
  g.t = 12.4;
  if (name === 'cover') {
    g.spotIndex = 0; g.hour = 8.1; g.phase = 'fighting';
    g.hooked = { species: speciesById('koi'), kg: 3.4, cm: 62, coins: 92, xp: 24 };
    g.fight = startFight(rng, g.hooked.species, 3.4, 9.5);
    g.fight.dist = 6.4; g.fight.tension = 63; g.fight.mood = 'jump'; g.fight.jumpDur = 0.85; g.fight.jumpT = 0.34;
    for (let i = 0; i < 26; i++) splash(700 + rngRange(rng, -60, 60), WATER_Y, 1);
    g.message = 'Perfect strike!'; g.messageT = 2;
  } else if (name === 'title') {
    g.spotIndex = 0; g.hour = 7.4; g.phase = 'title';
  } else if (name === 'journal') {
    g.spotIndex = 1; g.hour = 13.2; g.phase = 'idle'; g.overlay = 'journal';
  } else if (name === 'pier') {
    g.spotIndex = 2; g.hour = 18.7; g.phase = 'charging'; g.power = 0.8; g.weather = WEATHERS[0];
    g.message = 'Lantern Pier — dusk water, rare visitors.'; g.messageT = 3;
  }
  g.band = hourBand(g.hour);
}
if (SHOT) poseShot(SHOT);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(800 * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = DEMO ? 1 / 30 : Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) update(dt); else { g.t += dt * 0.25; }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
