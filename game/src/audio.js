// Synthesized sound: no audio files, just oscillators and filtered noise
// shaped into card snaps, bell tolls, splashes and clockwork clunks.

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.14, freq = 900, delay = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  select() { tone(660, 0.07, { type: 'triangle', gain: 0.08 }); },
  play() { noise(0.12, { freq: 1600, gain: 0.1 }); tone(440, 0.1, { type: 'triangle', gain: 0.07 }); },
  hit() { noise(0.16, { freq: 500, gain: 0.2 }); tone(150, 0.18, { type: 'square', gain: 0.1, slide: -70 }); },
  bigHit() { noise(0.3, { freq: 320, gain: 0.26 }); tone(90, 0.34, { type: 'square', gain: 0.16, slide: -40 }); },
  block() { tone(320, 0.14, { type: 'triangle', gain: 0.13 }); tone(480, 0.18, { type: 'triangle', gain: 0.09, delay: 0.05 }); },
  hurt() { tone(220, 0.22, { type: 'sawtooth', gain: 0.11, slide: -110 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: 'sine', gain: 0.1, delay: i * 0.09 })); },
  gold() { tone(1320, 0.09, { type: 'square', gain: 0.05 }); tone(1760, 0.16, { type: 'square', gain: 0.05, delay: 0.07 }); },
  bell() { tone(392, 0.9, { type: 'sine', gain: 0.18 }); tone(587, 0.7, { type: 'sine', gain: 0.08 }); tone(784, 0.5, { type: 'sine', gain: 0.05 }); },
  draw() { noise(0.07, { freq: 2400, gain: 0.05 }); },
  endTurn() { tone(330, 0.12, { type: 'triangle', gain: 0.1 }); tone(262, 0.16, { type: 'triangle', gain: 0.1, delay: 0.09 }); },
  victory() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.13, delay: i * 0.13 })); },
  defeat() { [392, 370, 330, 262].forEach((f, i) => tone(f, 0.45, { type: 'sine', gain: 0.13, delay: i * 0.2 })); },
  splash() { noise(0.35, { freq: 700, gain: 0.12 }); },
};
