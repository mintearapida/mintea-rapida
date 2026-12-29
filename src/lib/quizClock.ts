/**
 * P43 — regula unică de expirare pentru LightningQuiz, independentă de
 * cronometrul browserului.
 *
 * Regula:
 *  1. Timpul se măsoară ca diferențe de `performance.now()` între evaluări, nu
 *     ca numărul de tick-uri ale `setInterval`. Tab-urile în fundal au tick-uri
 *     încetinite (throttling) — diferența reală de timp se recuperează la
 *     următoarea evaluare, deci un tick întârziat nu adaugă și nu pierde timp.
 *  2. Timpul în care pagina e ascunsă (`document.hidden`) NU se numără, nici
 *     pentru jucător, nici împotriva lui. Revenirea nu reia de la zero.
 *  3. Un salt mare (ex. laptop în sleep) e tăiat la limita întrebării.
 *  4. Expirarea e `elapsed >= limit`. La limită exactă expiră.
 *  5. Răspunsul și expirarea concurează pentru aceeași „poartă”: primul care
 *     revendică rezultatul câștigă, celălalt e ignorat — un singur rezultat.
 */

export interface QuizClock {
  /** Milisecunde consumate din întrebarea curentă. */
  elapsedMs: number;
  /** Ultimul moment (performance.now) la care s-a evaluat ceasul. */
  lastTickMs: number;
}

export function startClock(nowMs: number): QuizClock {
  return { elapsedMs: 0, lastTickMs: nowMs };
}

/**
 * Avansează ceasul până la `nowMs`. Întoarce ceasul nou și deltele numărate.
 * Când pagina nu e vizibilă, nimic nu se numără, dar `lastTickMs` avansează.
 */
export function advanceClock(
  clock: QuizClock,
  nowMs: number,
  visible: boolean,
  limitMs: number,
): QuizClock {
  const raw = nowMs - clock.lastTickMs;
  const counted = visible && raw > 0 ? Math.min(raw, Math.max(0, limitMs - clock.elapsedMs)) : 0;
  return { elapsedMs: clock.elapsedMs + counted, lastTickMs: nowMs };
}

/** Regula de expirare: la limită exactă sau peste, întrebarea a expirat. */
export function isExpired(clock: QuizClock, limitMs: number): boolean {
  return clock.elapsedMs >= limitMs;
}

/**
 * Poarta de rezultat: un singur eveniment (răspuns sau expirare) e acceptat
 * pentru o întrebare. Se resetează doar la întrebarea următoare.
 */
export interface OutcomeGate {
  settled: boolean;
}

export function claimOutcome(gate: OutcomeGate): { accepted: boolean; gate: OutcomeGate } {
  if (gate.settled) return { accepted: false, gate };
  return { accepted: true, gate: { settled: true } };
}
