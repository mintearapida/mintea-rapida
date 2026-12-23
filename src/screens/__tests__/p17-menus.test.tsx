// @vitest-environment jsdom
// P17 — meniurile din HomeView: NEBLOCANTE, semantică nativă de butoane
// (fără role=menu), aria-expanded/aria-haspopup corecte, acces complet din
// tastatură, închidere prin declanșator/clic exterior (inclusiv atingere)/
// Escape, schimbarea limbii cu meniul deschis, fără confirmare la „Ieși din cont”.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { HomeView } from '../HomeView';
import { setLang } from '../../lib/i18n';
import type { AppApi } from '../../useApp';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

function mockApi(over: Partial<AppApi> = {}): AppApi {
  return {
    me: null,
    lang: 'ro',
    soundOn: true,
    toggleSound: () => {},
    setView: vi.fn(),
    challengeData: { history: {} },
    openLogin: () => {},
    openPick: () => {},
    openLeaderboard: () => {},
    handleSignOut: vi.fn(),
    clearIncoming: () => {},
    setLaunchDaily: () => {},
    freeLevelsDone: 0,
    best: {},
    progress: { gamesPlayed: [], favorites: [] },
    ...over,
  } as unknown as AppApi;
}

function mount(api: AppApi): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(<HomeView api={api} />);
  });
  return root;
}

function unmount(): void {
  if (root) {
    act(() => root!.unmount());
    root = null;
  }
  document.body.innerHTML = '';
}

function langBtn(): HTMLButtonElement {
  return document.querySelector('button.lang') as HTMLButtonElement;
}

function pressEscape(): void {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  });
}

