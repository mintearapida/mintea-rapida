import { describe, expect, it } from 'vitest';
import { ACCOUNT_ONLY_VIEWS, isViewAllowed } from '../viewPolicy';
import type { ViewName } from '../../appTypes';

// Politica de acces: aceeași regulă pentru butoane și pentru URL.
// Cont comercial: FREE_IDS sunt gratuite; lb/readtest/chess/dame/duel cer cont;
// pick/game pentru jocuri ne-gratuite cer cont.

describe('viewPolicy — acces fără cont vs cu sesiune', () => {
  it('vederile publice sunt accesibile oricui', () => {
    const publicViews: ViewName[] = [
      'loading', 'home', 'grp', 'games', 'tests', 'cursuri', 'prog',
      'login', 'terms', 'privacy', 'report', 'challenge', 'res',
    ];
    for (const v of publicViews) {
      expect(isViewAllowed(v, false), `${v} pentru oaspete`).toBe(true);
      expect(isViewAllowed(v, true), `${v} pentru sesiune`).toBe(true);
    }
  });

  it('vederile cu cont (lb, readtest, chess, dame, duel) refuză oaspeții', () => {
    for (const v of ACCOUNT_ONLY_VIEWS) {
      expect(isViewAllowed(v, false), `${v} pentru oaspete`).toBe(false);
      expect(isViewAllowed(v, true), `${v} pentru sesiune`).toBe(true);
    }
    expect(ACCOUNT_ONLY_VIEWS).toEqual(new Set(['lb', 'readtest', 'chess', 'dame', 'duel']));
  });

  it('pick/game: jocurile gratuite (calc, flash, read, pairs) rămân libere', () => {
    for (const id of ['calc', 'flash', 'read', 'pairs']) {
      expect(isViewAllowed('pick', false, id), `pick ${id}`).toBe(true);
      expect(isViewAllowed('game', false, id), `game ${id}`).toBe(true);
    }
  });

  it('pick/game: jocurile ne-gratuite cer cont (aceeași regulă ca openPick/startGame)', () => {
    for (const id of ['count', 'chess', 'dame', 'duel']) {
      expect(isViewAllowed('pick', false, id), `pick ${id}`).toBe(false);
      expect(isViewAllowed('game', false, id), `game ${id}`).toBe(false);
      expect(isViewAllowed('pick', true, id), `pick ${id} cu sesiune`).toBe(true);
      expect(isViewAllowed('game', true, id), `game ${id} cu sesiune`).toBe(true);
    }
  });

  it('pick/game fără id de joc: permis pentru oaspete (contextul nu e încă ales)', () => {
    expect(isViewAllowed('pick', false)).toBe(true);
    expect(isViewAllowed('game', false)).toBe(true);
  });

  it('cu sesiune, orice vedere e permisă', () => {
    for (const v of ['lb', 'readtest', 'chess', 'dame', 'duel', 'pick', 'game'] as ViewName[]) {
      expect(isViewAllowed(v, true, 'count')).toBe(true);
    }
  });
});
