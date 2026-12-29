// ─────────────────────────────────────────────────────────────────
// i18n — comutare RO/RU pentru toată aplicația.
// Model: dicționar literal→rusă (translations.ts). `tr('text')` întoarce
// traducerea în RU sau textul original în RO. Textul negăsit cade pe RO.
// ─────────────────────────────────────────────────────────────────
import React, { useSyncExternalStore } from 'react';
import { RU } from './translations';

import { storage } from './storage';

// Interfața nu afișează emoji: orice text tradus trece prin stripEmoji.
const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{FE0F}]/gu;
export const stripEmoji = (s: string): string =>
  s.replace(EMOJI_RE, ' ').replace(/\s{2,}/g, ' ').trim();

export type Lang = 'ro' | 'ru';
const KEY = 'mr_lang';

function load(): Lang {
  try {
    const v = storage.getRaw(KEY);
    if (v === 'ro' || v === 'ru') return v;
    if (typeof navigator !== 'undefined' && (navigator.language || '').toLowerCase().startsWith('ru')) return 'ru';
  } catch {
    /* ignore */
  }
  return 'ro';
}

let lang: Lang = load();
// `<html lang>` corect pentru cititoare de ecran, despărțire în silabe și stiluri per-limbă
try {
  document.documentElement.lang = lang;
} catch {
  /* ignore */
}
const subs = new Set<() => void>();

export function getLang(): Lang {
  return lang;
}

export function setLang(l: Lang, persist = true): void {
  if (l === lang) return;
  lang = l;
  try {
    document.documentElement.lang = l;
    // P20: persist=false = comutare temporară (galeria /sistem-vizual) —
    // preferința persistentă (mr_lang) rămâne neatinsă; comportamentul implicit e neschimbat.
    if (persist) storage.setRaw(KEY, l);
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}

function subscribe(f: () => void): () => void {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => 'ro');
}

/**
 * Alegător bilingv reactiv pentru șiruri care nu trec prin dicționar:
 * `const bi = useBi(); bi('Salut', 'Привет')`. Se re-randează la schimbarea
 * limbii (folosește useLang) și respectă politica „interfața nu afișează emoji"
 * (stripEmoji, ca la `tr`). Înlocuiește helperii inline `txt`/`text` din ecrane.
 */
export function useBi(): (ro: string, ru: string) => string {
  const lang = useLang();
  return (ro: string, ru: string) => stripEmoji(lang === 'ru' ? ru : ro);
}

/** Traduce un text literal: RU din dicționar, altfel originalul (RO). */
let RU_NORM: Record<string, string> | null = null;
const normKey = (x: string): string => x.replace(/\\n/g, '\n').replace(/\s+/g, ' ').trim();

export function tr(s: string): string {
  if (lang !== 'ru') return stripEmoji(s);
  const hit = RU[s];
  if (hit !== undefined) return stripEmoji(hit.replace(/\\n/g, '\n'));
  // cautare toleranta: cheile pot contine \n literal sau whitespace diferit de sursa
  if (!RU_NORM) {
    RU_NORM = {};
    for (const k of Object.keys(RU)) RU_NORM[normKey(k)] = RU[k];
  }
  const nh = RU_NORM[normKey(s)];
  return stripEmoji(nh !== undefined ? nh.replace(/\\n/g, '\n') : s);
}

/** Componentă pentru text JSX: <Tx>Provocarea zilei</Tx> */
export const Tx: React.FC<{ children: string }> = ({ children }) => <>{tr(children)}</>;

/** P62: în română, după numere de la 20 în sus substantivul vine cu „de” (20 de zile, 101 de zile). */
export function roCountPrefix(n: number): string {
  return lang === 'ro' && n >= 20 ? 'de ' : '';
}

/** Numărul se afișează separat; aici se adaugă doar prefixul „de” și forma corectă. */
export function countWord(n: number, ro: [string, string], ru: [string, string, string]): string {
  return roCountPrefix(n) + plural(n, ro, ru);
}

/** Plural minimal RO/RU: plural(n, ['joc','jocuri'], ['игра','игры','игр']). */
export function plural(n: number, ro: [string, string], ru: [string, string, string]): string {
  if (lang === 'ro') return n === 1 ? ro[0] : ro[1];
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return ru[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return ru[1];
  return ru[2];
}
