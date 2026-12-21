// BL-8: sugestia „mai ușor puțin” — declanșare, nivel minim, o singură dată pe rundă.
// Nu schimbă mecanica: decide DOAR dacă se afișează oferta opțională.
import { describe, expect, it } from 'vitest';
import { EASIER_MISS_STREAK, shouldSuggestEasier } from '../easierHint';

describe('shouldSuggestEasier (BL-8)', () => {
  it('sub pragul de greșeli consecutive nu sugerează', () => {
    expect(shouldSuggestEasier(EASIER_MISS_STREAK - 1, 3, false)).toBe(false);
  });

  it('la prag, când există un nivel mai jos — sugerează', () => {
    expect(shouldSuggestEasier(EASIER_MISS_STREAK, 1, false)).toBe(true);
    expect(shouldSuggestEasier(EASIER_MISS_STREAK + 2, 3, false)).toBe(true);
  });

  it('la nivelul minim nu sugerează (nu există „mai ușor”)', () => {
    expect(shouldSuggestEasier(EASIER_MISS_STREAK, 0, false)).toBe(false);
  });

  it('nu reia sugestia dacă a fost deja arătată/închisă în rundă', () => {
    expect(shouldSuggestEasier(EASIER_MISS_STREAK * 2, 2, true)).toBe(false);
  });
});
