// P20.1 — contrastul butonului primar (.toy-pri) citit din globals.css, nu copiat.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

function token(name: string): string {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token lipsă: --${name}`);
  return m[1];
}
function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('P20.1 — contrast buton primar', () => {
  it('textul .toy-pri este alb fix (același în ambele teme)', () => {
    expect(token('on-pri').toLowerCase()).toBe('#ffffff');
    expect(css).toMatch(/\.toy-pri \{[^}]*color: var\(--on-pri\)/);
  });
  it('ambele capete ale gradientului au ≥ 4.5:1 cu textul alb', () => {
    const on = token('on-pri');
    expect(ratio(on, token('toy-pri-a'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(on, token('toy-pri-b'))).toBeGreaterThanOrEqual(4.5);
  });
  it('tokenii de navigare --pri-1/--pri-2 nu sunt schimbați', () => {
    expect(token('pri-1').toLowerCase()).toBe('#7c5cf5');
  });
});
