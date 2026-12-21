// P1-4: codul de vizualizare — generare, normalizare, hash.
import { describe, expect, it } from 'vitest';
import { generateViewCode, hashViewCode, normalizeCode } from '../viewCode';

describe('viewCode (P1-4)', () => {
  it('generează coduri în format XXXX-XXXX-XXXX, fără litere confuze', () => {
    const code = generateViewCode();
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(code).not.toMatch(/[ILO01]/);
    expect(generateViewCode()).not.toBe(code); // aleatoriu
  });

  it('normalizeCode scoate tireurile și spațiile, pune majuscule', () => {
    expect(normalizeCode(' abcd-efgh jkmn ')).toBe('ABCDEFGHJKMN');
  });

  it('hashViewCode e determinist și produce 64 de hex-uri', async () => {
    const h1 = await hashViewCode('ABCD-EFGH-JKMN');
    const h2 = await hashViewCode('abcd efgh jkmn'); // aceeași formă canonică
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    const h3 = await hashViewCode('WXYZ-2345-6789');
    expect(h3).not.toBe(h1);
  });
});
