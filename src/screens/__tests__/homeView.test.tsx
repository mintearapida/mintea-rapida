// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { HomeView } from '../HomeView';
import { setLang } from '../../lib/i18n';
import { FREE_IDS } from '../../lib/constants';
import type { AppApi } from '../../useApp';

// act() în React 19 cere mediul de test marcat explicit
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mockApi(lang: 'ro' | 'ru'): AppApi {
  return {
    me: null,
    lang,
    soundOn: true,
    toggleSound: () => {},
    setView: () => {},
    challengeData: { history: {} },
    openLogin: () => {},
    openPick: () => {},
    openLeaderboard: () => {},
    handleSignOut: () => {},
    clearIncoming: () => {},
    setLaunchDaily: () => {},
    freeLevelsDone: 0,
    best: {},
    progress: { gamesPlayed: [], favorites: [] },
  } as unknown as AppApi;
}

function mount(lang: 'ro' | 'ru' = 'ro'): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<HomeView api={mockApi(lang)} />);
  });
  return root;
}

describe('HomeView (pasul 2: structură și UX — ghid V2.0)', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
    setLang('ro'); // izolarea testelor: limba reală se comută prin setLang (ca LangToggle)
  });

  it('jocurile gratuite sunt în față: #free-games înainte de Explorează, cu tabindex=-1', () => {
    mount();
    const titles = [...document.querySelectorAll('.section-title h2')];
    // fără cont, sugestiile sunt doar jocuri gratuite → se ascund (nu se repetă)
    expect(titles.length).toBe(2);
    expect(titles[0].id).toBe('free-games');
    expect(titles[0].getAttribute('tabindex')).toBe('-1');
    expect(titles[0].textContent).toContain('Jocuri gratuite');
    expect(titles[1].textContent).toContain('Explorează');
  });

  it('sugestiile „Încearcă și asta” nu repetă jocurile gratuite deja afișate', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const api = {
      ...mockApi('ro'),
      me: { name: 'Test' },
      progress: { gamesPlayed: [...FREE_IDS], favorites: [] },
    } as unknown as AppApi;
    act(() => {
      root.render(<HomeView api={api} />);
    });
    const titles = [...document.querySelectorAll('.section-title h2')];
    expect(titles.length).toBe(3);
    expect(titles[1].textContent).toContain('Încearcă și asta');
    const lists = [...document.querySelectorAll('.free-games')];
    expect(lists.length).toBe(2); // [0] gratuite, [1] sugestii
    const freeNames = [...lists[0].querySelectorAll('strong')].map((s) => s.textContent);
    const sugNames = [...lists[1].querySelectorAll('strong')].map((s) => s.textContent);
    expect(sugNames.length).toBeGreaterThan(0);
    for (const n of sugNames) expect(freeNames).not.toContain(n);
    act(() => {
      root.unmount();
    });
  });

  it('linkul secundar din hero mută focalizarea la titlul secțiunii (RO)', () => {
    const root = mount('ro');
    const link = document.querySelector('a.secondary') as HTMLAnchorElement;
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('#free-games');
    expect(link.textContent).toContain('Alege un joc gratuit');
    // o singură acțiune principală (galbenă) — pornirea rundei
    expect(document.querySelectorAll('.launch').length).toBe(1);
    act(() => {
      link.click();
    });
    expect(document.activeElement?.id).toBe('free-games');
    act(() => {
      root.unmount();
    });
  });

  it('aceeași comportare în rusă', () => {
    setLang('ru'); // mecanismul real de comutare a limbii (ca LangToggle)
    const root = mount('ru');
    const link = document.querySelector('a.secondary') as HTMLAnchorElement;
    expect(link.textContent).toContain('Выбрать бесплатную игру');
    act(() => {
      link.click();
    });
    expect(document.activeElement?.id).toBe('free-games');
    act(() => {
      root.unmount();
    });
  });
});

// P32 — ordinea consecventă jocuri → cursuri → teste → progres; destinația activă fără culoare.
describe('P32 — navigarea între secțiuni', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('ordinea în bara de sus: Acasă, Jocuri, Cursuri, Teste, Progres', () => {
    const root = mount('ro');
    const labels = [...document.querySelectorAll('nav[aria-label] > button')].map((b) => b.textContent?.trim());
    expect(labels[0]).toBe('Acasă');
    expect(labels[1]).toBe('Jocuri');
    expect(labels[2]).toBe('Cursuri');
    expect(labels[3]).toBe('Teste');
    expect(labels[labels.length - 1]).toContain('Progres');
    act(() => root.unmount());
  });

  it('destinația curentă are aria-current și marcaj de formă (clasa nav-current)', () => {
    const root = mount('ro');
    const current = document.querySelector('nav[aria-label] [aria-current="page"]');
    expect(current?.textContent).toContain('Acasă');
    expect(current?.classList.contains('nav-current')).toBe(true);
    act(() => root.unmount());
  });
});
