// Generated WebAudio sounds: clicks, clunks, dial ticks and the escape chime.
// No audio files, no network — every sound is a few oscillators.

let ctx = null;

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  try {
    const ac = audio();
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.08),
  pickup: () => { tone(880, 0.09, 'triangle', 0.1); tone(1320, 0.12, 'triangle', 0.08, 0.07); },
  unlock: () => { tone(220, 0.14, 'square', 0.07); tone(990, 0.18, 'triangle', 0.12, 0.1); },
  denied: () => tone(160, 0.22, 'sawtooth', 0.07, 0, 110),
  dial: () => tone(440, 0.05, 'square', 0.05),
  key: () => tone(1040, 0.05, 'sine', 0.09),
  creak: () => tone(90, 0.5, 'sawtooth', 0.05, 0, 60),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, i * 0.13)),
};
