// @vitest-environment jsdom
// ResultView — acces clar la rezultat, record și progres (D din AUDIT-UX).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ResultView } from '../../screens/ResultView';
import { GAME_MAP } from '../../lib/constants';
import type { AppApi } from '../../useApp';
import type { ResultState } from '../../appTypes';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const result: ResultState = {
  game: GAME_MAP.calc,
  level: 0,
  score: 42,
  oldBest: 0,
  newBest: 42,
  stars: 1,
  isRecord: true,
  message: 'Bravo!',
  meta: { correct: 5, mistakes: 1, maxCombo: 3 },
  newBadges: [],
  completedMissions: [],
};

function mockApi(over: Partial<AppApi> = {}): AppApi {
  return {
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
}

function mount(api: AppApi): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<ResultView api={api} />);
  });
  return root;
}

describe('ResultView — acțiuni clare după rundă', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('arată scorul și recordul personal', () => {
    const root = mount(mockApi());
    const text = document.body.textContent || '';
    expect(text).toContain('42');
    expect(text).toContain('Record');
    act(() => root.unmount());
  });

  it('oferă „Joacă din nou”, „Vezi progresul”, „Alt nivel” și „Acasă”', () => {
    const root = mount(mockApi());
    const labels = [...document.querySelectorAll('button')].map((b) => b.textContent || '');
    expect(labels.some((l) => l.includes('Joacă din nou'))).toBe(true);
    expect(labels.some((l) => l.includes('Vezi progresul'))).toBe(true);
    expect(labels.some((l) => l.includes('Alt nivel'))).toBe(true);
    expect(labels.some((l) => l.includes('Acasă'))).toBe(true);
    act(() => root.unmount());
  });

  it('„Vezi progresul” duce la ecranul de progres', () => {
    const api = mockApi();
    const root = mount(api);
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Vezi progresul'));
    act(() => btn!.click());
    expect(api.setView).toHaveBeenCalledWith('prog');
    act(() => root.unmount());
  });

  it('„Joacă din nou” reia același joc și nivel', () => {
    const api = mockApi();
    const root = mount(api);
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Joacă din nou'));
    act(() => btn!.click());
    expect(api.startGame).toHaveBeenCalledWith('calc', 0);
    act(() => root.unmount());
  });
});
