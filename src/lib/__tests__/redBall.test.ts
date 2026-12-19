import { describe, it, expect } from 'vitest';
import {
  ROUNDS_PER_LEVEL,
  planRound,
  answerOf,
  traceOf,
  DECOY_COLORS,
  TARGET_COLOR,
  CAMO_COLOR,
  INTRO_MS,
} from '../redBall';

/** RNG determinist mic (mulberry32) pentru teste fără flakiness. */
function seeded(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Bila Roșie — planRound', () => {
  it('fiecare nivel are biluțe, pași și viteză specifice', () => {
    const rng = seeded(1);
    const l0 = planRound(0, rng, 0);
    const l1 = planRound(1, rng, 0);
    const l2 = planRound(2, rng, 0);
    const l3 = planRound(3, rng, 0);
    expect([l0.balls, l1.balls, l2.balls, l3.balls]).toEqual([3, 4, 5, 5]);
    expect([l0.steps.length, l1.steps.length, l2.steps.length, l3.steps.length]).toEqual([3, 6, 9, 12]);
    expect(l0.speed).toBeGreaterThan(l1.speed);
    expect(l1.speed).toBeGreaterThan(l2.speed);
    expect(l2.speed).toBeGreaterThan(l3.speed);
  });

  it('rundele târzii devin mai rapide și pot adăuga un pas', () => {
    const rng = seeded(2);
    const r0 = planRound(2, rng, 0);
    const r4 = planRound(2, rng, 4);
    expect(r4.speed).toBeLessThan(r0.speed);
    expect(r4.steps.length).toBe(r0.steps.length + 1);
  });

  it('schimbările simultane apar la nivelele 3–4 (atenție împărțită, totul vizibil)', () => {
    const rng = seeded(3);
    // L1 și L2: doar schimbări simple
    for (let r = 0; r < 5; r++) {
      expect(planRound(0, rng, r).steps.every((s) => s.length === 1)).toBe(true);
      expect(planRound(1, rng, r).steps.every((s) => s.length === 1)).toBe(true);
    }
    // L3 și L4: unele pași mișcă două perechi simultan
    expect(planRound(2, rng, 1).steps.some((s) => s.length === 2)).toBe(true);
    expect(planRound(3, rng, 1).steps.some((s) => s.length === 2)).toBe(true);
  });

  it('pașii sunt perechi valide de poziții distincte', () => {
    const rng = seeded(4);
    for (let lv = 0; lv < 4; lv++) {
      for (let r = 0; r < 5; r++) {
        const plan = planRound(lv, rng, r);
        for (const step of plan.steps) {
          expect(step.length).toBeGreaterThanOrEqual(1);
          expect(step.length).toBeLessThanOrEqual(2);
          const used = new Set<number>();
          for (const [a, b] of step) {
            expect(a).not.toBe(b);
            expect(a).toBeGreaterThanOrEqual(0);
            expect(b).toBeGreaterThanOrEqual(0);
            expect(a).toBeLessThan(plan.balls);
            expect(b).toBeLessThan(plan.balls);
            expect(used.has(a)).toBe(false);
            expect(used.has(b)).toBe(false);
            used.add(a);
            used.add(b);
          }
        }
      }
    }
  });

  it('la nivel 4 unele pași schimbă două perechi simultan', () => {
    const rng = seeded(5);
    const plan = planRound(3, rng, 1);
    expect(plan.steps.some((s) => s.length === 2)).toBe(true);
    // toate schimbările rămân vizibile (fără pași ascunși) — doar perechi
    for (const s of plan.steps) expect(s.length).toBeLessThanOrEqual(2);
  });

  it('ținta pornește pe o poziție validă', () => {
    const rng = seeded(6);
    for (let lv = 0; lv < 4; lv++) {
      const plan = planRound(lv, rng, 2);
      expect(plan.target).toBeGreaterThanOrEqual(0);
      expect(plan.target).toBeLessThan(plan.balls);
    }
  });
});

describe('Bila Roșie — answerOf & traceOf', () => {
  it('răspunsul rămâne pe o poziție validă și coincide cu trasabilitatea', () => {
    const rng = seeded(7);
    for (let lv = 0; lv < 4; lv++) {
      for (let k = 0; k < 25; k++) {
        const plan = planRound(lv, rng, k % 5);
        const answer = answerOf(plan);
        expect(answer).toBeGreaterThanOrEqual(0);
        expect(answer).toBeLessThan(plan.balls);
        const trace = traceOf(plan);
        expect(trace).toHaveLength(plan.steps.length + 1);
        expect(trace[trace.length - 1][plan.target]).toBe(answer);
      }
    }
  });

  it('la un moment dat roșia chiar se mișcă (nu stă pe loc mereu)', () => {
    let moved = 0;
    for (let s = 0; s < 40; s++) {
      const plan = planRound(2, seeded(100 + s), 2);
      if (answerOf(plan) !== plan.target) moved++;
    }
    expect(moved).toBeGreaterThan(20);
  });

  it('este determinist: același seed = același plan', () => {
    const a = planRound(3, seeded(42), 3);
    const b = planRound(3, seeded(42), 3);
    expect(a).toEqual(b);
    expect(answerOf(a)).toBe(answerOf(b));
  });
});

describe('Bila Roșie — culori și intro', () => {
  it('fiecare nivel are cel puțin 2 culori de momeli, distincte de roșu și de camuflaj', () => {
    for (const set of DECOY_COLORS) {
      expect(set.length).toBeGreaterThanOrEqual(2);
      for (const c of set) {
        expect(c).not.toBe(TARGET_COLOR);
        expect(c).not.toBe(CAMO_COLOR);
      }
    }
  });

  it('intro mai scurt pe nivele grele (mai puțin timp de memorat)', () => {
    expect(INTRO_MS[0]).toBeGreaterThan(INTRO_MS[1]);
    expect(INTRO_MS[1]).toBeGreaterThan(INTRO_MS[2]);
    expect(INTRO_MS[2]).toBeGreaterThan(INTRO_MS[3]);
  });

  it('runda are 5 întrebări ca modelul de scor X/5', () => {
    expect(ROUNDS_PER_LEVEL).toBe(5);
  });
});
