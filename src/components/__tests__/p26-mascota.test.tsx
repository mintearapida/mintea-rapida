// @vitest-environment node
import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BrainMascot, type MascotMood } from '../Mascot';

const MOODS: MascotMood[] = ['welcome', 'encourage', 'success'];

function render(mood?: MascotMood, size = 72): string {
  return renderToStaticMarkup(
    React.createElement(BrainMascot, { size, ...(mood ? { mood } : {}) }),
  );
}

// corpul, pălăria și obrajii (modelul de bază) — trebuie să fie identice în toate expresiile
const BODY_PATH =
  'M40 24C34 21 25 22 21 28C15 29 11 35 13 42C10 48 14 56 21 57C24 63 33 65 40 61C47 65 56 63 59 57C66 56 70 48 67 42C69 35 65 29 59 28C55 22 46 21 40 24Z';
const HAT_PATH = 'M44 25 C45 14 49 8 55.5 7 C62 6 66.5 13 68 25 Z';

describe('P26 — expresiile mascotei', () => {
  it('corpul și pălăria sunt identice în toate variantele (proporții ca modelul de bază)', () => {
    for (const m of MOODS) {
      const svg = render(m);
      expect(svg).toContain(BODY_PATH);
      expect(svg).toContain(HAT_PATH);
      expect(svg).toContain('viewBox="0 0 80 80"');
    }
  });

  it('dimensiunea și viewBox-ul rămân aceleași la orice expresie', () => {
    const sizes = MOODS.map((m) => render(m, 56).match(/width="(\d+)"/)?.[1]);
    expect(new Set(sizes).size).toBe(1);
    expect(sizes[0]).toBe('56');
  });

  it('bun venit este expresia implicită și păstrează zâmbetul de bază', () => {
    expect(render()).toBe(render('welcome'));
    expect(render('welcome')).toContain('M34 50.5C36.2 53.8 43.8 53.8 46 50.5');
  });

  it('fiecare expresie are o față diferită de celelalte două', () => {
    const faces = MOODS.map((m) => render(m));
    expect(new Set(faces).size).toBe(3);
  });

  it('încurajarea are sprâncene; reușita are ochi arcuiți și gură deschisă', () => {
    expect(render('encourage')).toContain('M27 36.5Q31 34.2 35 36.5');
    expect(render('welcome')).not.toContain('M27 36.5Q31 34.2 35 36.5');
    expect(render('success')).toContain('M32 48.5Q40 60 48 48.5Z');
    expect(render('success')).toContain('M26.5 43.5Q31 38.5 35.5 43.5');
  });

  it('mascota rămâne decorativă și nu conține text sau cifre', () => {
    for (const m of MOODS) {
      const svg = render(m);
      expect(svg).toContain('aria-hidden="true"');
      expect(svg).not.toMatch(/<text/);
      expect(svg).not.toMatch(/>[^<]*\d[^<]*</);
    }
  });

  it('nu conține elemente care ar ridiculiza copilul (limbă scoasă, plâns, dezaprobare)', () => {
    for (const m of MOODS) {
      const svg = render(m);
      expect(svg).not.toMatch(/tongue|cry|tear|frown/i);
    }
  });
});
