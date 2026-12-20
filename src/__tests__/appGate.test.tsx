// @vitest-environment jsdom
// Integrare: poarta de acces (URL = UI), sesiune/expirare, erori la autentificare,
// restaurarea limbii. Supabase e mockuit; politica (lib/viewPolicy) e reală.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({
  session: null as null | { user: { id: string } },
  authListener: null as null | ((event: string) => void),
  getSessionImpl: async () => ({ data: { session: null as null | { user: { id: string } } } }),
  signInImpl: async (): Promise<{ data: Record<string, never>; error: { status?: number; message: string } | null }> => ({
    data: {},
    error: { status: 400, message: 'invalid' },
  }),
}));

vi.mock('../lib/supabase', () => {
  const sb = {
    auth: {
      getSession: () => h.getSessionImpl(),
      onAuthStateChange: (cb: (event: string) => void) => {
        h.authListener = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      signInWithPassword: () => h.signInImpl(),
      signOut: async () => {},
    },
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: { name: 'Test', avatar: '🦊' } }) }) }),
    }),
    rpc: async () => ({ data: [] }),
  };
  return { sb, net: <T,>(p: PromiseLike<T>): Promise<T> => Promise.resolve(p), subscribeWake: () => () => {} };
});

import { App } from '../App';
import { setLang } from '../lib/i18n';

function mountAt(path: string): Root {
  window.history.replaceState({}, '', path);
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<App />);
  });
  return root;
}

async function flushBoot(root: Root) {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
  return root;
}

const hasLoginForm = () => Boolean(document.querySelector('input[type="password"]'));

async function boot(path: string): Promise<Root> {
  const root = mountAt(path);
  await flushBoot(root);
  return root;
}

describe('Poarta de acces: URL = UI (viewPolicy în App)', () => {
  beforeEach(() => {
    h.session = null;
    h.authListener = null;
    h.getSessionImpl = async () => ({ data: { session: null } });
    h.signInImpl = async () => ({ data: {}, error: { status: 400, message: 'invalid' } });
    localStorage.clear();
  });
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
    setLang('ro');
  });

  it('oaspete pe /sah: interzis (LoginView), nu tabla de șah', async () => {
    const root = await boot('/sah');
    expect(hasLoginForm()).toBe(true);
    act(() => root.unmount());
  });

  it('oaspete pe /clasament: interzis (LoginView)', async () => {
    const root = await boot('/clasament');
    expect(hasLoginForm()).toBe(true);
    act(() => root.unmount());
  });

  it('oaspete pe /dame și /duelul-mintii: interzis', async () => {
    for (const path of ['/dame', '/duelul-mintii']) {
      const root = await boot(path);
      expect(hasLoginForm(), path).toBe(true);
      act(() => root.unmount());
    }
  });

  it('oaspete pe /cate-sunt/2 (joc ne-gratuit): interzis — ca butonul blocat din UI', async () => {
    const root = await boot('/cate-sunt/2');
    expect(hasLoginForm()).toBe(true);
    act(() => root.unmount());
  });

  it('oaspete pe /calcul-rapid/2 (joc gratuit): permis, fără LoginView', async () => {
    const root = await boot('/calcul-rapid/2');
    expect(hasLoginForm()).toBe(false);
    act(() => root.unmount());
  });

  it('oaspete pe /test-citire: interzis (LoginView)', async () => {
    const root = await boot('/test-citire');
    expect(hasLoginForm()).toBe(true);
    act(() => root.unmount());
  });

  it('cu sesiune: /sah și /clasament sunt permise', async () => {
    h.session = { user: { id: 'u1' } };
    h.getSessionImpl = async () => ({ data: { session: h.session } });
    for (const path of ['/sah', '/clasament']) {
      const root = await boot(path);
      expect(hasLoginForm(), path).toBe(false);
      act(() => root.unmount());
    }
  });

  it('sesiune expirată (SIGNED_OUT în timpul folosirii): revine la oaspete + acasă', async () => {
    h.session = { user: { id: 'u1' } };
    h.getSessionImpl = async () => ({ data: { session: h.session } });
    const root = await boot('/clasament');
    expect(hasLoginForm()).toBe(false);
    await act(async () => {
      h.authListener?.('SIGNED_OUT');
      await Promise.resolve();
    });
    // fără sesiune: clasamentul cade pe LoginView, apoi navigarea acasă e activă
    expect(document.body.textContent).not.toContain('Clasamentul e pentru conturi');
    act(() => root.unmount());
  });

  it('eroarea de rețea la login are mesaj distinct față de credențialele greșite', async () => {
    const root = await boot('/cont');
    const user = document.querySelector('input[type="text"], input:not([type])') as HTMLInputElement;
    const pw = document.querySelector('input[type="password"]') as HTMLInputElement;
    const setVal = (el: HTMLInputElement, v: string) => {
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
      setter?.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    await act(async () => {
      setVal(user, 'elev');
      setVal(pw, 'parola-gresita');
    });
    h.signInImpl = async () => ({ data: {}, error: { message: 'Failed to fetch' } }); // fără status = rețea
    await act(async () => {
      const form = document.querySelector('form') as HTMLFormElement;
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(document.body.textContent).toContain('Conexiunea a eșuat');
    act(() => root.unmount());
  });

  it('restaurarea limbii după refresh: mr_lang=ru se încarcă la inițializarea modulului și se reflectă în UI', async () => {
    // 1) la „refresh" modulul i18n se reîncarcă din stoc — verificăm restaurarea reală
    localStorage.setItem('mr_lang', 'ru');
    vi.resetModules();
    const fresh = await import('../lib/i18n');
    expect(fresh.getLang()).toBe('ru');
    // 2) interfața reflectă limba activă (mecanismul real, ca LangToggle)
    await act(async () => {
      setLang('ru');
    });
    const root = await boot('/');
    expect(document.body.textContent).toContain('Быстрый');
    act(() => root.unmount());
  });

  it('eroarea Supabase la restaurarea sesiunii: aplicația continuă ca oaspete', async () => {
    h.getSessionImpl = async () => {
      throw new Error('network down');
    };
    const root = await boot('/');
    expect(hasLoginForm()).toBe(false); // home, nu blocat
    expect(document.body.textContent).toContain('Jocuri gratuite');
    act(() => root.unmount());
  });
});
