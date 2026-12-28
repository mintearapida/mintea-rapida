// @vitest-environment jsdom
// P33 — catalogul: starea fără rezultate are resetare; jocurile gratuite sunt explicate.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { GamesHubView } from '../GamesHubView';
import { emptyProgress } from '../../lib/progress';
import { setLang } from '../../lib/i18n';
import type { AppApi } from '../../useApp';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function makeApi(search: string) {
  const setSearch = vi.fn();
  const api = {
    best: {},
    dailyMissions: [],
    dailyMissionsDone: 0,
    favoriteGames: [],
    featuredMission: null,
    me: { id: 'u1', name: 'Ana' },
    openGroup: vi.fn(),
    openPick: vi.fn(),
    progress: emptyProgress(),
    search,
    searchResults: [],
    setSearch,
    setView: vi.fn(),
    startGame: vi.fn(),
    startQuickWorkout: vi.fn(),
  } as unknown as AppApi;
  return { api, setSearch };
}

async function render(api: AppApi) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(<GamesHubView api={api} />);
  });
  return { el, root };
}

afterEach(() => {
  document.body.innerHTML = '';
  setLang('ro');
});

describe('P33 — GamesHubView', () => {
  it('fără rezultate: butonul „Șterge căutarea” golește căutarea', async () => {
    const { api, setSearch } = makeApi('zzzz');
    const { el, root } = await render(api);
    expect(el.textContent).toContain('Nu am găsit niciun joc');
    const reset = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Șterge căutarea'));
    expect(reset).toBeDefined();
    act(() => reset!.click());
    expect(setSearch).toHaveBeenCalledWith('');
    await act(async () => root.unmount());
  });

  it('secțiunea gratuită explică disponibilitatea fără cont', async () => {
    const { api } = makeApi('');
    const { el, root } = await render(api);
    expect(el.textContent).toContain('pornesc direct, fără cont');
    await act(async () => root.unmount());
  });
});
