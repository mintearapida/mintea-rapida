// P22 — stabilitatea asocierilor joc ↔ ilustrație și registrul ilustrațiilor.
// Maparea e pe ID-ul jocului (artIndexForGame), nu pe poziția din listă. Testele
// de reordonare/adăugare/eliminare confirmă asta; cele de rezervă acoperă asset-ul lipsă.
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import {
  ART_AVAILABLE,
  ART_FALLBACK_INDEX,
  GAMES,
  SECTION_ART_BY_ROUTE,
  artIndexForGame,
  artSrc,
  isArtAvailable,
  sectionArtIndex,
} from '../constants';

const ROOT = join(__dirname, '..', '..', '..');
const publicFile = (p: string) => join(ROOT, 'public', p);

type Game = { id: string };
const mapOf = (list: readonly Game[]) =>
  Object.fromEntries(list.map((g) => [g.id, artIndexForGame(g.id)]));

describe('P22 — ID-urile jocurilor au ilustrație validă', () => {
  it('toate cele 49 de ID-uri sunt unice', () => {
    const ids = GAMES.map((g) => g.id);
    expect(GAMES.length).toBe(49);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('fiecare ID de joc are un index disponibil și un fișier real', () => {
    for (const g of GAMES) {
      const idx = artIndexForGame(g.id);
      expect(isArtAvailable(idx), `joc ${g.id}: index ${idx} fără fișier`).toBe(true);
      expect(existsSync(publicFile(`toy${idx}.webp`)), `lipsește toy${idx}.webp (${g.id})`).toBe(true);
    }
  });

  it('jocurile fără ilustrație raster în GAME_ART rămân pe pictograma existentă', () => {
    const glyph = readFileSync(join(ROOT, 'src', 'components', 'Glyph.tsx'), 'utf8');
    const artBlock = glyph.slice(glyph.indexOf('const GAME_ART'), glyph.indexOf('};', glyph.indexOf('const GAME_ART')));
    const artIds = [...artBlock.matchAll(/(\w+): "\/(?:p21\/)?games\//g)].map((m) => m[1]);
    // GameIcon cade pe pictograma GAME_GLYPH[id] ?? "spark" → niciun joc nu rămâne fără icon
    const withoutRaster = GAMES.map((g) => g.id).filter((id) => !artIds.includes(id));
    expect(withoutRaster).toEqual(['back']);
  });

  it('nu există asocieri duplicate neintenționate (fiecare partajare e listată explicit)', () => {
    const byIdx: Record<number, string[]> = {};
    for (const g of GAMES) {
      const idx = artIndexForGame(g.id);
      (byIdx[idx] ??= []).push(g.id);
    }
    const shared = Object.fromEntries(
      Object.entries(byIdx)
        .filter(([, ids]) => ids.length > 1)
        .map(([k, ids]) => [k, [...ids].sort()]),
    );
    // Partajările sunt familii de concept (aceeași idee = aceeași imagine), vezi constants.ts.
    expect(shared).toEqual({
      3: ['chess', 'dame', 'duel'],
      4: ['calc', 'cmp', 'tbl', 'tf'],
      6: ['anag', 'pic', 'read', 'sent', 'syl', 'syn'],
      8: ['blank', 'digits', 'even', 'mx', 'order', 'rev', 'seq'],
      9: ['abc', 'back', 'hunt', 'lcount', 'miss', 'typo', 'vow'],
      10: ['gone', 'nback', 'pat', 'recall', 'simon', 'where'],
      11: ['color', 'green', 'odd', 'react', 'redball', 'size'],
      19: ['logic', 'pattern'],
      24: ['count', 'est'],
    });
  });
});

describe('P22 — stabilitate la reordonare, adăugare și eliminare', () => {
  it('reordonarea listei nu schimbă ilustrațiile', () => {
    const base = mapOf(GAMES);
    expect(mapOf([...GAMES].reverse())).toEqual(base);
    expect(mapOf([...GAMES].sort((a, b) => a.id.localeCompare(b.id)))).toEqual(base);
    // permutare deterministă (rotație + interschimbare)
    const rot = [...GAMES.slice(17), ...GAMES.slice(0, 17)];
    expect(mapOf(rot)).toEqual(base);
  });

  it('adăugarea unui joc nou nu modifică asocierile existente', () => {
    const base = mapOf(GAMES);
    const withNew = [...GAMES, { id: 'joc-nou-test' }];
    const after = mapOf(withNew);
    for (const g of GAMES) expect(after[g.id]).toBe(base[g.id]);
    // jocul nou primește refugiul explicit, nu o ilustrație a altui joc
    expect(after['joc-nou-test']).toBe(ART_FALLBACK_INDEX);
  });

  it('eliminarea unui joc nu deplasează imaginile celorlalte', () => {
    const base = mapOf(GAMES);
    for (const removed of ['calc', 'dice', 'chess']) {
      const after = mapOf(GAMES.filter((g) => g.id !== removed));
      for (const g of GAMES) {
        if (g.id === removed) continue;
        expect(after[g.id], `${g.id} după eliminarea ${removed}`).toBe(base[g.id]);
      }
    }
  });
});

describe('P22 — registrul de ilustrații și rezerva pentru asset lipsă', () => {
  it('fiecare index disponibil are fișier real, iar 20 (lipsă) nu e disponibil', () => {
    for (const n of ART_AVAILABLE) expect(existsSync(publicFile(`toy${n}.webp`)), `toy${n}`).toBe(true);
    expect(ART_AVAILABLE).not.toContain(20);
  });

  it('o cale invalidă activează rezerva (artSrc → null)', () => {
    for (const bad of [20, 25, 999, -1, 1.5, Number.NaN]) {
      expect(artSrc(bad), `index ${bad}`).toBeNull();
      expect(isArtAvailable(bad)).toBe(false);
    }
    expect(artSrc(3)).toBe('/toy3.webp');
  });

  it('secțiunile HomeView au ilustrația pe ID (valorile vizuale de până acum)', () => {
    expect(sectionArtIndex('games')).toBe(0);
    expect(sectionArtIndex('tests')).toBe(1);
    expect(sectionArtIndex('cursuri')).toBe(2);
    expect(sectionArtIndex('necunoscut')).toBe(ART_FALLBACK_INDEX);
    expect(Object.keys(SECTION_ART_BY_ROUTE).sort()).toEqual(['cursuri', 'games', 'tests']);
  });

  it('ordinea secțiunilor nu schimbă ilustrațiile', () => {
    const routes = ['games', 'tests', 'cursuri'];
    const base = Object.fromEntries(routes.map((r) => [r, sectionArtIndex(r)]));
    for (const perm of [['cursuri', 'games', 'tests'], ['tests', 'cursuri', 'games']]) {
      expect(Object.fromEntries(perm.map((r) => [r, sectionArtIndex(r)]))).toEqual(base);
    }
  });

  it('HomeView nu mai folosește poziția din listă pentru ilustrație', () => {
    const home = readFileSync(join(ROOT, 'src', 'screens', 'HomeView.tsx'), 'utf8');
    expect(home).not.toMatch(/<Art index=\{i\}/);
    expect(home).toMatch(/<Art index=\{sectionArtIndex\(route\)\}/);
  });
});
