// Test de viteză de citire — logica de calcul (metoda din PDF):
//   v = (Q / T) × K  [cuvinte/min]
//   Q = numărul de cuvinte ale textului
//   T = minute + secunde/60, exprimat cu 2 zecimale
//   K = numărul de răspunsuri corecte / 10 (câte 0,1 fiecare)
import { getLang } from './i18n';

/* Textele se încarcă DINAMIC per nivel și per limbă (Next.js generează câte un chunk per fișier).
   Astfel, testul de citire nu mai cară ~1,2 MB de texte în bundle-ul inițial — se descarcă
   doar nivelul ales, în limba curentă. */
const roMods: Record<string, () => Promise<unknown>> = {
  '../data/reading/level1.json': () => import('../data/reading/level1.json'),
  '../data/reading/level2.json': () => import('../data/reading/level2.json'),
  '../data/reading/level3.json': () => import('../data/reading/level3.json'),
  '../data/reading/level4.json': () => import('../data/reading/level4.json'),
  '../data/reading/level5.json': () => import('../data/reading/level5.json'),
  '../data/reading/level6.json': () => import('../data/reading/level6.json'),
};
const ruMods: Record<string, () => Promise<unknown>> = {
  '../data/reading/ru/level1.json': () => import('../data/reading/ru/level1.json'),
  '../data/reading/ru/level2.json': () => import('../data/reading/ru/level2.json'),
  '../data/reading/ru/level3.json': () => import('../data/reading/ru/level3.json'),
  '../data/reading/ru/level4.json': () => import('../data/reading/ru/level4.json'),
  '../data/reading/ru/level5.json': () => import('../data/reading/ru/level5.json'),
  '../data/reading/ru/level6.json': () => import('../data/reading/ru/level6.json'),
};

const textsCache = new Map<string, ReadingText[]>();

async function loadRaw(lang: 'ro' | 'ru', levelIndex: number): Promise<ReadingText[]> {
  const key = `${lang}:${levelIndex}`;
  const hit = textsCache.get(key);
  if (hit) return hit;
  const path =
    lang === 'ru'
      ? `../data/reading/ru/level${levelIndex + 1}.json`
      : `../data/reading/level${levelIndex + 1}.json`;
  const mod = (lang === 'ru' ? ruMods : roMods)[path];
  const texts = mod ? ((await mod()) as { default: ReadingText[] }).default : [];
  textsCache.set(key, texts);
  return texts;
}
import { storage } from './storage';

export interface ReadingQuestion {
  q: string;
  options: string[];
  answer: number;
}

export interface ReadingText {
  id: string;
  title: string;
  text: string;
  questions: ReadingQuestion[];
}

export interface ReadingLevelDef {
  n: number;
  name: string;
  emoji: string;
  words: [number, number];
  wordsLabel: string;
  color: string;
  lip: string;
}

export interface ReadingResult {
  /** Q — numărul de cuvinte */
  words: number;
  /** durata reală de citire, în milisecunde */
  elapsedMs: number;
  /** T — minute, cu 2 zecimale (min + sec/60) */
  minutes: number;
  /** K — coeficientul de înțelegere (corecte / 10) */
  k: number;
  /** viteza brută, fără corecție: Q / T */
  rawSpeed: number;
  /** v = (Q / T) × K, în cuvinte/min */
  speed: number;
  /** numărul de răspunsuri corecte (0–10) */
  correct: number;
}

const META: Array<Omit<ReadingLevelDef, 'n' | 'texts'>> = [
  {
    name: 'Începător',
    emoji: '🌱',
    words: [100, 150],
    wordsLabel: '100–150 cuvinte',
    color: 'var(--h-83eba6)',
    lip: 'var(--h-46bc70)',
  },
  {
    name: 'Curios',
    emoji: '📗',
    words: [180, 300],
    wordsLabel: '180–300 cuvinte',
    color: 'var(--h-a3d2f7)',
    lip: 'var(--h-4f96da)',
  },
  {
    name: 'Priceput',
    emoji: '📘',
    words: [350, 500],
    wordsLabel: '350–500 cuvinte',
    color: 'var(--h-ffe596)',
    lip: 'var(--h-d4af37)',
  },
  {
    name: 'Experimentat',
    emoji: '📙',
    words: [550, 700],
    wordsLabel: '550–700 cuvinte',
    color: 'var(--h-c7bdf3)',
    lip: 'var(--h-8577d0)',
  },
  {
    name: 'Expert',
    emoji: '📕',
    words: [750, 950],
    wordsLabel: '750–950 cuvinte',
    color: 'var(--h-ffc882)',
    lip: 'var(--h-e09a45)',
  },
  {
    name: 'Campion',
    emoji: '🏆',
    words: [1000, 1500],
    wordsLabel: '1000–1500 cuvinte',
    color: 'var(--h-f7a3a3)',
    lip: 'var(--h-d96a6a)',
  },
];


