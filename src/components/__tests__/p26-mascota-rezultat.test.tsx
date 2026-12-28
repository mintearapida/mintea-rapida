// @vitest-environment jsdom
// P26 — mascota în ResultView: bucurie la reușită, încurajare la rezultat mai mic.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ResultView } from '../../screens/ResultView';
import { GAME_MAP } from '../../lib/constants';
import type { AppApi } from '../../useApp';
import type { ResultState } from '../../appTypes';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const SUCCESS_EYES = 'M26.5 43.5Q31 38.5 35.5 43.5';
const ENCOURAGE_BROWS = 'M27 36.5Q31 34.2 35 36.5';

function base(over: Partial<ResultState>): ResultState {
  return {
    game: GAME_MAP.calc,
    level: 0,
    score: 42,
    oldBest: 0,
    newBest: 42,
    stars: 1,
    isRecord: false,
    message: '',
    meta: { correct: 5, mistakes: 2, maxCombo: 1 },
    newBadges: [],
    completedMissions: [],
    ...over,
  };
}

function mountWith(result: ResultState): Root {
  const api = {
    result,
    resLocked: false,
    quickWorkout: null,
    me: null,
    nextStarHint: null,
    setView: vi.fn(),
    startGame: vi.fn(),
    setQuickWorkout: vi.fn(),
    continueQuickWorkout: vi.fn(),
  } as unknown as AppApi;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<ResultView api={api} />);
  });
  return root;
}

function mascotSvg(): string {
  const svg = document.querySelector('svg[aria-hidden="true"][viewBox="0 0 80 80"]');
  if (!svg) throw new Error('mascota nu este randată');
  return svg.outerHTML;
}

describe('P26 — mascota în ResultView', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('la 3 stele mascota are expresia de reușită', () => {
    const root = mountWith(base({ stars: 3 }));
    expect(mascotSvg()).toContain(SUCCESS_EYES);
    act(() => root.unmount());
  });

  it('la record mascota are expresia de reușită', () => {
    const root = mountWith(base({ stars: 1, isRecord: true }));
    expect(mascotSvg()).toContain(SUCCESS_EYES);
    act(() => root.unmount());
  });

  it('la un rezultat mai mic mascota încurajează, fără expresie de reușită', () => {
    const root = mountWith(base({ stars: 1 }));
    const svg = mascotSvg();
    expect(svg).toContain(ENCOURAGE_BROWS);
    expect(svg).not.toContain(SUCCESS_EYES);
    act(() => root.unmount());
  });
});
