import { describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  decodeChallenge,
  decodeResult,
  encodeChallenge,
  encodeResult,
  loadDuelStats,
  parseHash,
  recordDuel,
  sanitizeName,
  verdict,
  type DuelChallenge,
} from '../duel';

function ch(over: Partial<DuelChallenge> = {}): DuelChallenge {
  return {
    v: 1,
    seed: 123456789,
    name: 'Maria',
    correct: 4,
    timeMs: 32_500,
    ts: 1_700_000_000_000,
    ...over,
  };
}

describe('sanitizeName', () => {
  it('taie spațiile și limitează lungimea', () => {
    expect(sanitizeName('  Maria  ')).toBe('Maria');
    expect(sanitizeName('x'.repeat(50))).toHaveLength(24);
  });

  it('elimină caracterele de control și rezervă un nume implicit', () => {
    expect(sanitizeName('Ma\u0000ri\na')).toBe('Maria');
    expect(sanitizeName('   ')).toBe('Un prieten');
    expect(sanitizeName('')).toBe('Un prieten');
  });

  it('păstrează diacriticele și caracterele chinezești', () => {
    expect(sanitizeName('Ștefăniță')).toBe('Ștefăniță');
    expect(sanitizeName('小明')).toBe('小明');
  });
});

describe('codec provocare', () => {
  it('roundtrip identic', () => {
    const c = ch();
    const decoded = decodeChallenge(encodeChallenge(c));
    expect(decoded).toEqual(c);
  });

  it('codul conține doar caractere URL-sigure', () => {
    const code = encodeChallenge(ch({ name: '小 明 Ștefăniță!' }));
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('cod corupt → null', () => {
    expect(decodeChallenge('')).toBeNull();
    expect(decodeChallenge('!!!nu-e-base64!!!')).toBeNull();
    expect(decodeChallenge('AAAA')).toBeNull();
  });

  it('payload modificat (fără actualizarea sumei de control) → null', () => {
    const code = encodeChallenge(ch());
    // Decodificăm, modificăm scorul, recodificăm fără checksum corect
    const text = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0))
      )
    ) as Record<string, unknown>;
    text.correct = 5; // trișare
    const tampered = btoa(JSON.stringify(text)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(decodeChallenge(tampered)).toBeNull();
  });

  it('versiune necunoscută → null', () => {
    const body = { v: 2, seed: 1, name: 'A', correct: 1, timeMs: 1, ts: 1, ck: 1 };
    const code = btoa(JSON.stringify(body)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(decodeChallenge(code)).toBeNull();
  });

  it('scorurile sunt aduse în intervalul 0..5', () => {
    const decoded = decodeChallenge(encodeChallenge(ch({ correct: 99, timeMs: -50 })));
    expect(decoded?.correct).toBe(5);
    expect(decoded?.timeMs).toBe(0);
  });
});

describe('codec rezultat', () => {
  it('roundtrip identic (inclusiv provocarea încorporată)', () => {
    const p = {
      v: 1 as const,
      ch: ch(),
      myName: 'Andrei',
      myCorrect: 5,
      myTimeMs: 28_000,
      ts: 1_700_000_100_000,
    };
    const decoded = decodeResult(encodeResult(p));
    expect(decoded).toEqual(p);
  });

  it('rezultat corupt → null', () => {
    expect(decodeResult('')).toBeNull();
    expect(decodeResult('zzzz')).toBeNull();
  });
});

describe('verdict', () => {
  it('câștigă mai multe corecte', () => {
    expect(verdict(5, 30_000, 4, 10_000)).toBe('win');
    expect(verdict(3, 10_000, 4, 40_000)).toBe('lose');
  });

  it('la egalitate de corecte câștigă timpul mai mic (rotunjit la 0,1s)', () => {
    expect(verdict(4, 20_000, 4, 21_000)).toBe('win');
    expect(verdict(4, 21_000, 4, 20_000)).toBe('lose');
    expect(verdict(4, 20_040, 4, 20_010)).toBe('draw');
    expect(verdict(4, 20_500, 4, 20_000)).toBe('lose');
  });

  it('egalitate perfectă → remiză', () => {
    expect(verdict(3, 25_000, 3, 25_000)).toBe('draw');
    expect(verdict(0, 0, 0, 0)).toBe('draw');
  });
});

describe('statistici duel', () => {
  it('recordDuel numără corect victorii/înfrângeri/remize', () => {
    let s = loadDuelStats();
    s = recordDuel(s, 'win', 5, 3, 'Maria');
    s = recordDuel(s, 'lose', 2, 4, 'Andrei');
    s = recordDuel(s, 'draw', 4, 4, 'Ana');
    expect(s.played).toBe(3);
    expect(s.wins).toBe(1);
    expect(s.losses).toBe(1);
    expect(s.draws).toBe(1);
    expect(s.history[0].oppName).toBe('Ana'); // cel mai recent primul
    expect(s.history).toHaveLength(3);
  });

  it('istoricul e limitat la 20 de intrări', () => {
    let s = loadDuelStats();
    for (let i = 0; i < 25; i++) s = recordDuel(s, 'win', 5, 1, `J${i}`);
    expect(s.history).toHaveLength(20);
    expect(s.wins).toBe(25);
  });
});

describe('rutare pe hash', () => {
  it('parsează linkurile de provocare și rezultat', () => {
    expect(parseHash('#/provocare/abc-123_x')).toEqual({ kind: 'provocare', code: 'abc-123_x' });
    expect(parseHash('#/rezultat/XYZ')).toEqual({ kind: 'rezultat', code: 'XYZ' });
  });

  it('respinge hash-urile invalide', () => {
    expect(parseHash('')).toBeNull();
    expect(parseHash('#/alta-ceva/123')).toBeNull();
    expect(parseHash('#/provocare/')).toBeNull();
    expect(parseHash('#/provocare/cod cu spații')).toBeNull();
  });

  it('buildShareUrl produce URL cu hash-ul corect', () => {
    expect(buildShareUrl('provocare', 'abc')).toMatch(/#\/provocare\/abc$/);
    expect(buildShareUrl('rezultat', 'abc')).toMatch(/#\/rezultat\/abc$/);
  });
});
