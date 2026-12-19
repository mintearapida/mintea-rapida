import { describe, expect, it } from 'vitest';
import {
  READING_LEVELS,
  langTexts,
  computeReadingSpeed,
  countWords,
  formatClock,
  formatDuration,
  formatK,
  formatMinutes,
  speedMessage,
} from '../reading';

describe('countWords (Q)', () => {
  it('numără cuvintele separate prin spații', () => {
    expect(countWords('Soarele strălucește pe cer.')).toBe(4);
    expect(countWords('un singur cuvânt')).toBe(3);
    expect(countWords('mama  tata   copilul')).toBe(3);
  });

  it('ignoră spațiile de la capete și liniile noi', () => {
    expect(countWords('  doi  pași \n mari  ')).toBe(3);
    expect(countWords('   ')).toBe(0);
    expect(countWords('')).toBe(0);
  });
});

describe('computeReadingSpeed — v = (Q / T) × K', () => {
  it('calculul de bază: 100 cuvinte în 1 minut, 10 corecte → 100 cuv/min', () => {
    const r = computeReadingSpeed(100, 60_000, 10);
    expect(r.minutes).toBe(1);
    expect(r.k).toBe(1);
    expect(r.speed).toBe(100);
  });

  it('aplică K: 250 cuvinte în 30 s, 8 corecte → (250/0,5)×0,8 = 400', () => {
    const r = computeReadingSpeed(250, 30_000, 8);
    expect(r.minutes).toBe(0.5);
    expect(r.k).toBe(0.8);
    expect(r.rawSpeed).toBe(500);
    expect(r.speed).toBe(400);
  });

  it('T = min + sec/60, cu 2 zecimale (73,4 s → 1,22)', () => {
    const r = computeReadingSpeed(200, 73_400, 10);
    expect(r.minutes).toBe(1.22);
    expect(r.speed).toBe(Math.round(200 / 1.22));
  });

  it('K scade cu 0,1 pentru fiecare răspuns greșit', () => {
    expect(computeReadingSpeed(100, 60_000, 7).k).toBe(0.7);
    expect(computeReadingSpeed(100, 60_000, 0).k).toBe(0);
    expect(computeReadingSpeed(100, 60_000, 0).speed).toBe(0);
  });

  it('protejează împărțirea la timp foarte mic și valorile extreme', () => {
    expect(computeReadingSpeed(100, 0, 10).minutes).toBeGreaterThanOrEqual(0.01);
    expect(computeReadingSpeed(100, 500, 12).k).toBe(1); // maximum 10 corecte
    expect(computeReadingSpeed(100, 60_000, -3).k).toBe(0); // minimum 0 corecte
  });
});

describe('formatarea afișajului', () => {
  it('formatClock — mm:ss pentru ceasul din timpul citirii', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65_000)).toBe('1:05');
    expect(formatClock(600_000)).toBe('10:00');
  });

  it('formatDuration — „1 min 05 s” / „45 s”', () => {
    expect(formatDuration(45_000)).toBe('45 s');
    expect(formatDuration(65_000)).toBe('1 min 05 s');
    expect(formatDuration(0)).toBe('0 s');
  });

  it('virgulă zecimală românească pentru T și K', () => {
    expect(formatMinutes(1.22)).toBe('1,22');
    expect(formatK(0.8)).toBe('0,8');
    expect(formatK(1)).toBe('1,0');
  });

  it('speedMessage returnează un mesaj pentru orice viteză', () => {
    for (const v of [0, 99, 150, 250, 350, 500, 700]) {
      expect(speedMessage(v).length).toBeGreaterThan(10);
    }
  });
});

describe('conținutul testului de citire (regresie)', () => {
  const RANGES: Array<[number, number, number]> = [
    [1, 100, 150],
    [2, 180, 300],
    [3, 350, 500],
    [4, 550, 700],
    [5, 750, 950],
    [6, 1000, 1500],
  ];

  it('are exact 6 nivele', () => {
    expect(READING_LEVELS).toHaveLength(6);
  });

  it.each(RANGES)(
    'nivelul %d: 15 texte în intervalul %d–%d cuvinte, 10 întrebări valide fiecare',
    async (n, lo, hi) => {
      const level = READING_LEVELS[n - 1];
      expect(level.n).toBe(n);
      const { texts } = await langTexts(n - 1);
      expect(texts).toHaveLength(15);
      for (const t of texts) {
        const words = countWords(t.text);
        expect(words, `${t.id} are ${words} cuvinte`).toBeGreaterThanOrEqual(lo);
        expect(words, `${t.id} are ${words} cuvinte`).toBeLessThanOrEqual(hi);
        expect(t.title.length).toBeGreaterThan(3);
        expect(t.questions, t.id).toHaveLength(10);
        for (const q of t.questions) {
          expect(q.q.length).toBeGreaterThan(3);
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options).size).toBe(4); // 4 variante distincte
          expect(q.answer).toBeGreaterThanOrEqual(0);
          expect(q.answer).toBeLessThanOrEqual(3);
        }
      }
    },
  );

  it('răspunsurile corecte nu sunt toate pe aceeași poziție', async () => {
    const dist = [0, 0, 0, 0];
    for (const level of READING_LEVELS) {
      const { texts } = await langTexts(level.n - 1);
      for (const t of texts) {
        for (const q of t.questions) dist[q.answer]++;
      }
    }
    for (const d of dist) expect(d).toBeGreaterThan(50);
  });

  it('folosește diacritice corecte (fără sedilă U+015E/F, U+0162/3)', async () => {
    const wrong = /[\u015E\u015F\u0162\u0163]/;
    for (const level of READING_LEVELS) {
      const { texts } = await langTexts(level.n - 1);
      for (const t of texts) {
        expect(wrong.test(t.text), t.id).toBe(false);
        expect(wrong.test(t.title), t.id).toBe(false);
      }
    }
  });
});
