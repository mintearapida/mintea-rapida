// @vitest-environment jsdom
// P50 — ResultView ca recapitulare: scor explicat, un lucru de exersat, un pas următor;
// „Repetă” și „Alt joc” sunt acțiuni distincte; scorul de oaspete nu se confundă cu clasamentul.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ResultView } from '../../screens/ResultView';
import { GAME_MAP } from '../../lib/constants';
import type { AppApi } from '../../useApp';
import type { ResultState } from '../../appTypes';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function base(over: Partial<ResultState>): ResultState {
  return {
    game: GAME_MAP.calc,
    level: 0,
    score: 0,
    oldBest: 0,
    newBest: 0,
    stars: 0,
    isRecord: false,
    message: '',
    meta: { correct: 0, mistakes: 0, maxCombo: 0, missed: [] },
    newBadges: [],
    completedMissions: [],
    ...over,
  };
}

const mounted: Root[] = [];
function mount(result: ResultState, me: unknown = null) {
  const setView = vi.fn();
  const startGame = vi.fn();
  const api = {
    result,
    resLocked: false,
    quickWorkout: null,
    me,
    nextStarHint: null,
    setView,
    startGame,
    setQuickWorkout: vi.fn(),
    continueQuickWorkout: vi.fn(),
  } as unknown as AppApi;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  mounted.push(root);
  act(() => {
    root.render(<ResultView api={api} />);
  });
  return { setView, startGame };
}

function button(label: RegExp): HTMLButtonElement {
  const b = Array.from(document.querySelectorAll('button')).find((x) => label.test(x.textContent || ''));
  if (!b) throw new Error(`lipsește butonul ${label}`);
  return b as HTMLButtonElement;
}

afterEach(() => {
  while (mounted.length) mounted.pop()!.unmount();
  document.body.innerHTML = '';
});

describe('P50 — recapitulare cu scor minim (0)', () => {
  it('scor 0: explică scorul, arată că nu sunt greșeli de revăzut și pasul următor', () => {
    mount(base({ score: 0, meta: { correct: 0, mistakes: 0, maxCombo: 0, missed: [] } }));
    const recap = document.querySelector('section[aria-label]') as HTMLElement;
    expect(recap).toBeTruthy();
    expect(recap.textContent).toContain('0 răspunsuri corecte · 0 greșeli · serie maximă 0');
    expect(recap.textContent).toContain('Fără greșeli în runda asta');
    expect(recap.textContent).toContain('Alege alt joc sau alt nivel');
  });
});

describe('P50 — recapitulare cu scor maxim (ultimul nivel, 3 stele)', () => {
  it('nu propune nivel mai mare peste nivelul maxim; „Repetă” și „Alt joc” sunt distincte', () => {
    const { setView, startGame } = mount(
      base({ score: 180, level: 3, stars: 3, isRecord: true, newBest: 180, oldBest: 120,
        meta: { correct: 60, mistakes: 0, maxCombo: 12, missed: [] } }),
    );
    const recap = document.querySelector('section[aria-label]') as HTMLElement;
    expect(recap.textContent).not.toContain('Încearcă nivelul');
    expect(recap.textContent).toContain('×3');
    expect(recap.textContent).toContain('60 răspunsuri corecte · 0 greșeli · serie maximă 12');

    const repeat = button(/Joacă din nou/);
    const other = button(/Alt joc/);
    expect(repeat).not.toBe(other);
    act(() => repeat.click());
    expect(startGame).toHaveBeenCalledWith('calc', 3);
    act(() => other.click());
    expect(setView).toHaveBeenCalledWith('games');
  });
});

describe('P50 — pasul următor și lucrul de exersat', () => {
  it('2 stele și nu e ultimul nivel → propune nivelul următor', () => {
    mount(base({ score: 50, stars: 2, level: 1, meta: { correct: 10, mistakes: 1, maxCombo: 3, missed: ['7 × 8'] } }));
    const recap = document.querySelector('section[aria-label]') as HTMLElement;
    expect(recap.textContent).toContain('Încearcă nivelul Greu');
    expect(recap.textContent).toContain('Revezi: 7 × 8');
    expect(button(/Încearcă/)).toBeTruthy();
  });

  it('o singură greșeală afișată ca lucru de exersat (nu lista întreagă)', () => {
    mount(base({ score: 20, stars: 1, meta: { correct: 4, mistakes: 3, maxCombo: 1, missed: ['6 × 7', '8 × 9', '3 × 4'] } }));
    const recap = document.querySelector('section[aria-label]') as HTMLElement;
    expect(recap.textContent).toContain('Revezi: 6 × 7');
    expect(recap.textContent).not.toContain('8 × 9');
  });
});

describe('P50 — scor local vs clasament', () => {
  it('oaspete: spune că scorul rămâne pe telefon și nu intră în clasament', () => {
    mount(base({ score: 30 }), null);
    expect(document.body.textContent).toContain('nu intră în clasament');
  });

  it('cont: spune că scorul e în clasamentul jocului și nivelului', () => {
    mount(base({ score: 30 }), { id: 'u1' });
    expect(document.body.textContent).toContain('clasamentul acestui joc și nivel');
    expect(document.body.textContent).not.toContain('nu intră în clasament');
  });
});
