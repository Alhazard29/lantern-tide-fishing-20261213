// hud.js — every panel the player reads: top bar, prompts, tension meter, catch card, journal and shop.
import { rr, panel, text, drawFish } from './render.js';
import { RARITY, SPECIES } from './species.js';
import { SPOTS, BAND_NAMES, RODS, BAITS, LINES } from './spots.js';
import { tensionZone } from './mechanics.js';

export function fmtClock(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#ffc94d'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d99a26'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'c', x, y + 1, r * 1.25, '#a8741a', 'center');
}
export function drawTopBar(ctx, g) {
  panel(ctx, 14, 12, 1252, 58, 'rgba(24,44,54,.88)');
  text(ctx, 'LANTERN TIDE', 34, 41, 25, '#ffe9b8', 'left');
  coinIcon(ctx, 252, 41, 13);
  text(ctx, String(g.coins), 272, 41, 23, '#fff6e0', 'left');
  // level + xp
  text(ctx, 'Lv ' + g.level, 356, 41, 20, '#bfe8dd', 'left');
  rr(ctx, 412, 34, 110, 13, 6); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
  rr(ctx, 412, 34, 110 * Math.min(1, g.xp / g.xpNext), 13, 6); ctx.fillStyle = '#7fd08a'; ctx.fill();
  // clock + weather
  text(ctx, fmtClock(g.hour) + '  ' + BAND_NAMES[g.band], 556, 41, 20, '#fff6e0', 'left');
  text(ctx, g.weather.name, 706, 41, 19, '#ffd9a0', 'left');
  // catch count + journal
  text(ctx, 'Caught ' + g.caughtToday, 846, 41, 20, '#fff6e0', 'left');
  text(ctx, 'Journal ' + g.journalCount + '/15', 978, 41, 20, '#bfe8dd', 'left');
  text(ctx, g.muted ? 'Muted (M)' : 'Sound (M)', 1246, 41, 16, 'rgba(255,246,224,.75)', 'right', 'normal');
  // spot tabs
  SPOTS.forEach((spot, i) => {
    const x = 14 + i * 212, y = 80;
    const active = g.spotIndex === i;
    panel(ctx, x, y, 200, 46, active ? 'rgba(255,201,77,.95)' : 'rgba(24,44,54,.78)');
    text(ctx, (i + 1) + '  ' + spot.name, x + 100, y + 17, 18, active ? '#4a3410' : '#fff6e0', 'center');
    text(ctx, spot.tag, x + 100, y + 35, 12.5, active ? '#7a5a20' : 'rgba(255,246,224,.75)', 'center', 'normal');
  });
  // quest card
  panel(ctx, 1012, 80, 254, 46, 'rgba(24,44,54,.78)');
  if (g.tournament > 0) {
    text(ctx, 'TOURNAMENT  ' + Math.ceil(g.tournament) + 's', 1139, 97, 18, '#ffd166', 'center');
    text(ctx, 'Score ' + g.tourneyScore + ' coins', 1139, 115, 14, '#fff6e0', 'center', 'normal');
  } else {
    text(ctx, 'Catch of the day: ' + g.quest.species.name, 1139, 97, 16.5, '#ffd166', 'center');
    text(ctx, g.quest.done ? 'Done! +80c bonus banked' : 'Land one for +80c  ·  T = tournament', 1139, 115, 13.5, '#fff6e0', 'center', 'normal');
  }
}

export function drawPrompt(ctx, main, sub, urgent) {
  const w = Math.min(980, Math.max(430, main.length * 15.5, (sub || '').length * 9.6));
  panel(ctx, 640 - w / 2, 716, w, sub ? 66 : 48, urgent ? 'rgba(198,58,44,.94)' : 'rgba(24,44,54,.9)');
  text(ctx, main, 640, sub ? 738 : 740, urgent ? 29 : 25, '#fff6e0', 'center');
  if (sub) text(ctx, sub, 640, 764, 15.5, 'rgba(255,246,224,.85)', 'center', 'normal');
}

export function drawPowerMeter(ctx, power, hotspotAim) {
  const x = 440, y = 648, w = 400, h = 26;
  panel(ctx, x - 14, y - 34, w + 28, 78, 'rgba(24,44,54,.9)');
  text(ctx, 'CAST POWER', 640, y - 16, 16, '#ffe9b8', 'center');
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a'); grad.addColorStop(0.65, '#ffd166'); grad.addColorStop(1, '#ef6f6c');
  rr(ctx, x, y, w * power, h, 12); ctx.fillStyle = grad; ctx.fill();
  if (hotspotAim) text(ctx, 'aiming at the hot spot!', 640, y + h + 16, 15, '#ffd166', 'center');
}

