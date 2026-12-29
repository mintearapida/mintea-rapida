/**
 * Serii derivare pentru graficele P1-1/P1-7 (SVG simplu, fără dependențe).
 * Toate funcțiile sunt pure: primesc date și returnează puncte — testabile.
 */
import type { DailyBucket, ProgressData } from './progress';

export interface DayPoint {
  day: string; // 'YYYY-MM-DD'
  value: number;
}

/** Ultimele `days` zile calendaristice (inclusiv azi), cu valoarea jocului din bestByGame. */
export function gameBestSeries(daily: Record<string, DailyBucket>, gameId: string, days = 30, now = new Date()): DayPoint[] {
  const out: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ day: key, value: daily[key]?.bestByGame[gameId] ?? 0 });
  }
  return out;
}

/** Stelele câștigate pe zi (ultimele `days` zile). */
export function starsPerDay(daily: Record<string, DailyBucket>, days = 14, now = new Date()): DayPoint[] {
  const out: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ day: key, value: daily[key]?.starsEarned ?? 0 });
  }
  return out;
}

export interface LastVsRecord {
  gameId: string;
  level: number;
  lastScore: number;
  record: number;
}

/**
 * P1-2: ultimul scor vs. recordul personal, per joc (cel mai recent joc per joc,
 * din istoricul local). `best` e harta `gameId_level` → record.
 */
export function lastVsRecord(progress: ProgressData, best: Record<string, number>): LastVsRecord[] {
  const seen = new Set<string>();
  const out: LastVsRecord[] = [];
  for (const r of progress.recent) {
    if (seen.has(r.gameId)) continue;
    seen.add(r.gameId);
    out.push({
      gameId: r.gameId,
      level: r.level,
      lastScore: r.score,
      record: best[`${r.gameId}_${r.level}`] ?? 0,
    });
    if (out.length >= 5) break;
  }
  return out;
}

/** Puncte pentru un sparkline SVG: normalizează valorile în [0..height]. */
export function sparkPoints(series: DayPoint[], width: number, height: number): string {
  const max = Math.max(1, ...series.map((p) => p.value));
  const step = series.length > 1 ? width / (series.length - 1) : width;
  return series
    .map((p, i) => `${(i * step).toFixed(1)},${(height - (p.value / max) * (height - 2) - 1).toFixed(1)}`)
    .join(' ');
}

/**
 * P38 — rezumat textual pentru grafic (echivalent pentru cititorii de ecran):
 * total, zilele cu activitate și cea mai bună zi. Zero înseamnă zi fără stele,
 * nu „lipsă de date”: `anyStars` separă cele două cazuri.
 */
export function starsSummary(points: DayPoint[]): { total: number; activeDays: number; bestDay: DayPoint | null; anyStars: boolean } {
  const total = points.reduce((s, p) => s + p.value, 0);
  const activeDays = points.filter((p) => p.value > 0).length;
  let bestDay: DayPoint | null = null;
  for (const p of points) if (p.value > 0 && (!bestDay || p.value > bestDay.value)) bestDay = p;
  return { total, activeDays, bestDay, anyStars: total > 0 };
}
