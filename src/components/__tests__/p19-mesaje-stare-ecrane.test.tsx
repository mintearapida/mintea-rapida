// @vitest-environment jsdom
// P19 — mesajele de stare migrate în ecrane care nu pot fi parcurse local în
// browser fără cont (LeaderboardView, căutarea din GamesHubView). Supabase e
// mockuit; logica de încărcare NU se modifică în teste.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({ sb: null as unknown }));

vi.mock('../../lib/supabase', () => ({
  get sb() {
    return h.sb;
  },
  net: <T,>(p: PromiseLike<T>): Promise<T> => Promise.resolve(p),
  subscribeWake: () => () => {},
}));

import { LeaderboardView } from '../LeaderboardView';
import { GamesHubView } from '../../screens/GamesHubView';
import { emptyProgress } from '../../lib/progress';
import { setLang } from '../../lib/i18n';
import type { AppApi } from '../../useApp';

let root: Root | null = null;

function mount(node: React.ReactElement): HTMLElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
  return container;
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

afterEach(() => {
  act(() => {
    root?.unmount();
    root = null;
  });
  document.body.innerHTML = '';
  h.sb = null;
  setLang('ro');
});

const me = { id: 'u1', name: 'Test', e: '🦊' };
const lbProps = {
  me,
  gameId: 'calc',
  level: 0,
  onChangeGame: () => {},
  onChangeLevel: () => {},
  onBack: () => {},
};

describe('P19 — LeaderboardView: stări de încărcare/eroare/empty', () => {
  it('loading inițial (automat la intrarea pe ecran): indicator vizual și text, FĂRĂ regiune live', async () => {
    // sb care nu răspunde niciodată → rămâne în loading
    h.sb = { rpc: () => new Promise(() => {}) };
    const el = mount(<LeaderboardView {...lbProps} />);
    await flush();
    const box = el.querySelector('[data-tone="info"]') as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.textContent).toContain('Se încarcă clasamentul…');
    expect(box.querySelector('svg')).toBeTruthy(); // indicatorul vizual rămâne
    // afișarea automată nu produce anunț la fiecare intrare pe ecran
    expect(box.getAttribute('role')).toBeNull();
    expect(box.getAttribute('aria-live')).toBeNull();
  });

  it('reîncercare cerută explicit („Încearcă din nou”): loading-ul se anunță politicos, o singură dată', async () => {
    h.sb = null; // eroare la prima încărcare
    const el = mount(<LeaderboardView {...lbProps} />);
    await flush();
    const err = el.querySelector('[data-tone="error"]') as HTMLElement;
    expect(err.getAttribute('role')).toBe('alert');
    // de acum încărcarea nu se mai termină → rămânem în loading după reîncercare
    h.sb = { rpc: () => new Promise(() => {}) };
    const btn = [...err.querySelectorAll('button')].find(
      (b) => b.textContent === 'Încearcă din nou',
    ) as HTMLButtonElement;
    await act(async () => {
      btn.click();
      await Promise.resolve();
    });
    await flush();
    const box = el.querySelector('[data-tone="info"]') as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.getAttribute('role')).toBe('status');
    expect(box.getAttribute('aria-live')).toBe('polite');
    expect(box.getAttribute('aria-atomic')).toBe('true');
    expect(box.textContent).toContain('Se încarcă clasamentul…');
  });

  it('după ce încărcarea cerută s-a încheiat, o nouă afișare automată a loading-ului nu mai e anunțată', async () => {
    h.sb = null;
    const el = mount(<LeaderboardView {...lbProps} />);
    await flush();
    // reîncercare care eșuează din nou (sb tot null → eroare imediată)
    const err = el.querySelector('[data-tone="error"]') as HTMLElement;
    const btn = [...err.querySelectorAll('button')].find(
      (b) => b.textContent === 'Încearcă din nou',
    ) as HTMLButtonElement;
    await act(async () => {
      btn.click();
      await Promise.resolve();
    });
    await flush();
    // retried s-a resetat la finalul încărcării: o eroare nouă e anunțată (alert),
    // dar dacă utilizatorul schimbă nivelul și loading-ul reapare, acesta e din nou static
    const err2 = el.querySelector('[data-tone="error"]') as HTMLElement;
    expect(err2.getAttribute('role')).toBe('alert');
    h.sb = { rpc: () => new Promise(() => {}) };
    await act(async () => {
      root!.render(<LeaderboardView {...lbProps} level={1} />);
      await Promise.resolve();
    });
    await flush();
    const box = el.querySelector('[data-tone="info"]') as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.getAttribute('role')).toBeNull();
    expect(box.getAttribute('aria-live')).toBeNull();
  });

  it('eroare de încărcare (fără conexiune): role="alert", mesaj clar și buton real „Încearcă din nou”', async () => {
    h.sb = null; // platformă neconectată → eroare
    const el = mount(<LeaderboardView {...lbProps} />);
    await flush();
    const box = el.querySelector('[data-tone="error"]') as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.getAttribute('role')).toBe('alert');
    expect(box.textContent).toContain('Clasamentul nu s-a încărcat. Verifică internetul și încearcă din nou.');
    const btn = [...box.querySelectorAll('button')].find(
      (b) => b.textContent === 'Încearcă din nou',
    ) as HTMLButtonElement;
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('type')).toBe('button');
    // reîncercarea rămâne accesibilă prin tastatură
    btn.focus();
    expect(document.activeElement).toBe(btn);
  });

  it('clasament gol: empty static (fără anunț live), cu titlu și îndemn', async () => {
    h.sb = { rpc: async () => ({ data: [], error: null }) };
    const el = mount(<LeaderboardView {...lbProps} />);
    await flush();
    const box = el.querySelector('[data-tone="empty"]') as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.getAttribute('role')).toBeNull();
    expect(box.getAttribute('aria-live')).toBeNull();
    expect(box.textContent).toContain('Încă nimeni nu a jucat.');
    expect(box.textContent).toContain('Fii primul pe locul întâi în această săptămână!');
  });

  it('eroarea se traduce în rusă (textele migrate trec prin tr())', async () => {
    setLang('ru');
    h.sb = null;
    const el = mount(<LeaderboardView {...lbProps} />);
    await flush();
    const box = el.querySelector('[data-tone="error"]') as HTMLElement;
    expect(box.textContent).toContain('Таблица лидеров не загрузилась. Проверь интернет и попробуй ещё раз.');
    expect(box.textContent).toContain('Попробуй ещё раз');
  });
});

describe('P19 — GamesHubView: căutare fără rezultate', () => {
  const hubApi = (): AppApi =>
    ({
      best: {},
      dailyMissions: [],
      dailyMissionsDone: [],
      favoriteGames: [],
      featuredMission: null,
      me,
      openGroup: () => {},
      openPick: () => {},
      progress: emptyProgress(),
      search: 'zzzz',
      searchResults: [],
      setSearch: () => {},
      setView: () => {},
      startGame: () => {},
      startQuickWorkout: () => {},
    }) as unknown as AppApi;

  it('empty la căutare: mesajul exist randează în StatusMessage, FĂRĂ anunț live (s-ar repeta la fiecare tastă)', () => {
    const el = mount(<GamesHubView api={hubApi()} />);
    const box = el.querySelector('[data-tone="empty"]') as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.textContent).toContain('Nu am găsit niciun joc cu „zzzz”.');
    expect(box.getAttribute('role')).toBeNull();
    expect(box.getAttribute('aria-live')).toBeNull();
  });
});