/** Textele în limba curentă (încărcate lazy); RU cade pe RO când traducerea lipsește. */
export async function langTexts(levelIndex: number): Promise<{ texts: ReadingText[]; fallback: boolean }> {
  const ru = getLang() === 'ru';
  if (ru) {
    const ruTexts = await loadRaw('ru', levelIndex);
    if (ruTexts.length > 0) return { texts: ruTexts, fallback: false };
  }
  return { texts: await loadRaw('ro', levelIndex), fallback: ru };
}

export const READING_LEVELS: ReadingLevelDef[] = META.map((m, i) => ({
  ...m,
  n: i + 1,
}));

/** Q — numărul de cuvinte (separare prin spații albe, ca `str.split()` în Python). */
export function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}

/**
 * Viteza de citire: v = (Q / T) × K.
 * T = minute + secunde/60, cu 2 zecimale (minim 0,01 pentru a evita împărțirea la 0).
 * K = corecte / 10 (0,1 pentru fiecare răspuns corect).
 */
export function computeReadingSpeed(
  words: number,
  elapsedMs: number,
  correct: number,
): ReadingResult {
  const seconds = Math.max(elapsedMs, 1000) / 1000;
  const minutes = Math.max(Math.round((seconds / 60) * 100) / 100, 0.01);
  const c = Math.min(10, Math.max(0, Math.round(correct)));
  const k = c / 10;
  const rawSpeed = words / minutes;
  return {
    words,
    elapsedMs,
    minutes,
    k,
    rawSpeed: Math.round(rawSpeed),
    speed: Math.round(rawSpeed * k),
    correct: c,
  };
}

/** Ceasul afișat în timpul citirii: „1:23”. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Durata pentru rezultat: „1 min 13 s” / „45 s”. */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m === 0) return `${s} s`;
  return `${m} min ${String(s).padStart(2, '0')} s`;
}

/** T afișat cu virgulă zecimală românească: „1,22”. */
export function formatMinutes(minutes: number): string {
  return minutes.toFixed(2).replace('.', ',');
}

/** K afișat românește: „0,8”. */
export function formatK(k: number): string {
  return k.toFixed(1).replace('.', ',');
}

/** Alege un text aleatoriu din nivel (opțional, diferit de un text exclus). */
export async function pickRandomText(level: ReadingLevelDef, excludeId?: string): Promise<ReadingText> {
  const { texts: curTexts } = await langTexts(level.n - 1);
  const pool = excludeId ? curTexts.filter((t) => t.id !== excludeId) : curTexts;
  const list = pool.length > 0 ? pool : curTexts;
  return list[Math.floor(Math.random() * list.length)];
}

/* ---------- Recorduri personale (localStorage per utilizator, separate de scorurile jocurilor) ---------- */

const recordsKey = (userId: string) => `mr_read_best_${userId}`;

export function loadReadRecords(userId: string): Record<string, number> {
  try {
    const raw = storage.getRaw(recordsKey(userId));
    const parsed = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveReadRecords(userId: string, records: Record<string, number>): void {
  try {
    storage.setRaw(recordsKey(userId), JSON.stringify(records));
  } catch {
    /* spațiu de stocare indisponibil — recordurile rămân doar pentru sesiune */
  }
}

/** Mesaj de încurajare în funcție de viteza calculată (cuvinte/min). */
export function speedMessage(speed: number): string {
  if (speed < 100) return 'Un început frumos! Cu exercițiu, viteza crește de la o săptămână la alta.';
  if (speed < 200) return 'Viteză bună! Ești pe drumul cel bun — continuă să citești cu plăcere.';
  if (speed < 300) return 'Foarte bine! Citești într-un ritm minunat pentru vârsta ta.';
  if (speed < 400) return 'Excelent! Ești un cititor rapid și sigur.';
  if (speed < 550) return 'Uimitor! Viteza ta este peste medie — ești un adevărat campion al lecturii.';
  return 'Extraordinar! Citești fulgerător și păstrezi înțelegerea — o combinație rară!';
}
