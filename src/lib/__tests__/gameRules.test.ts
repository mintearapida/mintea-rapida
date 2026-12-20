import { describe, expect, it } from 'vitest';
import { GAMES } from '../constants';
import {
  GAME_RULES,
  hasSeenRule,
  markRuleSeen,
  needsRuleCard,
  rulesFor,
} from '../gameRules';
import { RU } from '../translations';

describe('GAME_RULES (P0-3)', () => {
  it('acoperă toate jocurile fără tutorial propriu (tot ce trece prin PickView)', () => {
    const missing = GAMES.filter((g) => g.grp !== 'online' && !GAME_RULES[g.id]).map((g) => g.id);
    expect(missing).toEqual([]);
  });

  it('fiecare regulă are traducere RU (suport RO/RU integral)', () => {
    const missing = Object.entries(GAME_RULES)
      .filter(([, ro]) => !RU[ro])
      .map(([id]) => id);
    expect(missing).toEqual([]);
  });

  it('jocurile cu tutorial propriu nu cer card de reguli', () => {
    expect(needsRuleCard('chess')).toBe(false);
    expect(needsRuleCard('dame')).toBe(false);
    expect(needsRuleCard('duel')).toBe(false);
    expect(needsRuleCard('calc')).toBe(true);
  });

  it('rulesFor returnează textul sau null, fără a inventa reguli', () => {
    expect(rulesFor('calc')).toContain('30 de secunde');
    expect(rulesFor('nu-exista')).toBeNull();
  });
});

describe('hasSeenRule / markRuleSeen', () => {
  it('ține minte jocurile ale căror reguli s-au văzut (o dată per joc)', () => {
    // id-uri unice de test: storage merge și fără localStorage (fallback în memorie)
    expect(hasSeenRule('t-rules-a')).toBe(false);
    markRuleSeen('t-rules-a');
    expect(hasSeenRule('t-rules-a')).toBe(true);
    expect(hasSeenRule('t-rules-b')).toBe(false);
    markRuleSeen('t-rules-a'); // idempotent
    markRuleSeen('t-rules-b');
    expect(hasSeenRule('t-rules-b')).toBe(true);
  });
});