export function drawTension(ctx, f, speciesName) {
  const x = 340, y = 640, w = 600, h = 30;
  panel(ctx, x - 18, y - 52, w + 36, 118, 'rgba(24,44,54,.92)');
  text(ctx, speciesName + '  ·  ' + Math.max(0, f.dist).toFixed(1) + ' m out', 640, y - 30, 21, '#ffe9b8', 'center');
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  // zones: slack | safe | tight | danger
  const zones = [[0, 0.12, '#5fb6e8'], [0.12, 0.72, '#58b368'], [0.72, 0.88, '#ffd166'], [0.88, 1, '#ef6f6c']];
  for (const [a, b, c] of zones) { ctx.fillStyle = c; ctx.globalAlpha = 0.55; ctx.fillRect(x + w * a, y + 4, w * (b - a), h - 8); }
  ctx.globalAlpha = 1;
  const tx = x + w * Math.min(1, f.tension / 100);
  ctx.fillStyle = '#fff'; rr(ctx, tx - 5, y - 6, 10, h + 12, 5); ctx.fill();
  ctx.strokeStyle = '#20303a'; ctx.lineWidth = 2; rr(ctx, tx - 5, y - 6, 10, h + 12, 5); ctx.stroke();
  const zone = tensionZone(f.tension);
  const label = zone === 'danger' ? 'LINE STRAINING!' : zone === 'slack' ? 'TOO SLACK — it will shake free!' : zone === 'tight' ? 'Tight…' : 'Perfect tension';
  text(ctx, label, 640, y + h + 22, 18, zone === 'safe' ? '#9fe8a8' : zone === 'tight' ? '#ffd166' : '#ff9d94', 'center');
  if (f.strain > 4) { rr(ctx, x, y + h + 34, w * Math.min(1, f.strain / 100), 7, 3); ctx.fillStyle = '#ef6f6c'; ctx.fill(); }
  if (f.slack > 4) { rr(ctx, x, y + h + 34, w * Math.min(1, f.slack / 100), 7, 3); ctx.fillStyle = '#5fb6e8'; ctx.fill(); }
}

export function drawCatchCard(ctx, c, t, isNew, isRecord, questBonus) {
  const x = 390, y = 150, w = 500, h = 420;
  panel(ctx, x, y, w, h, 'rgba(255,251,240,.97)');
  const rar = RARITY[c.species.rarity];
  text(ctx, isNew ? 'NEW SPECIES!' : 'CAUGHT!', 640, y + 42, 30, '#b8741a', 'center');
  // rarity ribbon
  rr(ctx, 640 - 110, y + 62, 220, 30, 15); ctx.fillStyle = rar.color; ctx.fill();
  text(ctx, rar.name + '  ' + '★'.repeat(rar.stars), 640, y + 78, 17, '#20303a', 'center');
  drawFish(ctx, c.species, 640, y + 185, 300, 1, t, false);
  text(ctx, c.species.name, 640, y + 272, 34, '#274b5c', 'center');
  text(ctx, c.kg.toFixed(2) + ' kg   ·   ' + Math.round(c.cm) + ' cm' + (isRecord ? '   ·   PERSONAL BEST!' : ''), 640, y + 308, 21, '#5c6b5a', 'center');
  text(ctx, c.species.blurb, 640, y + 338, 16.5, '#8a7a5c', 'center', 'italic');
  coinIcon(ctx, 560, y + 378, 14);
  text(ctx, '+' + c.coins + (questBonus ? '  (+80 quest!)' : '') + '    +' + c.xp + ' XP', 640, y + 378, 23, '#274b5c', 'center');
}

export function drawJournal(ctx, g, t) {
  panel(ctx, 150, 120, 980, 560, 'rgba(255,251,240,.97)');
  text(ctx, 'Fishing Journal', 640, 162, 34, '#274b5c', 'center');
  text(ctx, g.journalCount + ' of 15 species  ·  ' + g.caughtToday + ' caught today  ·  day\u2019s worth ' + g.dayWorth + ' coins', 640, 196, 18, '#8a7a5c', 'center', 'normal');
  SPECIES.forEach((sp, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const x = 185 + col * 188, y = 220 + row * 142;
    const rec = g.journal[sp.id];
    rr(ctx, x, y, 172, 134, 12);
    ctx.fillStyle = rec ? 'rgba(214,238,230,.9)' : 'rgba(226,222,210,.8)'; ctx.fill();
    ctx.strokeStyle = RARITY[sp.rarity].color; ctx.lineWidth = 3; ctx.stroke();
    drawFish(ctx, sp, x + 86, y + 44, 118, 1, t + i, !rec);
    text(ctx, rec ? sp.name : '???', x + 86, y + 88, 15.5, '#274b5c', 'center');
    text(ctx, rec ? 'x' + rec.count + '  ·  best ' + rec.best.toFixed(2) + ' kg' : RARITY[sp.rarity].name, x + 86, y + 112, 13.5, '#8a7a5c', 'center', 'normal');
  });
  text(ctx, 'Press J or click to close', 640, 660, 16, '#8a7a5c', 'center', 'normal');
}

