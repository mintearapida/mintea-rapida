// P1-3: timp real de activitate — ceasul de sesiune (local) și agregarea în progres.
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startSessionClock } from '../sessionTime';
import { emptyProgress, mergeProgress } from '../progress';

describe('startSessionClock (P1-3)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-20T12:00:00'));
  });
  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  });

  it('livrează delta la fiecare interval, cât timp fila e vizibilă', () => {
    const deltas: number[] = [];
    const stop = startSessionClock((d) => deltas.push(d), 1000);
    vi.advanceTimersByTime(3000);
    stop();
    const total = deltas.reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThanOrEqual(2900); // ~3s (toleranță la ceas)
    expect(total).toBeLessThanOrEqual(3200);
  });

  it('la ascunderea filei se salvează imediat ce s-a acumulat', () => {
    const deltas: number[] = [];
    const stop = startSessionClock((d) => deltas.push(d), 60_000);
    vi.advanceTimersByTime(2000);
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(deltas.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(1900);
    stop();
  });

  it('oprirea ceasului curăță restul acumulat (nimic pierdut)', () => {
    const deltas: number[] = [];
    const stop = startSessionClock((d) => deltas.push(d), 60_000);
    vi.advanceTimersByTime(1500);
    stop(); // flush final
    expect(deltas.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(1400);
  });
});

describe('activeTimeMs în progres', () => {
  it('merge-ul păstrează cel mai mare timp (aceeași semantică precum ceilalți contoari)', () => {
    const a = { ...emptyProgress(), activeTimeMs: 1000 };
    const b = { ...emptyProgress(), activeTimeMs: 2500 };
    expect(mergeProgress(a, b).activeTimeMs).toBe(2500);
    expect(mergeProgress(b, a).activeTimeMs).toBe(2500);
    expect(mergeProgress(a, a).activeTimeMs).toBe(1000); // idempotent
  });
});
