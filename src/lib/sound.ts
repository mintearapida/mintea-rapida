import { storage } from './storage';

let ctx: AudioContext | null = null;
let enabled: boolean = storage.get<boolean>('mr_sound') ?? true;
let vibEnabled: boolean = storage.get<boolean>('mr_vib') ?? true;

function buzz(pattern: number | number[]) {
  if (!vibEnabled || typeof navigator === 'undefined') return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported environments
  }
}

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  dur = 0.11,
  type: OscillatorType = 'sine',
  vol = 0.11,
  delay = 0,
  slideTo?: number
) {
  const ac = getCtx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // ignore audio scheduling issues
  }
}

const SIMON_NOTES = [261.63, 329.63, 392.0, 523.25, 587.33, 659.25];

export const sfx = {
  isEnabled: () => enabled,
  setEnabled(v: boolean) {
    enabled = v;
    storage.set('mr_sound', v);
    if (v) tone(523.25, 0.08, 'triangle', 0.09);
  },
  isVibrateEnabled: () => vibEnabled,
  setVibrateEnabled(v: boolean) {
    vibEnabled = v;
    storage.set('mr_vib', v);
    if (v) buzz(14);
  },
  tap() {
    tone(440, 0.055, 'triangle', 0.06, 0, 520);
  },
  flip() {
    tone(360, 0.07, 'sine', 0.06, 0, 540);
  },
  ok() {
    tone(523.25, 0.09, 'triangle', 0.11, 0);
    tone(659.25, 0.13, 'triangle', 0.11, 0.06);
    buzz(12);
  },
  streak() {
    tone(523.25, 0.08, 'triangle', 0.11, 0);
    tone(659.25, 0.08, 'triangle', 0.11, 0.05);
    tone(783.99, 0.15, 'triangle', 0.12, 0.1);
    buzz([10, 25, 14]);
  },
  match() {
    tone(587.33, 0.09, 'sine', 0.11, 0);
    tone(880, 0.16, 'sine', 0.11, 0.07);
    buzz(14);
  },
  bad() {
    tone(240, 0.12, 'sawtooth', 0.055, 0, 175);
    buzz([24, 30, 24]);
  },
  move() {
    tone(290, 0.06, 'triangle', 0.08, 0, 210);
    buzz(10);
  },
  capture() {
    tone(330, 0.08, 'square', 0.045, 0, 180);
    tone(480, 0.07, 'triangle', 0.07, 0.04);
    buzz(18);
  },
  simon(index: number) {
    const f = SIMON_NOTES[index % SIMON_NOTES.length];
    tone(f, 0.24, 'triangle', 0.13);
  },
  tick() {
    tone(660, 0.05, 'sine', 0.05);
  },
  countdown(go = false) {
    if (go) {
      tone(783.99, 0.16, 'triangle', 0.12, 0, 1046.5);
      buzz(18);
    } else {
      tone(523.25, 0.09, 'triangle', 0.09);
    }
  },
  badge() {
    tone(587.33, 0.09, 'triangle', 0.11, 0);
    tone(739.99, 0.09, 'triangle', 0.11, 0.08);
    tone(880, 0.11, 'triangle', 0.12, 0.16);
    tone(1174.66, 0.25, 'triangle', 0.13, 0.24);
  },
  record() {
    tone(523.25, 0.11, 'triangle', 0.12, 0);
    tone(659.25, 0.11, 'triangle', 0.12, 0.09);
    tone(783.99, 0.11, 'triangle', 0.12, 0.18);
    tone(1046.5, 0.28, 'triangle', 0.14, 0.27);
    buzz([18, 40, 18, 40, 32]);
  },
  finish() {
    tone(440, 0.1, 'triangle', 0.1, 0);
    tone(554.37, 0.1, 'triangle', 0.1, 0.08);
    tone(659.25, 0.2, 'triangle', 0.11, 0.16);
    buzz(16);
  },
};
