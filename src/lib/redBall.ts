// „Bila Roșie" — logica pură a rundei: plan de schimbări, răspuns, dificultate pe nivele.
// Fără DOM: testabilă determinist cu un rng injectat.
//
// Mecanica: la intro biluțele sunt colorate și roșia pulsează cu inel auriu.
// La amestecare TOATE devin identice (camuflaj), dar biluțele rămân mereu
// vizibile — jocul e de ATENȚIE (urmărește roșia cu ochii), nu de ghicit.

export const ROUNDS_PER_LEVEL = 5;

/** O schimbare = una sau două perechi de poziții care se interschimbă simultan. */
export type SwapStep = Array<[number, number]>;

export interface RoundPlan {
  /** Câte biluțe sunt pe siluetă (inclusiv roșia). */
  balls: number;
  /** Indexul bilei țintă (roșia), 0..balls-1. */
  target: number;
  /** Pașii de schimbare: fiecare pas = 1–2 perechi de poziții. */
  steps: SwapStep[];
  /** Milisecunde per pas de schimbare (scade cu runda). */
  speed: number;
  /** Indicii pașilor care se petrec în întuneric (schimbul e nevăzut). */
  hiddenSteps: number[];
}

/** Paleta de momeli — culori văzute DOAR la intro (la amestecare e camuflaj). */
export const DECOY_COLORS: string[][] = [
  ['#2fd06a', '#3fa9f5'],
  ['#2fd06a', '#3fa9f5', '#b06aef'],
  ['#ff8a3d', '#ff5d8a', '#b06aef', '#3fa9f5'],
  ['#ff6b4a', '#e8455f', '#c23a6b', '#ff8a3d'],
];

export const TARGET_COLOR = '#e23b48';
export const CAMO_COLOR = '#5b4fc4';

/** Cât timp se văd culorile și inelul la intro, pe nivele (ms). */
export const INTRO_MS = [1800, 1400, 1000, 800];

const LV_BALLS = [3, 4, 5, 5];
const LV_STEPS = [3, 6, 9, 12];
const LV_SPEED = [1050, 800, 620, 470];

/**
 * Construiește planul unei runde: biluțele pornesc pe pozițiile 0..balls-1
 * (bila i pe poziția i) și se interschimbă conform pașilor.
 * `round` (0..4) crește ritmul și trișorii pe parcursul nivelului.
 */
export function planRound(lv: number, rng: () => number = Math.random, round = 0): RoundPlan {
  const i = Math.max(0, Math.min(3, lv));
  const r = Math.max(0, Math.min(4, round));
  const balls = LV_BALLS[i];
  // Spre finalul nivelului: încă un pas de schimbare.
  const stepCount = LV_STEPS[i] + (r >= 3 ? 1 : 0);
  // Rundele târzii sunt mai rapide (până la ~22% mai iuți la runda 5).
  const speed = Math.round(LV_SPEED[i] * (1 - r * 0.055));
  const steps: SwapStep[] = [];

  for (let s = 0; s < stepCount; s++) {
    // Schimbări simultane (mai multe bile în mișcare odată): L3 din 4 în 4 pași,
    // L4 din 3 în 3 — atenție mai greu de împărțit, dar totul rămâne vizibil.
    const double = (i === 2 && s % 4 === 3) || (i === 3 && s % 3 === 2);
    const a = Math.floor(rng() * balls);
    let b = Math.floor(rng() * balls);
    if (b === a) b = (a + 1 + Math.floor(rng() * (balls - 1))) % balls;
    const step: SwapStep = [[a, b]];
    if (double && balls >= 4) {
      const free = [0, 1, 2, 3, 4].filter((p) => p < balls && p !== a && p !== b);
      if (free.length >= 2) {
        const c = free[Math.floor(rng() * free.length)];
        const rest = free.filter((p) => p !== c);
        const d = rest[Math.floor(rng() * rest.length)];
        step.push([c, d]);
      }
    }
    steps.push(step);
  }

  return { balls, target: Math.floor(rng() * balls), steps, speed };
}

/**
 * Poziția finală a bilei țintă după toți pașii (bila pornește pe poziția `target`).
 * Fiecare pereche [a, b] schimbă între ele biluțele aflate pe pozițiile a și b.
 */
export function answerOf(plan: RoundPlan): number {
  const posOf = Array.from({ length: plan.balls }, (_, i) => i);
  for (const step of plan.steps) {
    for (const [a, b] of step) {
      const ballA = posOf.indexOf(a);
      const ballB = posOf.indexOf(b);
      if (ballA !== -1) posOf[ballA] = b;
      if (ballB !== -1) posOf[ballB] = a;
    }
  }
  return posOf[plan.target];
}

/**
 * Pozițiile tuturor biluțelor după fiecare pas (pentru animație):
 * `trace[0]` = starea inițială, `trace[k+1]` = starea după pasul k.
 * Fiecare stare = poziția fiecărei bile: state[ball] = poziție.
 */
export function traceOf(plan: RoundPlan): number[][] {
  const states: number[][] = [Array.from({ length: plan.balls }, (_, i) => i)];
  const cur = states[0].slice();
  for (const step of plan.steps) {
    for (const [a, b] of step) {
      const ballA = cur.indexOf(a);
      const ballB = cur.indexOf(b);
      if (ballA !== -1) cur[ballA] = b;
      if (ballB !== -1) cur[ballB] = a;
    }
    states.push(cur.slice());
  }
  return states;
}
