// Provocarea zilei — quiz fulger de 5 întrebări, IDENTIC pentru toți jucătorii
// într-o zi dată (semința derivă din dată). Rezultatele sunt comparabile între
// prieteni, iar linkul de duel refolosește același mecanism de generare.

import { generateQuizQuestion, type QuizQuestion } from './quizGenerators';
import { CURIOSITIES, makeCuriosityQuestion } from './curiosities';
import { shuf } from './constants';
import { storage } from './storage';
import { seedFromKey, withSeed } from './seedRandom';

export const CHALLENGE_SIZE = 5;
export const QUESTION_TIME_MS = 15_000;

/**
 * Tipuri de întrebări al căror CONȚINUT nu depinde de limbă (numere, forme,
 * zaruri, ceasuri, emoji). Textele întrebărilor se traduc prin tr(), deci
 * doi jucători în aceeași limbă văd identic; în limbi diferite văd aceeași
 * structură cu aceleași numere.
 */
export const CHALLENGE_POOL = [
  'calc',
  'cmp',
  'blank',
  'est',
  'seq',
  'even',
  'tbl',
  'tf',
  'mx',
  'dice',
  'logic',
  'pattern',
  'money',
  'clock',
  'back',
  'cal',
] as const;

export interface ChallengeItem {
  id: string;
  lv: number;
  /** Pentru id='curio': indexul curiozității în bancă (distinct în set). */
  fact?: number;
}

export interface ChallengePlay {
  dateKey: string;
  correct: number;
  total: number;
  /** Timp activ cumulat (ms) — fără pauze/pagină ascunsă. */
  timeMs: number;
  at: number;
  /** Antrenamentele nu se iau în seamă la serie/istoric oficial. */
  official?: boolean;
}

export interface ChallengeData {
  /** Cea mai bună încercare oficială per zi. */
  history: Record<string, ChallengePlay>;
  bestStreak: number;
}

const CHALLENGE_KEY = 'mr_challenge';

export function challengeKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Semința zilei — aceeași pentru orice utilizator, în orice fus orar. */
export function getChallengeSeed(dateKey: string): number {
  return seedFromKey(`mr-daily-v1:${dateKey}`);
}

/**
 * Selecția de întrebări dintr-o semință: 3 curiozități (fapte DISTINCTE, „de
 * ghicit”) + 2 provocări mecanice la nivel GREU, amestecate determinist.
 */
export function getChallengeItemsForSeed(seed: number): ChallengeItem[] {
  return withSeed(seed ^ 0x9e3779b9, () => {
    const facts = shuf(CURIOSITIES.map((_, i) => i)).slice(0, 3);
    const mechPool = [...CHALLENGE_POOL];
    for (let i = mechPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mechPool[i], mechPool[j]] = [mechPool[j], mechPool[i]];
    }
    const mech = mechPool.slice(0, 2);
    const slots: ChallengeItem[] = [
      { id: 'curio', lv: 2, fact: facts[0] },
      { id: mech[0], lv: 2 },
      { id: 'curio', lv: 2, fact: facts[1] },
      { id: mech[1], lv: 3 },
      { id: 'curio', lv: 2, fact: facts[2] },
    ];
    return shuf(slots);
  });
}

/** Selecția oficială a zilei (semința derivă din dată). */
export function getChallengeItems(dateKey: string): ChallengeItem[] {
  return getChallengeItemsForSeed(getChallengeSeed(dateKey));
}

/** Generează întrebările (React nodes) — reproductibil pentru (seed, items). */
export function generateChallengeQuestions(items: ChallengeItem[], seed: number): QuizQuestion[] {
  return withSeed(seed ^ 0xc2b2ae35, () =>
    items.map((it) =>
      it.id === 'curio' && typeof it.fact === 'number'
        ? makeCuriosityQuestion(CURIOSITIES[it.fact % CURIOSITIES.length])
        : generateQuizQuestion(it.id, it.lv, 0)
    )
  );
}

// ── Persistență ──────────────────────────────────────────────────

export function saveChallenge(data: ChallengeData): void {
  storage.set(CHALLENGE_KEY, data);
}

export function loadChallenge(): ChallengeData {
  const raw = storage.get<Partial<ChallengeData>>(CHALLENGE_KEY);
  const history: Record<string, ChallengePlay> = {};
  if (raw && raw.history && typeof raw.history === 'object') {
    for (const [k, v] of Object.entries(raw.history)) {
      if (
        /^\d{4}-\d{2}-\d{2}$/.test(k) &&
        v &&
        typeof v.correct === 'number' &&
        typeof v.timeMs === 'number' &&
        typeof v.total === 'number'
      ) {
        history[k] = {
          dateKey: k,
          correct: Math.max(0, Math.min(CHALLENGE_SIZE, Math.floor(v.correct))),
          total: CHALLENGE_SIZE,
          timeMs: Math.max(0, Math.floor(v.timeMs)),
          at: typeof v.at === 'number' ? v.at : Date.now(),
          official: true,
        };
      }
    }
  }
  const bestStreak =
    raw && typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak)
      ? Math.max(0, Math.floor(raw.bestStreak))
      : 0;
  return { history, bestStreak: Math.max(bestStreak, computeStreak(Object.keys(history)).best) };
}

function computeStreak(keys: string[], now = new Date()): { current: number; best: number } {
  const set = new Set(keys);
  const today = challengeKey(now);

  // Curentă: se numără azi dacă s-a jucat, altfel continuă de ieri
  let current = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(today)) cursor.setDate(cursor.getDate() - 1);
  while (set.has(challengeKey(cursor))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Cea mai lungă serie istorică
  const sorted = [...set].sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const ds of sorted) {
    const [y, m, d] = ds.split('-').map(Number);
    const ms = Date.UTC(y, m - 1, d);
    run = prev !== null && ms - prev === 86_400_000 ? run + 1 : 1;
    if (run > best) best = run;
    prev = ms;
  }
  return { current, best };
}

export interface ChallengeStreakInfo {
  current: number;
  best: number;
  playedToday: boolean;
  /** Ultimele 7 zile (cea mai veche prima). */
  last7: Array<{ key: string; played: boolean; isToday: boolean }>;
}

export function getChallengeStreak(
  history: Record<string, ChallengePlay>,
  now = new Date()
): ChallengeStreakInfo {
  const keys = Object.keys(history);
  const { current, best } = computeStreak(keys, now);
  const today = challengeKey(now);
  const last7: ChallengeStreakInfo['last7'] = [];
  for (let off = 6; off >= 0; off--) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - off);
    const k = challengeKey(dt);
    last7.push({ key: k, played: keys.includes(k), isToday: k === today });
  }
  return { current, best, playedToday: keys.includes(today), last7 };
}

/**
 * Înregistrează o încercare oficială. Se păstrează CEL MAI BUN rezultat al zilei
 * (mai multe corecte; la egalitate — timpul mai mic). Returnează noile date.
 */
export function recordChallengePlay(
  data: ChallengeData,
  play: ChallengePlay,
  now = new Date()
): ChallengeData {
  const prev = data.history[play.dateKey];
  const better =
    !prev ||
    play.correct > prev.correct ||
    (play.correct === prev.correct && play.timeMs < prev.timeMs);
  const history = better ? { ...data.history, [play.dateKey]: { ...play, official: true } } : data.history;
  const streak = getChallengeStreak(history, now);
  return { history, bestStreak: Math.max(data.bestStreak, streak.best) };
}

// ── Utilitare UI ─────────────────────────────────────────────────

/** Milisecunde până la miezul nopții (pentru numărătoarea inversă). */
export function msToMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
