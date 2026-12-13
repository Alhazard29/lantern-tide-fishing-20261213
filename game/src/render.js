// render.js — all canvas drawing: layered scenery per spot, the angler, fish portraits, water and weather.
import { WATER_Y, ANGLER_X } from './mechanics.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,30,40,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill || 'rgba(255,251,240,.96)'; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 14); ctx.strokeStyle = 'rgba(90,64,40,.35)'; ctx.lineWidth = 2; ctx.stroke();
}
export function text(ctx, s, x, y, size, color, align, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px Georgia, serif';
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function tree(ctx, x, y, s, color, sway) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 3 * s, y - 46 * s, 6 * s, 46 * s);
  for (const [dx, dy, r] of [[0, -78, 34], [-26, -56, 24], [26, -58, 26], [0, -104, 24]]) {
    ctx.beginPath(); ctx.arc(x + dx * s + sway, y + dy * s, r * s, 0, 7); ctx.fill();
  }
}
function reeds(ctx, x, baseY, n, color, t, seed) {
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const rx = x + i * 13 + Math.sin(seed + i * 7) * 5;
    const h = 52 + ((seed * 31 + i * 17) % 40);
    const bend = Math.sin(t * 1.3 + i * 1.7 + seed) * 6;
    ctx.beginPath(); ctx.moveTo(rx, baseY);
    ctx.quadraticCurveTo(rx + bend * 0.4, baseY - h * 0.6, rx + bend, baseY - h); ctx.stroke();
    if (i % 3 === 0) { ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.ellipse(rx + bend, baseY - h - 6, 4, 11, bend * 0.02, 0, 7); ctx.fill(); }
  }
}

