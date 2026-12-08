/**
 * Sound effects synthesised with the Web Audio API (no audio files to ship or license).
 */
export type SoundName = 'move' | 'capture' | 'check' | 'castle' | 'promote' | 'gameEnd' | 'illegal';

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain: number) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  g.gain.setValueAtTime(0.0001, ac.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

export function playSound(name: SoundName) {
  const ac = audio();
  if (!ac) return;
  switch (name) {
    case 'move':
      tone(ac, 520, 0, 0.08, 'triangle', 0.25);
      break;
    case 'capture':
      tone(ac, 300, 0, 0.1, 'square', 0.12);
      tone(ac, 200, 0.05, 0.12, 'triangle', 0.2);
      break;
    case 'castle':
      tone(ac, 520, 0, 0.07, 'triangle', 0.22);
      tone(ac, 620, 0.09, 0.07, 'triangle', 0.22);
      break;
    case 'check':
      tone(ac, 880, 0, 0.12, 'sine', 0.2);
      tone(ac, 660, 0.12, 0.14, 'sine', 0.18);
      break;
    case 'promote':
      [523, 659, 784].forEach((f, i) => tone(ac, f, i * 0.07, 0.12, 'sine', 0.18));
      break;
    case 'gameEnd':
      [784, 659, 523, 392].forEach((f, i) => tone(ac, f, i * 0.12, 0.22, 'sine', 0.18));
      break;
    case 'illegal':
      tone(ac, 140, 0, 0.12, 'sawtooth', 0.06);
      break;
  }
}
