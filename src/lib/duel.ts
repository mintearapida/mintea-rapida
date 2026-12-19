// Duel cu link — provocare asincronă între prieteni, fără server.
// Tot ce e nevoie e codificat ÎN link (semnța întrebărilor, numele și scorul
// provocatorului). Cine deschide linkul joacă exact aceleași întrebări.

import { storage } from './storage';
import { tr } from './i18n';

export interface DuelChallenge {
  v: 1;
  /** Semința întrebărilor (aceleași întrebări pentru ambii jucători). */
  seed: number;
  /** Numele provocatorului (curățat). */
  name: string;
  /** Scorul provocatorului: răspunsuri corecte (0..5). */
  correct: number;
  /** Timpul activ al provocatorului (ms). */
  timeMs: number;
  ts: number;
}

export interface DuelResultPayload {
  v: 1;
  /** Provocarea originală (ca să se poată afișa verdictul). */
  ch: DuelChallenge;
  myName: string;
  myCorrect: number;
  myTimeMs: number;
  ts: number;
}

export type DuelVerdict = 'win' | 'lose' | 'draw';

const CH_SIZE = 5;

// ── Codificare base64url (unicode-safe) ──────────────────────────

function b64urlEncode(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(code: string): string | null {
  try {
    const padded = code.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/** Sumă de control simplă peste payload — protejează împotriva linkurilor stricate. */
function checksum(payload: unknown): number {
  const s = JSON.stringify(payload);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ── Nume ─────────────────────────────────────────────────────────

/** Curăță numele afișat: fără control-chars, max 24 caractere, sigur de afișat. */
export function sanitizeName(raw: string): string {
  const cleaned = (raw || '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
  return cleaned || tr('Un prieten');
}

// ── Verdict ──────────────────────────────────────────────────────

/**
 * Câștigă cine are mai multe răspunsuri corecte.
 * La egalitate câștigă timpul activ mai mic; dacă și timpul e egal — remiză.
 */
export function verdict(
  myCorrect: number,
  myTimeMs: number,
  oppCorrect: number,
  oppTimeMs: number
): DuelVerdict {
  if (myCorrect !== oppCorrect) return myCorrect > oppCorrect ? 'win' : 'lose';
  if (Math.round(myTimeMs / 100) !== Math.round(oppTimeMs / 100)) {
    return myTimeMs < oppTimeMs ? 'win' : 'lose';
  }
  return 'draw';
}

// ── Codec provocare / rezultat ───────────────────────────────────

/** Aduce o provocare la forma canonică (aceeași la encode și decode). */
function normalizeChallenge(input: Partial<DuelChallenge>): DuelChallenge {
  return {
    v: 1,
    seed: (input.seed ?? 0) >>> 0,
    name: sanitizeName(typeof input.name === 'string' ? input.name : ''),
    correct: Math.max(0, Math.min(CH_SIZE, Math.floor(input.correct ?? 0))),
    timeMs: Math.max(0, Math.floor(input.timeMs ?? 0)),
    ts: typeof input.ts === 'number' ? Math.max(0, Math.floor(input.ts)) : 0,
  };
}

export function encodeChallenge(ch: DuelChallenge): string {
  const body = normalizeChallenge(ch);
  return b64urlEncode(JSON.stringify({ ...body, ck: checksum(body) }));
}

export function decodeChallenge(code: string): DuelChallenge | null {
  const text = b64urlDecode((code || '').trim());
  if (!text) return null;
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
  const { v, seed, correct, timeMs, ck } = obj;
  if (v !== 1 || typeof seed !== 'number' || typeof correct !== 'number' || typeof timeMs !== 'number') {
    return null;
  }
  const body = normalizeChallenge(obj as Partial<DuelChallenge>);
  if (checksum(body) !== (typeof ck === 'number' ? ck >>> 0 : -1)) return null;
  return body;
}

export function encodeResult(p: DuelResultPayload): string {
  const body: DuelResultPayload = {
    v: 1,
    ch: normalizeChallenge(p.ch),
    myName: sanitizeName(p.myName),
    myCorrect: Math.max(0, Math.min(CH_SIZE, Math.floor(p.myCorrect))),
    myTimeMs: Math.max(0, Math.floor(p.myTimeMs)),
    ts: Math.max(0, Math.floor(p.ts)),
  };
  return b64urlEncode(JSON.stringify({ ...body, ck: checksum(body) }));
}

export function decodeResult(code: string): DuelResultPayload | null {
  const text = b64urlDecode((code || '').trim());
  if (!text) return null;
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
  const { v, ch, myName, myCorrect, myTimeMs, ts, ck } = obj;
  if (v !== 1 || !ch || typeof myCorrect !== 'number' || typeof myTimeMs !== 'number') return null;
  const challenge = decodeChallenge(encodeChallenge(ch as DuelChallenge));
  if (!challenge) return null;
  const body: DuelResultPayload = {
    v: 1,
    ch: challenge,
    myName: typeof myName === 'string' ? sanitizeName(myName) : tr('Un prieten'),
    myCorrect: Math.max(0, Math.min(CH_SIZE, Math.floor(myCorrect))),
    myTimeMs: Math.max(0, Math.floor(myTimeMs)),
    ts: typeof ts === 'number' ? Math.max(0, Math.floor(ts)) : 0,
  };
  if (checksum(body) !== (typeof ck === 'number' ? ck >>> 0 : -1)) return null;
  return body;
}

// ── Statistici locale ────────────────────────────────────────────

export interface DuelStats {
  played: number;
  wins: number;
  losses: number;
  draws: number;
  history: Array<{
    at: number;
    verdict: DuelVerdict;
    myCorrect: number;
    oppCorrect: number;
    oppName: string;
  }>;
}

const STATS_KEY = 'mr_duel_stats';
const HISTORY_LIMIT = 20;

export function loadDuelStats(): DuelStats {
  const raw = storage.get<Partial<DuelStats>>(STATS_KEY);
  const base: DuelStats = { played: 0, wins: 0, losses: 0, draws: 0, history: [] };
  if (!raw || typeof raw !== 'object') return base;
  const history = Array.isArray(raw.history) ? raw.history.slice(0, HISTORY_LIMIT) : [];
  return {
    played: Math.max(0, Math.floor(raw.played ?? 0)),
    wins: Math.max(0, Math.floor(raw.wins ?? 0)),
    losses: Math.max(0, Math.floor(raw.losses ?? 0)),
    draws: Math.max(0, Math.floor(raw.draws ?? 0)),
    history,
  };
}

export function saveDuelStats(stats: DuelStats): void {
  storage.set(STATS_KEY, stats);
}

export function recordDuel(
  stats: DuelStats,
  v: DuelVerdict,
  myCorrect: number,
  oppCorrect: number,
  oppName: string,
  at = Date.now()
): DuelStats {
  return {
    played: stats.played + 1,
    wins: stats.wins + (v === 'win' ? 1 : 0),
    losses: stats.losses + (v === 'lose' ? 1 : 0),
    draws: stats.draws + (v === 'draw' ? 1 : 0),
    history: [{ at, verdict: v, myCorrect, oppCorrect, oppName }, ...stats.history].slice(0, HISTORY_LIMIT),
  };
}

// ── Rutare pe hash ───────────────────────────────────────────────

export type HashRoute =
  | { kind: 'provocare'; code: string }
  | { kind: 'rezultat'; code: string };

export function parseHash(hash: string): HashRoute | null {
  const m = /^#\/(provocare|rezultat)\/([A-Za-z0-9_-]+)$/.exec(hash || '');
  if (!m) return null;
  return { kind: m[1] as 'provocare' | 'rezultat', code: m[2] };
}

/** URL-ul complet de partajat pentru un cod de provocare/rezultat. */
export function buildShareUrl(kind: 'provocare' | 'rezultat', code: string): string {
  const base =
    typeof location !== 'undefined' && location.href
      ? `${location.origin}${location.pathname}`
      : 'https://mintearapida.md/';
  return `${base}#/${kind}/${code}`;
}