export function drawScenery(ctx, spot, t, weather, hour) {
  const W = 1280, H = 800;
  const night = hour >= 19.5 || hour < 6;
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, night && !spot.dusk ? '#2c3a5e' : spot.sky[0]);
  sky.addColorStop(1, night && !spot.dusk ? '#7d7fa8' : spot.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun or moon
  const sx = W * spot.sunX, sy = 300 * spot.sunY + 40;
  const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 130);
  glow.addColorStop(0, spot.dusk || night ? 'rgba(255,190,120,.75)' : 'rgba(255,240,180,.8)');
  glow.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - 140, sy - 140, 280, 280);
  ctx.fillStyle = night ? '#f4f1de' : spot.dusk ? '#ffb37a' : '#ffe98a';
  ctx.beginPath(); ctx.arc(sx, sy, night ? 26 : 34, 0, 7); ctx.fill();
  if (night) { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 46; i++) { const px = (i * 173) % W, py = (i * 97) % 250 + 12; ctx.fillRect(px, py, 2, 2); } }
  // clouds drifting
  ctx.fillStyle = spot.dusk || night ? 'rgba(255,210,200,.5)' : 'rgba(255,255,255,.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + t * (6 + i * 2)) % (W + 260)) - 130, cy = 52 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-34, 8, 20], [8, -14, 20]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.62, 0, 0, 7); ctx.fill();
    }
  }
  // hills + far treeline (parallax layers)
  ctx.fillStyle = spot.hills;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 92 - Math.sin(x * 0.004 + 2) * 34 - Math.sin(x * 0.011) * 12);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 15; i++) tree(ctx, 30 + i * 88 + Math.sin(i * 9) * 14, WATER_Y - 58 - (i % 3) * 12, 0.85, spot.farTrees, Math.sin(t + i) * 1.5);
  // near bank trees framing the scene
  tree(ctx, 66, WATER_Y + 6, 1.7, spot.nearTrees, Math.sin(t * 0.8) * 3);
  tree(ctx, 1216, WATER_Y + 4, 1.45, spot.nearTrees, Math.cos(t * 0.7) * 3);
  tree(ctx, 1140, WATER_Y + 2, 1.05, spot.nearTrees, Math.sin(t * 0.9 + 2) * 2);
  // water
  const wg = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wg.addColorStop(0, spot.water[0]); wg.addColorStop(1, spot.water[1]);
  ctx.fillStyle = wg; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  ctx.fillStyle = spot.dusk || night ? 'rgba(255,190,120,.22)' : 'rgba(255,250,200,.3)';
  for (let i = 0; i < 22; i++) {
    const gy = WATER_Y + 16 + i * 14, gw = 18 + i * 3.4 + Math.sin(t * 2.4 + i * 2.1) * 22;
    ctx.fillRect(sx - gw / 2 + Math.sin(t * 1.7 + i) * 12, gy, gw, 3);
  }
  // moving wave lines
  ctx.strokeStyle = spot.waterLine; ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const wy = WATER_Y + 26 + row * 44;
    ctx.globalAlpha = 0.32 - row * 0.03;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const yy = wy + Math.sin(x * 0.02 + t * (1.6 + row * 0.22) + row * 2) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (spot.id === 'pond') drawLilies(ctx, t);
  if (spot.id === 'river') drawRiverRocks(ctx, t);
  if (spot.id === 'pier') drawPierLanterns(ctx, t);
  reeds(ctx, 356, WATER_Y + 16, 7, spot.nearTrees, t, 3);
  reeds(ctx, 1188, WATER_Y + 14, 6, spot.nearTrees, t, 11);
  drawDock(ctx, spot);
  if (weather.id === 'rain') drawRain(ctx, t);
  if (weather.id === 'mist') { ctx.fillStyle = 'rgba(240,248,250,.28)'; for (let i = 0; i < 4; i++) { const my = WATER_Y - 30 + i * 46; ctx.beginPath(); ctx.ellipse(640 + Math.sin(t * 0.3 + i * 2) * 90, my, 720, 30, 0, 0, 7); ctx.fill(); } }
}
function drawLilies(ctx, t) {
  const pads = [[880, 512, 34], [950, 548, 26], [820, 566, 22], [1030, 508, 28], [700, 600, 30], [1120, 580, 24]];
  for (const [x, y, r] of pads) {
    const bob = Math.sin(t * 1.4 + x) * 2;
    ctx.fillStyle = '#4e9b5f'; ctx.beginPath(); ctx.moveTo(x, y + bob);
    ctx.arc(x, y + bob, r, 0.5, 5.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#67b877'; ctx.beginPath(); ctx.arc(x - r * 0.25, y + bob - 3, r * 0.55, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffb7c5';
  for (const [x, y] of [[905, 500], [1048, 496]]) {
    for (let p = 0; p < 5; p++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(p * 1.26) * 8, y + Math.sin(p * 1.26) * 5, 8, 5, p * 1.26, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb7c5';
  }
}
function drawRiverRocks(ctx, t) {
  for (const [x, y, r] of [[760, 500, 30], [980, 560, 40], [620, 610, 34], [1120, 500, 26]]) {
    ctx.fillStyle = '#8b98a0'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 3.14, 0); ctx.fill();
    ctx.fillStyle = '#a7b4ba'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.22, r * 0.5, r * 0.24, -0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(x + r + 14 + Math.sin(t * 3 + x) * 5, y + 8, 26, 6, 0, 0, 7); ctx.stroke();
  }
}
function drawPierLanterns(ctx, t) {
  for (const [x, h] of [[470, 120], [820, 104], [1130, 128]]) {
    ctx.strokeStyle = '#3a2f28'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 8); ctx.lineTo(x, WATER_Y - h); ctx.stroke();
    const sway = Math.sin(t * 1.6 + x) * 4;
    const lx = x + sway, ly = WATER_Y - h + 16;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
    glow.addColorStop(0, 'rgba(255,205,110,.9)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(lx - 70, ly - 70, 140, 140);
    ctx.fillStyle = '#ffd98a'; rr(ctx, lx - 11, ly - 15, 22, 30, 7); ctx.fill();
    ctx.fillStyle = '#8a4a2f'; ctx.fillRect(lx - 13, ly - 19, 26, 6); ctx.fillRect(lx - 13, ly + 13, 26, 5);
    ctx.fillStyle = 'rgba(255,205,110,.4)';
    for (let i = 0; i < 7; i++) ctx.fillRect(lx - 16 + Math.sin(t * 2.6 + i * 1.9 + x) * 9, WATER_Y + 18 + i * 17, 32 - i * 2, 3);
  }
}
function drawDock(ctx, spot) {
  ctx.fillStyle = spot.dock;
  for (let i = 0; i < 6; i++) ctx.fillRect(58 + i * 52, WATER_Y - 12, 48, 13);
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  for (let i = 0; i < 6; i++) ctx.fillRect(58 + i * 52, WATER_Y - 3, 48, 4);
  for (const px of [86, 210, 330]) { ctx.fillStyle = spot.dock; ctx.fillRect(px, WATER_Y, 15, 74); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px + 10, WATER_Y, 5, 74); }
  // bucket + tackle box on the dock
  ctx.fillStyle = '#c95d4a'; ctx.beginPath(); ctx.moveTo(300, WATER_Y - 12); ctx.lineTo(306, WATER_Y - 40); ctx.lineTo(338, WATER_Y - 40); ctx.lineTo(344, WATER_Y - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb3c8'; ctx.beginPath(); ctx.ellipse(322, WATER_Y - 40, 16, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4e7d6b'; rr(ctx, 96, WATER_Y - 34, 46, 22, 4); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(114, WATER_Y - 28, 10, 8);
}
function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(220,240,255,.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + t * 420) % 1320 - 20, y = (i * 211 + t * 640) % 800;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 17);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 16; i++) {
    const x = (i * 263) % 1240 + 20, y = WATER_Y + 30 + (i * 67) % 300;
    const r = ((t * 26 + i * 9) % 17) + 3;
    ctx.globalAlpha = 1 - r / 21;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// A fish portrait, drawn from its species colours and shape. size = body length px, dir = 1 right / -1 left.
export function drawFish(ctx, sp, x, y, size, dir, t, silhouette) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir || 1, 1);
  const L = size, H = size * (sp.shape === 'long' || sp.shape === 'eel' ? 0.3 : sp.shape === 'flat' ? 0.52 : 0.44);
  const body = silhouette ? '#33505e' : sp.body, belly = silhouette ? '#33505e' : sp.belly;
  const fin = silhouette ? '#2a4350' : sp.fin, stripe = silhouette ? '#2a4350' : sp.stripe;
  const wig = Math.sin(t * 7 + x * 0.02) * 0.09;
  ctx.rotate(wig * 0.4);
  if (sp.shape === 'boot') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-L * 0.18, -H * 0.95); ctx.lineTo(L * 0.14, -H * 0.95); ctx.lineTo(L * 0.14, H * 0.18);
    ctx.quadraticCurveTo(L * 0.52, H * 0.26, L * 0.5, H * 0.6); ctx.lineTo(-L * 0.18, H * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = stripe; ctx.fillRect(-L * 0.2, H * 0.52, L * 0.74, H * 0.17);
    ctx.fillStyle = belly; ctx.fillRect(-L * 0.18, -H * 0.95, L * 0.32, H * 0.16);
    ctx.restore(); return;
  }
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.66, -H * 0.85 + wig * L * 0.3, -L * 0.62, -H * 0.1);
  ctx.quadraticCurveTo(-L * 0.58, 0, -L * 0.62, H * 0.1);
  ctx.quadraticCurveTo(-L * 0.66, H * 0.85 + wig * L * 0.3, -L * 0.42, 0); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, body); grad.addColorStop(0.62, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === 'eel') {
    ctx.moveTo(-L * 0.5, Math.sin(t * 6) * H * 0.3);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.75, L * 0.34, -H * 0.28);
    ctx.quadraticCurveTo(L * 0.55, 0, L * 0.34, H * 0.3);
    ctx.quadraticCurveTo(-L * 0.1, H * 0.75, -L * 0.5, Math.sin(t * 6) * H * 0.3);
  } else if (sp.shape === 'flat') {
    ctx.ellipse(0, 0, L * 0.52, H * 0.62, 0, 0, 7);
  } else {
    ctx.moveTo(-L * 0.46, 0);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.3, -H * 0.4);
    ctx.quadraticCurveTo(L * 0.56, -H * 0.08, L * 0.5, H * 0.12);
    ctx.quadraticCurveTo(L * 0.3, H * 0.52, -L * 0.08, H * 0.55);
    ctx.quadraticCurveTo(-L * 0.38, H * 0.4, -L * 0.46, 0);
  }
  ctx.fill();
  // markings
  if (!silhouette) {
    ctx.save(); ctx.clip();
    ctx.fillStyle = stripe; ctx.globalAlpha = 0.75;
    if (sp.shape === 'koi') {
      for (const [dx, dy, r] of [[-0.18, -0.12, 0.17], [0.14, 0.1, 0.14], [0.3, -0.18, 0.1], [-0.34, 0.14, 0.1]]) {
        ctx.beginPath(); ctx.ellipse(L * dx, H * dy, L * r, H * r * 1.5, 0.4, 0, 7); ctx.fill();
      }
    } else if (sp.shape === 'flat') {
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(L * (-0.3 + (i % 3) * 0.28), H * (-0.28 + Math.floor(i / 3) * 0.28), L * 0.035, 0, 7); ctx.fill(); }
    } else {
      for (let i = 0; i < 4; i++) ctx.fillRect(L * (-0.3 + i * 0.19), -H * 0.6, L * 0.07, H * 1.2);
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(L * (-0.36 + (i % 6) * 0.14), H * (-0.25 + Math.floor(i / 6) * 0.42), L * 0.028, 0, 7); ctx.fill(); }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  // dorsal + pectoral fins
  ctx.fillStyle = fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.16, -H * 0.46);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.95, L * 0.2, -H * 0.42);
  ctx.quadraticCurveTo(0, -H * 0.34, -L * 0.16, -H * 0.46); ctx.fill();
  ctx.beginPath(); ctx.ellipse(L * 0.12, H * 0.28, L * 0.13, H * 0.17, 0.7 + wig, 0, 7); ctx.fill();
  if (sp.shape === 'whiskered' || sp.shape === 'lantern') {
    ctx.strokeStyle = fin; ctx.lineWidth = Math.max(2, L * 0.016); ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.46, H * 0.12 * s);
      ctx.quadraticCurveTo(L * 0.66, H * 0.3 * s, L * 0.72, H * 0.55 * s + Math.sin(t * 5) * 3); ctx.stroke();
    }
  }
  if (sp.shape === 'lantern') {
    ctx.strokeStyle = fin; ctx.lineWidth = Math.max(2.5, L * 0.02);
    ctx.beginPath(); ctx.moveTo(L * 0.3, -H * 0.42);
    ctx.quadraticCurveTo(L * 0.52, -H * 0.95, L * 0.68, -H * 0.62); ctx.stroke();
    const glow = ctx.createRadialGradient(L * 0.68, -H * 0.58, 1, L * 0.68, -H * 0.58, L * 0.3);
    glow.addColorStop(0, 'rgba(255,220,130,.95)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow; ctx.fillRect(L * 0.36, -H * 0.58 - L * 0.3, L * 0.64, L * 0.6);
    ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.arc(L * 0.68, -H * 0.58, L * 0.045, 0, 7); ctx.fill();
  }
  if (sp.shape === 'boot') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-L * 0.2, -H * 0.9); ctx.lineTo(L * 0.16, -H * 0.9); ctx.lineTo(L * 0.16, H * 0.2);
    ctx.quadraticCurveTo(L * 0.55, H * 0.28, L * 0.52, H * 0.62); ctx.lineTo(-L * 0.2, H * 0.62); ctx.closePath(); ctx.fill();
    ctx.fillStyle = stripe; ctx.fillRect(-L * 0.22, H * 0.55, L * 0.78, H * 0.16);
  }
  // eye + mouth
  if (!silhouette && sp.shape !== 'boot') {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.34, -H * 0.14, L * 0.052, 0, 7); ctx.fill();
    ctx.fillStyle = '#20303a'; ctx.beginPath(); ctx.arc(L * 0.355, -H * 0.14, L * 0.028, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(32,48,58,.6)'; ctx.lineWidth = Math.max(1.6, L * 0.014);
    ctx.beginPath(); ctx.arc(L * 0.47, H * 0.1, L * 0.05, 0.4, 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(L * 0.24, 0, H * 0.34, -1.1, 1.1); ctx.stroke();
  }
  ctx.restore();
}

