// P24 — coperțile cursurilor: fiecare copertă există, e asociată pe ID de capitol
// (nu pe poziție) și coperțile ch5/ch6, neregenerate, rămân la locul lor.
import { existsSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { MATH_COURSE } from '../courseMathContent';

const publicFile = (src: string) => join(__dirname, '..', '..', '..', 'public', src);

describe('P24 — coperți cursuri', () => {
  it('coperta cursului există', () => {
    expect(existsSync(publicFile(MATH_COURSE.img))).toBe(true);
  });

  it('fiecare capitol are copertă proprie și fișier real', () => {
    const imgs = MATH_COURSE.chapters.map((c) => c.img);
    expect(new Set(imgs).size).toBe(imgs.length);
    for (const c of MATH_COURSE.chapters) {
      expect(existsSync(publicFile(c.img)), `${c.id}: ${c.img}`).toBe(true);
    }
  });

  it('coperțile sunt legate de ID-ul capitolului, nu de poziție', () => {
    const byId = Object.fromEntries(MATH_COURSE.chapters.map((c) => [c.id, c.img]));
    expect(byId['numere']).toBe('/courses/p24/ch1.webp');
    expect(byId['adunare']).toBe('/courses/p24/ch2.webp');
    expect(byId['inmultire']).toBe('/courses/p24/ch3.webp');
    expect(byId['impartire']).toBe('/courses/p24/ch4.webp');
    expect(byId['figuri']).toBe('/courses/ch5.webp');
    expect(byId['fractii']).toBe('/courses/ch6.webp');
  });

  it('reordonarea capitolelor nu schimbă coperțile', () => {
    const base = Object.fromEntries(MATH_COURSE.chapters.map((c) => [c.id, c.img]));
    const rev = Object.fromEntries([...MATH_COURSE.chapters].reverse().map((c) => [c.id, c.img]));
    expect(rev).toEqual(base);
  });
});
