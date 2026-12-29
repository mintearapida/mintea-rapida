// P47 — Test de citire: calculul vitezei verificat cu durate cunoscute, și
// textul se mărește odată cu setarea „text mare” (dimensiuni în rem, nu în px).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { computeReadingSpeed, formatClock, formatDuration } from '../reading';

describe('P47 — calculul vitezei cu durate cunoscute', () => {
  it('200 de cuvinte în 60 s, 10 răspunsuri corecte → 200 cuv/min', () => {
    const r = computeReadingSpeed(200, 60_000, 10);
    expect(r.minutes).toBe(1);
    expect(r.rawSpeed).toBe(200);
    expect(r.speed).toBe(200);
  });

  it('150 de cuvinte în 90 s (1,5 min), 8 corecte → 100 brut, 80 cu corecție', () => {
    const r = computeReadingSpeed(150, 90_000, 8);
    expect(r.minutes).toBe(1.5);
    expect(r.rawSpeed).toBe(100);
    expect(r.k).toBe(0.8);
    expect(r.speed).toBe(80);
  });

  it('T e rotunjit la 2 zecimale: 100 de cuvinte în 40 s → 0,67 min', () => {
    const r = computeReadingSpeed(100, 40_000, 10);
    expect(r.minutes).toBe(0.67);
    expect(r.rawSpeed).toBe(Math.round(100 / 0.67));
  });

  it('durata afișată corespunde: 90 s → „1 min 30 s”, cronometru „1:30”', () => {
    expect(formatDuration(90_000)).toBe('1 min 30 s');
    expect(formatClock(90_000)).toBe('1:30');
    expect(formatDuration(45_000)).toBe('45 s');
  });

  it('zero corecte → viteză 0 (fără împărțire la zero)', () => {
    expect(computeReadingSpeed(120, 60_000, 0).speed).toBe(0);
  });
});

describe('P47 — textul se poate mări', () => {
  it('paragraful de text folosește rem, nu px fix (ca setarea „text mare” să-l afecteze)', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/components/ReadingTest.tsx'), 'utf8');
    const block = src.slice(src.indexOf('<article'), src.indexOf('</article>'));
    expect(block).toContain('text-[1rem]');
    expect(block).not.toMatch(/text-\[\d+px\]/);
    expect(block).toContain('prose-65');
  });
});
