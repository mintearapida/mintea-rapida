// Curs: Matematică pentru clasele 1–4.
// Conținutul este definit în RO (sursa de adevăr) și RU (rescris natural, alături).
// Datele de conținut trăiesc în courseMathContent.ts; aici rămâne logica.

import { storage } from './storage';

export type {
  LangText,
  TheoryCard,
  SolvedEx,
  PracticeEx,
  ChapterDef,
  CourseDef,
} from './courseMathContent';
export { MATH_COURSE } from './courseMathContent';

/** Mărimea unei runde de exerciții (trasă din bancă, fără repetiții). */
export const PRACTICE_ROUND = 12;

/**
 * Clasificarea unui răspuns pentru recapitulare:
 * - „direct”   — corect din prima încercare (punct competitiv);
 * - „asistat”  — greșit întâi, apoi corect (zero puncte competitive);
 * - „în lucru” — nerezolvat încă;
 * - „neînceput” — fără încercări.
 */
export type Rezultat = 'neînceput' | 'în lucru' | 'direct' | 'asistat';

export function rezultat(incercari: boolean[]): Rezultat {
  if (!incercari.length) return 'neînceput';
  if (incercari[0]) return 'direct';
  return incercari.includes(true) ? 'asistat' : 'în lucru';
}

/** Rundă în desfășurare, pentru reluare: „Continuă de la întrebarea N”. */
export interface WipRound {
  /** Indicii întrebărilor din runda curentă. */
  round: number[];
  /** Poziția următoarei întrebări (0 = la început). */
  idx: number;
  /** Scorul obținut până acum în rundă (numai la prima încercare). */
  score: number;
}

export interface CourseProgress {
  scores: Record<string, number>;
  seen: Record<string, number[]>;
  wip: Record<string, WipRound>;
}

export function loadCourseProgress(): CourseProgress {
  try {
    const raw = storage.getRaw('mr_course_math');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CourseProgress>;
      if (parsed && typeof parsed.scores === 'object' && parsed.scores) {
        const seen: Record<string, number[]> = {};
        if (parsed.seen && typeof parsed.seen === 'object') {
          for (const [k, v] of Object.entries(parsed.seen)) {
            if (Array.isArray(v)) seen[k] = [...new Set(v.filter((n) => Number.isInteger(n)))].slice(-200);
          }
        }
        const wip: Record<string, WipRound> = {};
        if (parsed.wip && typeof parsed.wip === 'object') {
          for (const [k, v] of Object.entries(parsed.wip)) {
            // P35 — date valide doar dacă poziția și scorul au sens față de rundă;
            // altfel runda se ignoră și utilizatorul pornește de la capăt (fără cifre greșite).
            if (
              v &&
              Array.isArray(v.round) &&
              v.round.length >= 1 &&
              v.round.length <= 50 &&
              v.round.every((n) => Number.isInteger(n)) &&
              Number.isInteger(v.idx) &&
              v.idx >= 0 &&
              v.idx < v.round.length &&
              Number.isInteger(v.score) &&
              v.score >= 0 &&
              v.score <= v.idx
            ) {
              wip[k] = { round: [...v.round], idx: v.idx, score: v.score };
            }
          }
        }
        return { scores: { ...parsed.scores }, seen, wip };
      }
    }
  } catch {
    // ignore
  }
  return { scores: {}, seen: {}, wip: {} };
}

export function saveCourseProgress(progress: CourseProgress): void {
  try {
    storage.setRaw('mr_course_math', JSON.stringify(progress));
  } catch {
    // ignore quota/private-mode errors
  }
}

/**
 * Trage o rundă de întrebări din bancă: întâi cele nevăzute, apoi repetări.
 * Niciodată aceeași întrebare de două ori într-o rundă.
 */
export function pickPracticeRound(
  seen: number[] | undefined,
  poolSize: number,
  roundSize = PRACTICE_ROUND,
): number[] {
  const n = Math.min(roundSize, poolSize);
  const seenSet = new Set(seen ?? []);
  const shuffle = (arr: number[]): number[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const all = Array.from({ length: poolSize }, (_, i) => i);
  const unseen = shuffle(all.filter((i) => !seenSet.has(i)));
  const repeats = shuffle(all.filter((i) => seenSet.has(i)));
  return [...unseen, ...repeats].slice(0, n);
}

export function starsFor(score: number, total: number): number {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.83) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}

/**
 * P45 — pasul de răspuns al unei întrebări de exercițiu (fără efecte secundare).
 *
 * Calea: greșeală → indiciu (dacă există) → „Încearcă din nou” sau „Vezi răspunsul”
 * → răspuns corect ajutat. Regula de punctaj: un punct numai dacă răspunsul
 * corect vine la PRIMA încercare a întrebării; un răspuns corect după o greșeală
 * (cu sau fără indiciu) e „asistat” și nu aduce punct.
 */
export interface PickState {
  attempts: boolean[];
  attempted: boolean;
  revealed: boolean;
}

export interface PickResult extends PickState {
  awardPoint: boolean;
}

export function applyPick(prev: PickState, ok: boolean, hasHint: boolean): PickResult {
  const attempts = [...prev.attempts, ok];
  if (ok) {
    // punctul se acordă numai la prima încercare; după o greșeală, răspunsul e „asistat”
    return { attempts, attempted: true, revealed: prev.revealed, awardPoint: !prev.attempted };
  }
  // greșeală: întâi indiciu; a doua greșeală (cu indiciu) deschide răspunsul
  const revealed = prev.revealed || (hasHint && prev.attempts.length >= 1);
  return { attempts, attempted: true, revealed, awardPoint: false };
}