// The angler on the dock; rodBend 0..1, rodAngle in radians, castPose swings the rod back.
export function drawAngler(ctx, t, rodBend, rodAngle, holding) {
  const x = ANGLER_X, feetY = WATER_Y - 12;
  const bob = Math.sin(t * 1.8) * 1.6;
  ctx.save(); ctx.translate(x, feetY + bob * 0.3);
  // legs + boots
  ctx.strokeStyle = '#4a5d75'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-12, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(18, -4); ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, -24, -10, 24, 10, 4); ctx.fill(); rr(ctx, 8, -10, 24, 10, 4); ctx.fill();
  // coat body
  ctx.fillStyle = '#e8873a';
  ctx.beginPath(); ctx.moveTo(-17, -52); ctx.quadraticCurveTo(-21, -104, -6, -118);
  ctx.lineTo(16, -118); ctx.quadraticCurveTo(26, -96, 20, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9772e'; ctx.fillRect(-17, -66, 38, 7);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(6, -92, 4, 0, 7); ctx.fill(); ctx.arc(6, -78, 4, 0, 7); ctx.fill();
  // head + hat
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(4, -134, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#3e6b4f'; ctx.beginPath(); ctx.ellipse(4, -146, 27, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -148, 16, 3.14, 0); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-12, -152, 32, 5);
  ctx.fillStyle = '#20303a'; ctx.beginPath(); ctx.arc(13, -134, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b87a52'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(12, -126, 6, 0.2, 1.7); ctx.stroke();
  ctx.fillStyle = 'rgba(240,140,120,.55)'; ctx.beginPath(); ctx.arc(17, -128, 4.5, 0, 7); ctx.fill();
  // arms to the rod grip
  const gripX = 34, gripY = -96;
  ctx.strokeStyle = '#e8873a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10, -110); ctx.quadraticCurveTo(26, -104, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -102); ctx.quadraticCurveTo(20, -88, gripX - 8, gripY + 8); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(gripX, gripY, 6.5, 0, 7); ctx.fill();
  ctx.restore();
  // rod: a bending curve from the grip; returns the tip position for the line
  const gx = x + 34, gy = feetY - 96 + bob * 0.3;
  const len = 238;
  const tipX = gx + Math.cos(rodAngle) * len - rodBend * 58;
  const tipY = gy + Math.sin(rodAngle) * len + rodBend * 74;
  const midX = gx + Math.cos(rodAngle) * len * 0.55 - rodBend * 12;
  const midY = gy + Math.sin(rodAngle) * len * 0.55 + rodBend * 16;
  ctx.strokeStyle = '#5c4630'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx - 16, gy + 10); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24d'; ctx.beginPath(); ctx.arc(gx + 4, gy + 13, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a6a2a'; ctx.beginPath(); ctx.arc(gx + 4, gy + 13, 4, 0, 7); ctx.fill();
  return { tipX, tipY, gripX: gx, gripY: gy };
}

export function drawBobber(ctx, x, y, dip, t) {
  const by = y + dip + Math.sin(t * 2.6 + x * 0.05) * 2;
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.beginPath(); ctx.ellipse(x, WATER_Y + 4, 15 + Math.sin(t * 3) * 3, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8e4da'; ctx.beginPath(); ctx.arc(x, by, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e64545'; ctx.beginPath(); ctx.arc(x, by, 9, 3.14, 0); ctx.fill();
  ctx.fillRect(x - 1.6, by - 17, 3.2, 9);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, by - 18, 3.4, 0, 7); ctx.fill();
  return by;
}
export function drawLine(ctx, tip, x, y, sag) {
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + x) / 2, Math.max(tip.tipY, y) + (sag || 26), x, y);
  ctx.stroke();
}
