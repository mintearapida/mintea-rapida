// @vitest-environment jsdom
// P1-4: accesul cu cod de vizualizare — cod valid → raport DOAR-CITIRE;
// cod invalid → mesaj clar, fără date.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

const rpcMock = vi.fn();
vi.mock('../../lib/supabase', () => ({
  sb: { rpc: (...args: unknown[]) => rpcMock(...args) },
  net: (p: Promise<unknown>) => p,
  subscribeWake: () => () => {},
}));

import { ParentCodeView } from '../ParentCodeView';
import type { AppApi } from '../../useApp';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mount(): { root: Root; setView: ReturnType<typeof vi.fn> } {
  const setView = vi.fn();
  const api = { setView } as unknown as AppApi;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<ParentCodeView api={api} />);
  });
  return { root, setView };
}

const SAMPLE_REPORT = {
  name: 'Ana',
  plays: 12,
  totalPoints: 500,
  recordsBroken: 3,
  perfectRounds: 1,
  bestCombo: 9,
  gamesPlayed: ['cal', 'mem'],
  boardWins: 0,
  duelWins: 0,
  currentStreak: 2,
  bestStreak: 4,
  activeDays: ['2026-12-19', '2026-12-20'],
  daily: { '2026-12-20': { plays: 4, records: 1, starsEarned: 2, bestByGame: { cal: 95 } } },
  unlockedBadges: ['first'],
  badgeDates: { first: '2026-12-19' },
  recent: [{ gameId: 'cal', level: 0, score: 95, stars: 3, isRecord: true, at: 1797300000000 }],
  recent20: [{ gameId: 'cal', level: 0, score: 95, stars: 3, isRecord: true, at: 1797300000000 }],
  best: { cal_0: 95 },
  favorites: [],
  prefs: { countdown: false, sound: true, vibrate: true },
};

describe('ParentCodeView (P1-4)', () => {
  beforeEach(() => {
    rpcMock.mockReset();
  });
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('cod valid → raportul se deschide doar-citire', async () => {
    rpcMock.mockResolvedValue({ data: SAMPLE_REPORT, error: null });
    const { root } = mount();
    const input = document.querySelector('input') as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'ABCD-EFGH-JKMN');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      (document.querySelector('form') as HTMLFormElement).requestSubmit();
      await new Promise((r) => setTimeout(r, 50)); // hash-ul (crypto.subtle) e asincron real
    });
    const text = document.body.textContent || '';
    expect(text).toContain('Mod vizualizare');
    expect(text).toContain('Frecvența activității');
    expect(text).toContain('12'); // runde
    expect(text).toContain('Nu este o evaluare a inteligenței');
    // BL-1: garanția doar-citire — singurul RPC e cel de rezolvare a codului.
    const names = rpcMock.mock.calls.map((c) => c[0]);
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((n) => n === 'mr_resolve_view_code')).toBe(true);
    expect(names).not.toContain('mr_record_round');
    expect(names).not.toContain('submit_score');
    act(() => root.unmount());
  });

  it('cod invalid → mesaj clar, fără raport', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    const { root } = mount();
    const input = document.querySelector('input') as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'XXXX-XXXX-XXXX');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      (document.querySelector('form') as HTMLFormElement).requestSubmit();
      await new Promise((r) => setTimeout(r, 50)); // hash-ul (crypto.subtle) e asincron real
    });
    const text = document.body.textContent || '';
    expect(text).toContain('Cod invalid, expirat sau revocat');
    expect(text).not.toContain('Frecvența activității');
    act(() => root.unmount());
  });
});
