// WebAudio cue synth — no asset files. AudioContext is created lazily and must
// be resumed from a user gesture (browsers block autoplay before interaction).
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

export function resume() {
  const c = ac();
  if (c.state === 'suspended') c.resume();
}
export function setMuted(m) { muted = m; }
export function toggleMuted() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, start, dur, type = 'sine', peak = 0.2) {
  const c = ac();
  const t = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function place() { if (!muted) tone(300, 0, 0.08, 'triangle', 0.25); }
export function win() { if (!muted) [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, 'sine', 0.22)); }
export function blip() { if (!muted) tone(440, 0, 0.05, 'sine', 0.15); }
