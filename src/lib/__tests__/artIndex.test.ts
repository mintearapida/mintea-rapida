// Remediere vizuală (audit 3229b40): ilustrația cardului = funcție STABILĂ
// de id-ul jocului (recomandările sunt dinamice — nu se mapează pe poziție).
import { describe, expect, it } from 'vitest';
import { GAMES, artIndexForGame } from '../constants';

describe('artIndexForGame (mapare ilustrație → joc)', () => {
  it('jocurile gratuite își păstrează ilustrațiile proprii (toy4–7)', () => {
    expect(artIndexForGame('calc')).toBe(4);
    expect(artIndexForGame('flash')).toBe(5);
    expect(artIndexForGame('read')).toBe(6);
    expect(artIndexForGame('pairs')).toBe(7);
  });

  it('fiecare grup tematic are ilustrația lui (toy8–12)', () => {
    expect(artIndexForGame('digits')).toBe(8); // num
    expect(artIndexForGame('miss')).toBe(9); // let
    expect(artIndexForGame('recall')).toBe(10); // mem
    expect(artIndexForGame('react')).toBe(11); // att
    expect(artIndexForGame('dice')).toBe(12); // spec
    expect(artIndexForGame('chess')).toBe(3); // online (nefolosit în sugestii)
  });

  it('TOATE jocurile au ilustrație — fără goluri, indiferent de ordine', () => {
    const ids = GAMES.map((g) => g.id).sort(() => Math.random() - 0.5); // ordine amestecată
    for (const id of ids) {
      const idx = artIndexForGame(id);
      expect(idx).toBeGreaterThanOrEqual(0);
      expect(idx).toBeLessThanOrEqual(12);
      // stabilitate: aceeași valoare la apeluri repetate
      expect(artIndexForGame(id)).toBe(idx);
    }
  });

  it('id necunoscut → refugiu neutru (toy3), fără eroare', () => {
    expect(artIndexForGame('inexistent')).toBe(3);
  });
});
