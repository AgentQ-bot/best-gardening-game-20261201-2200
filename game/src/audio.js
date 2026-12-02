// Tiny WebAudio sound effects for Suncrest Hollow, generated in code.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type || 'sine'; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g); g.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export function sfx(name) {
  if (name === 'plant') { tone(420, 0.12, 'triangle'); tone(630, 0.1, 'triangle', 0.05); }
  else if (name === 'water') { tone(300, 0.2, 'sine', 0.06); tone(520, 0.16, 'sine', 0.04); }
  else if (name === 'harvest') { tone(660, 0.1, 'triangle'); tone(880, 0.14, 'triangle', 0.06); }
  else if (name === 'coin') { tone(990, 0.09, 'square', 0.04); tone(1320, 0.12, 'square', 0.03); }
  else if (name === 'day') { tone(523, 0.14, 'sine'); tone(784, 0.18, 'sine', 0.06); }
  else if (name === 'error') tone(180, 0.14, 'sawtooth', 0.04);
}
