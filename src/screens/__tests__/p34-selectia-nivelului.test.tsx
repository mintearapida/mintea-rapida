// @vitest-environment jsdom
// P34 — selecția nivelului: recomandat separat de record; titlul rămâne vizibil; anunț ARIA.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { PickView } from '../PickView';
import { GAMES } from '../../lib/constants';
import { emptyProgress } from '../../lib/progress';
import { setLang } from '../../lib/i18n';
import type { AppApi } from '../../useApp';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function apiWith(progress: ReturnType<typeof emptyProgress>, best: Record<string, number> = {}) {
  const game = GAMES.find((g) => g.id === 'cal') ?? GAMES[0];
  return {
    api: {
      activeGame: game,
      best,
      progress,
      setActiveGroupId: vi.fn(),
      setView: vi.fn(),
      startGame: vi.fn(),
      toggleFavorite: vi.fn(),
    } as unknown as AppApi,
    game,
  };
}

async function render(api: AppApi) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(<PickView api={api} />);
  });
  return { el, root };
}

afterEach(() => {
  document.body.innerHTML = '';
  setLang('ro');
});

describe('P34 — PickView', () => {
  it('fără ultima rundă: nu apare nicio etichetă „Recomandat”', async () => {
    const { api } = apiWith(emptyProgress());
    const { el, root } = await render(api);
    expect(el.textContent).not.toContain('Recomandat pentru tine');
    await act(async () => root.unmount());
  });

  it('după o rundă grea: nivelul mai ușor e recomandat, cu text (nu doar culoare)', async () => {
    const progress = emptyProgress();
    progress.recent = [{ gameId: 'cal', level: 2, stars: 0 } as never];
    const { api } = apiWith(progress, { cal_2: 40 });
    const { el, root } = await render(api);
    const badges = [...el.querySelectorAll('[id^="rec-cal-"]')];
    expect(badges).toHaveLength(1);
    expect(badges[0].id).toBe('rec-cal-1');
    expect(badges[0].textContent).toBe('Recomandat pentru tine');
    // recordul rămâne etichetat separat
    expect(el.textContent).toContain('Record:');
    await act(async () => root.unmount());
  });

  it('nivelul recomandat e legat de card prin aria-describedby', async () => {
    const progress = emptyProgress();
    progress.recent = [{ gameId: 'cal', level: 1, stars: 3 } as never];
    const { api } = apiWith(progress);
    const { el, root } = await render(api);
    const btn = [...el.querySelectorAll('button')].find((b) => b.getAttribute('aria-describedby') === 'rec-cal-2');
    expect(btn).toBeDefined();
    expect(btn!.textContent).toContain('Greu');
    await act(async () => root.unmount());
  });

  it('explicația cu exemplu există în RO și RU; titlul jocului rămâne în antet', async () => {
    const { api, game } = apiWith(emptyProgress());
    const { el, root } = await render(api);
    expect(el.textContent).toContain('Ex.: Ușor = 1 pct, Greu = 2 pct.');
    expect(el.textContent).toContain(game.n);
    await act(async () => root.unmount());
    setLang('ru');
    const again = await render(api);
    expect(again.el.textContent).toContain('Напр.: Лёгкий = 1 очко, Трудный = 2 очка.');
    await act(async () => again.root.unmount());
  });
});
