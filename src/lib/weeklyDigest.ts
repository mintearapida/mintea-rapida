/**
 * P2-2: digest săptămânal pentru părinte — sumar DECLARATIV al ultimelor 7
 * zile din datele reale (fără interpretare, fără concluzii — regula §2).
 * Modul PUR (fără dependențe de UI): primește funcția de traducere ca
 * parametru — UI-ul trece `tr`, ruta de email trece identitatea (textele
 * cheie sunt deja în română).
 */
import type { ProgressData } from './progress';

export interface DigestInput {
  /** Ultimele 14 zile din progres (zilele sunt consecutive, azi = ultima). */
  daily: ProgressData['daily'];
  /** Rândurile recente (au timestamp pentru a filtra la 7 zile). */
  recent: Array<{ at: number; gameId: string }>;
}

export interface DigestSummary {
  /** Eticheta perioadei, tradusă. */
  periodLabel: string;
  /** Rânduri de tip „Runde jucate: 12" — doar cifre reale. */
  lines: string[];
  /** Jocul cel mai des jucat în săptămână, dacă există date. */
  topGame: string | null;
  hasData: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Sumarul ultimelor 7 zile (datele existente, fără extrapolări). */
export function buildDigest(
  input: DigestInput,
  translate: (s: string) => string = (s) => s,
  now = Date.now(),
): DigestSummary {
  const week = Object.entries(input.daily)
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .slice(-7)
    .map(([, d]) => d);
  const plays = week.reduce((s, d) => s + (d.plays || 0), 0);
  const records = week.reduce((s, d) => s + (d.records || 0), 0);
  const stars = week.reduce((s, d) => s + (d.starsEarned || 0), 0);

  const counts: Record<string, number> = {};
  for (const r of input.recent) {
    if (r.at >= now - 7 * DAY_MS) counts[r.gameId] = (counts[r.gameId] || 0) + 1;
  }
  const topGameId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const periodLabel =
    translate('Perioada:') +
    ' ' +
    new Date(now - 7 * DAY_MS).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' }) +
    ' – ' +
    new Date(now).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' });

  const hasData = plays > 0 || records > 0 || stars > 0;
  const lines = hasData
    ? [
        translate('Runde jucate:') + ' ' + plays,
        translate('Recorduri doborâte:') + ' ' + records,
        translate('Stele câștigate:') + ' ' + stars,
      ]
    : [translate('Fără date pentru această săptămână.')];

  return { periodLabel, lines, topGame: topGameId, hasData };
}
