// Procedural sound: soft plucked notes for pickups, a warm chord for quest
// steps, cart creaks and beacon whooshes. No audio files, starts on input.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur = 0.22, type = 'sine', gain = 0.08, when = 0, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}
export const sfx = {
  coin: () => { tone(1318, 0.14, 'triangle', 0.07); tone(1760, 0.2, 'triangle', 0.06, 0.07); },
  herb: () => { tone(880, 0.3, 'sine', 0.08); tone(1174, 0.36, 'sine', 0.07, 0.1); },
  crystal: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.4, 'sine', 0.06, i * 0.09)),
  quest: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.09, i * 0.12)),
  discover: () => { tone(659, 0.4, 'triangle', 0.08); tone(988, 0.55, 'triangle', 0.08, 0.14); },
  beacon: () => { tone(196, 0.9, 'sawtooth', 0.05, 0, 320); tone(784, 0.8, 'triangle', 0.09, 0.25); },
  talk: () => tone(740, 0.12, 'sine', 0.05),
  cart: () => tone(146, 0.3, 'triangle', 0.07, 0, -40),
  splash: () => tone(320, 0.25, 'sine', 0.05, 0, -180),
  step: () => tone(180 + Math.random() * 60, 0.07, 'triangle', 0.018),
};
