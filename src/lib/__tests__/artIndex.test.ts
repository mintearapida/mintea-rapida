// Sistemul centralizat de asociere activitate ↔ ilustrație (etapa 4).
// Maparea e STABILĂ pe ID-ul jocului (niciodată poziția în listă) și acoperă
// toate cele 49 de jocuri, cu verificarea fișierelor și a repetărilor nejustificate.
import { existsSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import {
  BADGE_ART,
  GAMES,
  RESULT_MOMENT_ART,
  artIndexForGame,
  artIndexForGroup,
  resultMoment,
} from '../constants';

const artFile = (idx: number) => join(process.cwd(), 'public', `toy${idx}.webp`);

describe('artIndexForGame — asociere pe concept', () => {
  it('jocurile-reper gratuite își păstrează identitatea (toy4–7)', () => {
    expect(artIndexForGame('calc')).toBe(4);
    expect(artIndexForGame('flash')).toBe(5);
    expect(artIndexForGame('read')).toBe(6);
    expect(artIndexForGame('pairs')).toBe(7);
  });

  it('familiile de concept sunt respectate (nu doar grupul)', () => {
    // calcule → blocuri (toy4), nu abac generic
    expect(artIndexForGame('tbl')).toBe(4);
    expect(artIndexForGame('tf')).toBe(4);
    expect(artIndexForGame('cmp')).toBe(4);
    // logică de șiruri → puzzle (toy19)
    expect(artIndexForGame('pattern')).toBe(19);
    expect(artIndexForGame('logic')).toBe(19);
    // cuvinte/propoziții → carte (toy6); mecanică pe litere → blocuri (toy9)
    expect(artIndexForGame('anag')).toBe(6);
    expect(artIndexForGame('sent')).toBe(6);
    expect(artIndexForGame('syn')).toBe(6);
    expect(artIndexForGame('syl')).toBe(6);
    expect(artIndexForGame('pic')).toBe(6);
    expect(artIndexForGame('hunt')).toBe(9);
    // speciale: ceas/magazin/calendar au ilustrații proprii, NU zaruri
    expect(artIndexForGame('clock')).toBe(21);
    expect(artIndexForGame('money')).toBe(22);
    expect(artIndexForGame('cal')).toBe(23);
    expect(artIndexForGame('dice')).toBe(12);
  });

  it('grupele au valorile implicite corecte', () => {
    expect(artIndexForGroup('num')).toBe(8);
    expect(artIndexForGroup('let')).toBe(9);
    expect(artIndexForGroup('mem')).toBe(10);
    expect(artIndexForGroup('att')).toBe(11);
    expect(artIndexForGroup('spec')).toBe(12);
    expect(artIndexForGroup('online')).toBe(3);
    expect(artIndexForGroup('necunoscut')).toBe(3);
  });

  it('TOATE cele 49 de jocuri au ilustrație, fișier real și valoare stabilă', () => {
    expect(GAMES.length).toBe(49);
    for (const g of GAMES) {
      const idx = artIndexForGame(g.id);
      expect(idx, `joc ${g.id} fără ilustrație`).toBeGreaterThanOrEqual(2);
      expect(idx).toBeLessThanOrEqual(24);
      expect(existsSync(artFile(idx)), `lipsește toy${idx}.webp pentru ${g.id}`).toBe(true);
      // stabilitate: aceeași valoare la apeluri repetate (și în ordine amestecată)
      expect(artIndexForGame(g.id)).toBe(idx);
    }
  });

  it('id necunoscut → refugiu neutru (toy3), fără eroare', () => {
    expect(artIndexForGame('inexistent')).toBe(3);
    expect(artIndexForGame('')).toBe(3);
  });

  it('repetare nejustificată = interzisă: concepte diferite → imagini diferite', () => {
    // trei jocuri din grupul num cu concepte diferite nu pot împărți aceeași imagine
    const treiConcepte = ['tbl', 'digits', 'pattern'].map(artIndexForGame);
    expect(new Set(treiConcepte).size).toBe(3);
    // spec: zarurile nu mai acoperă ceas/magazin/calendar
    const speciale = ['dice', 'logic', 'clock', 'money', 'cal'].map(artIndexForGame);
    expect(new Set(speciale).size).toBe(5);
    // litere vs. cuvinte în același grup
    expect(artIndexForGame('miss')).not.toBe(artIndexForGame('anag'));
    // atenție generală vs. vânătoare de litere
    expect(artIndexForGame('react')).not.toBe(artIndexForGame('hunt'));
    // memorie = o singură familie semantică (reutilizare justificată), dar DISTINCTĂ de Perechi
    expect(artIndexForGame('recall')).toBe(artIndexForGame('gone'));
    expect(artIndexForGame('recall')).not.toBe(artIndexForGame('pairs'));
  });
});

describe('resultMoment — momentul principal al rezultatului', () => {
  it('prioritate clară la situații simultane', () => {
    expect(resultMoment({ isRecord: true, stars: 3, newBadges: [{ id: 'x' }] })).toBe('record');
    expect(resultMoment({ isRecord: false, stars: 3, newBadges: [{ id: 'x' }] })).toBe('excelent');
    expect(resultMoment({ isRecord: false, stars: 2, newBadges: [{ id: 'x' }] })).toBe('deblocare');
    expect(resultMoment({ isRecord: false, stars: 2, newBadges: [] })).toBe('finalizat');
    expect(resultMoment({ isRecord: false, stars: 0, newBadges: [] })).toBe('modest');
    expect(resultMoment({})).toBe('modest');
  });

  it('fără record real → niciodată coroană', () => {
    for (const s of [{ stars: 3 }, { stars: 1 }, { stars: 0 }, { newBadges: [{}] }]) {
      expect(resultMoment(s)).not.toBe('record');
    }
  });

  it('fiecare moment are ilustrație cu fișier real (stare modestă = încurajare)', () => {
    for (const idx of Object.values(RESULT_MOMENT_ART)) {
      expect(existsSync(artFile(idx)), `lipsește toy${idx}.webp (moment rezultat)`).toBe(true);
    }
    expect(RESULT_MOMENT_ART.modest).toBe(18);
  });
});

describe('BADGE_ART — insignele ilustrate sunt selective și consecvente', () => {
  it('doar realizările importante au ilustrații, cu fișiere reale', () => {
    expect(Object.keys(BADGE_ART).length).toBe(4);
    for (const [id, idx] of Object.entries(BADGE_ART)) {
      expect(existsSync(artFile(idx)), `lipsește toy${idx}.webp pentru insigna ${id}`).toBe(true);
    }
  });

  it('aceeași idee = aceeași imagine (record=coroană, fulger=fulger)', () => {
    expect(BADGE_ART.record_hunter).toBe(RESULT_MOMENT_ART.record);
    expect(BADGE_ART.combo_5).toBe(artIndexForGame('flash'));
  });
});
