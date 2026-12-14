// Test de viteză de citire — logica de calcul (metoda din PDF):
//   v = (Q / T) × K  [cuvinte/min]
//   Q = numărul de cuvinte ale textului
//   T = minute + secunde/60, exprimat cu 2 zecimale
//   K = numărul de răspunsuri corecte / 10 (câte 0,1 fiecare)
import level1 from '../data/reading/level1.json';
import level2 from '../data/reading/level2.json';
import level3 from '../data/reading/level3.json';
import level4 from '../data/reading/level4.json';
import level5 from '../data/reading/level5.json';
import level6 from '../data/reading/level6.json';
import level1Ru from '../data/reading/ru/level1.json';
import level2Ru from '../data/reading/ru/level2.json';
import level3Ru from '../data/reading/ru/level3.json';
import level4Ru from '../data/reading/ru/level4.json';
import level5Ru from '../data/reading/ru/level5.json';
import level6Ru from '../data/reading/ru/level6.json';
import { getLang } from './i18n';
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
  texts: ReadingText[];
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

const RAW: ReadingText[][] = [
  level1 as unknown as ReadingText[],
  level2 as unknown as ReadingText[],
  level3 as unknown as ReadingText[],
  level4 as unknown as ReadingText[],
  level5 as unknown as ReadingText[],
  level6 as unknown as ReadingText[],
];

const RU_RAW: ReadingText[][] = [
  level1Ru as unknown as ReadingText[],
  level2Ru as unknown as ReadingText[],
  level3Ru as unknown as ReadingText[],
  level4Ru as unknown as ReadingText[],
  level5Ru as unknown as ReadingText[],
  level6Ru as unknown as ReadingText[],
];

/** Textele în limba curentă; RU cade pe RO când traducerea lipsește. */
export function langTexts(levelIndex: number): { texts: ReadingText[]; fallback: boolean } {
  const ru = RU_RAW[levelIndex] || [];
  if (getLang() === 'ru' && ru.length > 0) return { texts: ru, fallback: false };
  return { texts: RAW[levelIndex], fallback: getLang() === 'ru' };
}

export const READING_LEVELS: ReadingLevelDef[] = META.map((m, i) => ({
  ...m,
  n: i + 1,
  texts: RAW[i],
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
export function pickRandomText(level: ReadingLevelDef, excludeId?: string): ReadingText {
  const { texts: curTexts } = langTexts(level.n - 1);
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
