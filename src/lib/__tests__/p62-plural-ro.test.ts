import { describe, expect, it, beforeEach } from 'vitest';
import { countWord, setLang } from '../i18n';

const ZI: [string, string] = ['zi', 'zile'];
const RU: [string, string, string] = ['день', 'дня', 'дней'];

describe('P62 — plural românesc (1, 2, 19, 20, 101)', () => {
  beforeEach(() => setLang('ro'));

  it('1 este singular, 2 și 19 sunt plural', () => {
    expect(countWord(1, ZI, RU)).toBe('zi');
    expect(countWord(2, ZI, RU)).toBe('zile');
    expect(countWord(19, ZI, RU)).toBe('zile');
  });

  it('de la 20 în sus apare „de”', () => {
    expect(countWord(20, ZI, RU)).toBe('de zile');
    expect(countWord(101, ZI, RU)).toBe('de zile');
  });

  it('rusa nu primește „de”', () => {
    setLang('ru');
    expect(countWord(20, ZI, RU)).toBe('дней');
    expect(countWord(2, ZI, RU)).toBe('дня');
  });
});