function pressKeyOn(target: HTMLElement, key: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

function pointerDownOutside(): void {
  act(() => {
    // „atingere”/clic în afara meniului — pe conținutul paginii
    (document.querySelector('.content') as HTMLElement).dispatchEvent(new Event('pointerdown', { bubbles: true }));
  });
}

afterEach(() => {
  unmount();
  setLang('ro');
});

describe('P17 — meniul de limbă (neblocant, semantică nativă)', () => {
  it('declanșatorul are aria-expanded/aria-haspopup/aria-controls corecte; meniul NU are role=menu', () => {
    mount(mockApi());
    expect(langBtn().getAttribute('aria-expanded')).toBe('false');
    expect(langBtn().getAttribute('aria-haspopup')).toBe('true');
    expect(langBtn().getAttribute('aria-controls')).toBe('mr-lang-menu');
    act(() => langBtn().click());
    expect(langBtn().getAttribute('aria-expanded')).toBe('true');
    const menu = document.getElementById('mr-lang-menu')!;
    expect(menu).not.toBeNull();
    // semantică HTML nativă: butoane obișnuite, FĂRĂ role=menu/menuitem (condiția 1)
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.querySelector('[role="menuitem"]')).toBeNull();
    expect([...menu.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Română', 'Русский']);
  });

  it('opțiunile sunt accesibile din tastatură: ordinea DOM pune meniul imediat după declanșator, iar săgețile navighează', () => {
    mount(mockApi());
    act(() => langBtn().click());
    const menu = document.getElementById('mr-lang-menu')!;
    // ordinea DOM: butonul limbă → meniul lui → butonul cont (Tab intră direct în meniu)
    const order = [...document.querySelectorAll('.utilities > button, .options, .options button')].map((el) =>
      el.id || el.className || el.textContent,
    );
    expect(order.indexOf('mr-lang-menu')).toBeGreaterThan(-1);
    const accountBtn = document.querySelector('button.account')!;
    expect(menu.nextElementSibling).toBe(accountBtn);
    // navigare cu săgeți (opțional peste semantica nativă)
    const [ro, ru] = [...menu.querySelectorAll('button')] as HTMLButtonElement[];
    act(() => ro.focus());
    pressKeyOn(menu, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('Русский');
    pressKeyOn(menu, 'ArrowDown'); // ciclu
    expect(document.activeElement?.textContent).toBe('Română');
    pressKeyOn(menu, 'ArrowUp');
    expect(document.activeElement?.textContent).toBe('Русский');
    pressKeyOn(menu, 'Home');
    expect(document.activeElement?.textContent).toBe('Română');
    pressKeyOn(menu, 'End');
    expect(document.activeElement?.textContent).toBe('Русский');
  });

  it('Escape închide meniul și focalizarea rămâne/revine pe declanșator', () => {
    mount(mockApi());
    act(() => langBtn().focus());
    act(() => langBtn().click());
    const ru = [...document.querySelectorAll('#mr-lang-menu button')].find((b) => b.textContent === 'Русский') as HTMLButtonElement;
    act(() => ru.focus()); // utilizatorul a intrat în meniu
    pressEscape();
    expect(document.getElementById('mr-lang-menu')).toBeNull();
    expect(langBtn().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(langBtn());
  });

  it('clicul/atingerea în exterior închide meniul (inclusiv pe ecran mic)', () => {
    mount(mockApi());
    act(() => langBtn().click());
    expect(document.getElementById('mr-lang-menu')).not.toBeNull();
    pointerDownOutside();
    expect(document.getElementById('mr-lang-menu')).toBeNull();
  });

  it('meniul e NEBLOCANT: pagina rămâne interactivă cu meniul deschis', () => {
    const api = mockApi();
    mount(api);
    act(() => langBtn().click());
    // un buton obișnuit al paginii funcționează cu meniul deschis
    const toate = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Toate jocurile')) as HTMLButtonElement;
    // secvența reală din browser: mai întâi pointerdown (închide meniul), apoi click
    act(() => {
      toate.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      toate.click();
    });
    expect(api.setView).toHaveBeenCalledWith('games');
    // iar clicul în exterior a închis și meniul
    expect(document.getElementById('mr-lang-menu')).toBeNull();
  });

  it('schimbarea limbii cu meniul deschis: alege Русский → meniul se închide, interfața e în rusă', () => {
    mount(mockApi());
    act(() => langBtn().click());
    const ru = [...document.querySelectorAll('#mr-lang-menu button')].find((b) => b.textContent === 'Русский') as HTMLButtonElement;
    act(() => ru.click());
    expect(document.getElementById('mr-lang-menu')).toBeNull();
    expect(document.body.textContent).toContain('Главная'); // Acasă în rusă
    // (textul „RO/RU” de pe buton vine din api.lang, sincronizat de useApp în
    // aplicația reală — aici api e static, deci verificăm doar limba efectivă)
  });
});

describe('P17 — meniul contului (doar cu sesiune)', () => {
  it('fără sesiune: butonul „Intră în cont” NU are atribute de meniu', () => {
    mount(mockApi());
    const account = document.querySelector('button.account') as HTMLButtonElement;
    expect(account.textContent).toContain('Intră în cont');
    expect(account.getAttribute('aria-haspopup')).toBeNull();
    expect(account.getAttribute('aria-expanded')).toBeNull();
    expect(account.getAttribute('aria-controls')).toBeNull();
  });

  it('cu sesiune: meniul contului are atribute corecte, opțiuni native, Escape + revenire la declanșator', () => {
    const api = mockApi({ me: { id: 'u1', name: 'Ana', e: '🦊' } } as Partial<AppApi>);
    mount(api);
    const account = document.querySelector('button.account') as HTMLButtonElement;
    expect(account.getAttribute('aria-haspopup')).toBe('true');
    expect(account.getAttribute('aria-expanded')).toBe('false');
    expect(account.getAttribute('aria-controls')).toBe('mr-user-menu');
    act(() => account.focus());
    act(() => account.click());
    expect(account.getAttribute('aria-expanded')).toBe('true');
    const menu = document.getElementById('mr-user-menu')!;
    expect([...menu.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Progres', 'Ieși din cont']);
    pressEscape();
    expect(document.getElementById('mr-user-menu')).toBeNull();
    expect(document.activeElement).toBe(account);
  });

  it('„Ieși din cont” rămâne FĂRĂ dialog de confirmare (logica acțiunilor nemodificată)', () => {
    const api = mockApi({ me: { id: 'u1', name: 'Ana', e: '🦊' } } as Partial<AppApi>);
    mount(api);
    const account = document.querySelector('button.account') as HTMLButtonElement;
    act(() => account.click());
    const signOutBtn = [...document.querySelectorAll('#mr-user-menu button')].find((b) =>
      b.textContent?.includes('Ieși din cont'),
    ) as HTMLButtonElement;
    act(() => signOutBtn.click());
    expect(api.handleSignOut).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe('P17 — RO/RU la meniuri', () => {
  it('meniul contului și butonul de limbă sunt traduse complet în rusă', () => {
    setLang('ru');
    const api = mockApi({ me: { id: 'u1', name: 'Ana', e: '🦊' } } as Partial<AppApi>);
    mount(api);
    const account = document.querySelector('button.account') as HTMLButtonElement;
    act(() => account.click());
    const items = [...document.querySelectorAll('#mr-user-menu button')].map((b) => b.textContent);
    expect(items[0]).toBe('Прогресс');
    expect(items[1]).toContain('Выйти из аккаунта');
    expect(langBtn().getAttribute('aria-label')).toBe('Язык');
    setLang('ro');
  });
});
