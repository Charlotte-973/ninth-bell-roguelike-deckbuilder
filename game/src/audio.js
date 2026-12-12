// audio.js — every sound is synthesized with WebAudio: real bell partials
// (inharmonic sine stack with a long decay), thuds, swishes, a victory peal.
// No audio files. Starts on the first click/keypress, as browsers require.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function bell(freq, gain = 0.16, dur = 1.6, when = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + when;
  // Bell partials are famously inharmonic: hum, prime, tierce, quint, nominal.
  for (const [ratio, amp] of [[0.5, 0.55], [1, 1], [1.19, 0.5], [1.5, 0.35], [2.0, 0.6], [2.74, 0.22]]) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio;
    g.gain.setValueAtTime(gain * amp, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * (ratio > 2 ? 0.4 : 1));
    osc.connect(g).connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
}

function thud(gain = 0.25, freq = 90) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 1.6, t);
  osc.frequency.exponentialRampToValueAtTime(freq, t + 0.16);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + 0.25);
}

function swish(gain = 0.05, dur = 0.14, freq = 1400) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click: () => bell(880, 0.05, 0.5),
  draw: () => swish(0.035, 0.12, 1800),
  playCard: () => { swish(0.06, 0.16, 1100); bell(660, 0.06, 0.8); },
  attack: () => { thud(0.28, 80); bell(196, 0.14, 1.1); },
  bigAttack: () => { thud(0.4, 60); bell(130.8, 0.2, 2.2); },
  block: () => { thud(0.14, 160); bell(523, 0.07, 0.7); },
  hurt: () => thud(0.3, 70),
  enemyDie: () => { bell(392, 0.12, 1.4); bell(311, 0.12, 1.6, 0.14); bell(233, 0.14, 2.0, 0.3); },
  power: () => { bell(523, 0.1, 1.4); bell(659, 0.1, 1.4, 0.12); bell(784, 0.12, 1.8, 0.24); },
  gold: () => { bell(1318, 0.07, 0.6); bell(1760, 0.06, 0.7, 0.07); },
  heal: () => { bell(659, 0.09, 1.2); bell(880, 0.09, 1.4, 0.13); },
  endTurn: () => bell(440, 0.09, 1.0),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => bell(f, 0.14, 2.2, i * 0.18)),
  defeat: () => [392, 370, 349, 311].forEach((f, i) => bell(f, 0.16, 2.4, i * 0.34)),
};