export function drawShop(ctx, g) {
  panel(ctx, 190, 118, 900, 572, 'rgba(255,251,240,.97)');
  text(ctx, 'Tackle Shop', 640, 158, 34, '#274b5c', 'center');
  coinIcon(ctx, 596, 192, 12);
  text(ctx, g.coins + ' coins — better gear, bigger fish', 640, 192, 18, '#8a7a5c', 'center', 'normal');
  const cols = [
    { title: 'RODS', items: RODS, owned: g.rodIndex, key: 'rod' },
    { title: 'BAIT', items: BAITS, owned: g.baitIndex, key: 'bait' },
    { title: 'LINE', items: LINES, owned: g.lineIndex, key: 'line' },
  ];
  g.shopButtons = [];
  cols.forEach((col, ci) => {
    const x = 228 + ci * 292;
    text(ctx, col.title, x + 128, 232, 19, '#b8741a', 'center');
    col.items.forEach((item, ii) => {
      const y = 256 + ii * 104;
      const state = ii < col.owned ? 'owned' : ii === col.owned ? 'equipped' : 'buy';
      rr(ctx, x, y, 256, 92, 12);
      ctx.fillStyle = state === 'equipped' ? 'rgba(255,225,150,.95)' : 'rgba(238,244,240,.95)'; ctx.fill();
      ctx.strokeStyle = state === 'equipped' ? '#d99a26' : 'rgba(90,64,40,.3)'; ctx.lineWidth = 2.5; ctx.stroke();
      text(ctx, item.name, x + 128, y + 24, 17.5, '#274b5c', 'center');
      text(ctx, item.note, x + 128, y + 47, 13, '#8a7a5c', 'center', 'normal');
      const label = state === 'equipped' ? 'EQUIPPED' : state === 'owned' ? 'Owned — click to equip' : item.price + ' coins — click to buy';
      text(ctx, label, x + 128, y + 72, 15, state === 'buy' ? (g.coins >= item.price ? '#2e7d4f' : '#c0392b') : '#b8741a', 'center');
      g.shopButtons.push({ x, y, w: 256, h: 92, kind: col.key, index: ii });
    });
  });
  text(ctx, 'Press B or click outside to close', 640, 668, 16, '#8a7a5c', 'center', 'normal');
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(16,34,46,.42)'; ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 300, 128, 680, 520, 'rgba(255,251,240,.97)');
  text(ctx, 'LANTERN TIDE', 640, 196, 58, '#274b5c', 'center');
  text(ctx, 'a cozy fishing day', 640, 240, 24, '#b8741a', 'center', 'italic');
  const lines = [
    'HOLD mouse or SPACE to charge your cast, release to throw.',
    'Aim for the lily patch, deep seam or lantern glow — rare fish lurk there.',
    'Wait for nibbles… when the bobber plunges, STRIKE!',
    'Then HOLD to reel. Keep the needle in the green:',
    'ease off when it runs or jumps, or the line will snap.',
    '',
    '1/2/3 spots  ·  J journal  ·  B tackle shop  ·  T tournament',
    'P pause  ·  M mute  ·  H help',
  ];
  lines.forEach((s, i) => text(ctx, s, 640, 296 + i * 33, 19.5, '#41565e', 'center', 'normal'));
  const pulse = 1 + Math.sin(t * 3.2) * 0.03;
  ctx.save(); ctx.translate(640, 596); ctx.scale(pulse, pulse);
  rr(ctx, -170, -27, 340, 54, 27); ctx.fillStyle = '#e8873a'; ctx.fill();
  text(ctx, 'Click or press SPACE to fish', 0, 1, 21, '#fff6e0', 'center');
  ctx.restore();
}
export function drawBanner(ctx, title, sub) {
  panel(ctx, 390, 300, 500, 150, 'rgba(24,44,54,.92)');
  text(ctx, title, 640, 352, 34, '#ffe9b8', 'center');
  if (sub) text(ctx, sub, 640, 398, 18, '#fff6e0', 'center', 'normal');
}
