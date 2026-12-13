// audio.js — every sound is synthesized with WebAudio: no files, no network.
let ctx = null;
let muted = false;
let unlocked = false;
export function unlockAudio() { unlocked = true; ac(); }
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!unlocked) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + (delay || 0);
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, gain, filterFreq, delay) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq || 900;
  const g = c.createGain(); g.gain.value = gain || 0.15;
  src.connect(f).connect(g).connect(c.destination); src.start(t0);
}
export const sfx = {
  cast() { noise(0.35, 0.10, 1600); tone(700, 0.3, 'sine', 0.03, 240); },
  splash(big) { noise(big ? 0.5 : 0.3, big ? 0.22 : 0.13, 700); tone(big ? 180 : 260, 0.25, 'sine', 0.06, 90); },
  nibble() { tone(880, 0.09, 'sine', 0.07, 620); },
  bite() { tone(1180, 0.12, 'triangle', 0.14, 760); tone(1560, 0.16, 'triangle', 0.12, 980, 0.07); noise(0.2, 0.12, 900); },
  strike() { noise(0.18, 0.14, 2200); tone(420, 0.18, 'triangle', 0.10, 880); },
  reelTick() { tone(1900, 0.03, 'square', 0.018); },
  strain() { tone(140, 0.2, 'sawtooth', 0.05, 110); },
  snap() { noise(0.12, 0.25, 3200); tone(900, 0.3, 'sawtooth', 0.08, 120, 0.03); },
  escape() { tone(520, 0.4, 'sine', 0.09, 220); noise(0.4, 0.1, 600, 0.05); },
  coin() { tone(1320, 0.1, 'triangle', 0.1); tone(1760, 0.18, 'triangle', 0.1, null, 0.08); },
  catchJingle(rarity) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.09));
    if (rarity >= 3) [1319, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, null, 0.38 + i * 0.1));
    noise(0.45, 0.08, 800);
  },
  buy() { tone(988, 0.1, 'triangle', 0.1); tone(1319, 0.16, 'triangle', 0.1, null, 0.07); },
  denied() { tone(220, 0.18, 'square', 0.05, 180); },
  quest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, null, i * 0.08)); },
  click() { tone(740, 0.05, 'triangle', 0.05); },
};
