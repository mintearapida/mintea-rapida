// @vitest-environment jsdom
// P16 — Formulare prietenoase (LoginView): câmpuri goale, autentificare nereușită,
// eroare de rețea, păstrarea numelui, ștergerea parolei, RO/RU, trimitere repetată.
// Supabase e mockuit; mecanismul real de autentificare nu se modifică în teste.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const h = vi.hoisted(() => ({
  signInCalls: 0,
  signInImpl: async (): Promise<{ data: Record<string, never>; error: { status?: number; message: string } | null }> => ({
    data: {},
    error: { status: 400, message: 'invalid' },
  }),
}));

vi.mock('../lib/supabase', () => {
  const sb = {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: () => {
        h.signInCalls++;
        return h.signInImpl();
      },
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

let root: Root | null = null;

const userEl = () => document.querySelector('#mr-user') as HTMLInputElement;
const pwEl = () => document.querySelector('#mr-pw') as HTMLInputElement;
const submitBtn = () => document.querySelector('button[type="submit"]') as HTMLButtonElement;
const loginBox = () => document.querySelector('#mr-login-err');

const setVal = (el: HTMLInputElement, v: string) => {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
  setter?.call(el, v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
};

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function bootLogin() {
  window.history.replaceState({}, '', '/cont');
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(<App />);
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function submitForm() {
  await act(async () => {
    const form = document.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

beforeEach(() => {
  h.signInCalls = 0;
  h.signInImpl = async () => ({ data: {}, error: { status: 400, message: 'invalid' } });
  localStorage.clear();
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  document.body.innerHTML = '';
  setLang('ro');
});

describe('P16 — formularul de conectare (LoginView)', () => {
  it('câmpuri goale: erori explicite lângă fiecare câmp, fără apel de autentificare, focus pe primul câmp', async () => {
    await bootLogin();
    await submitForm();
    expect(h.signInCalls).toBe(0);
    expect(document.querySelector('#mr-user-err')?.textContent).toContain('Scrie numele');
    expect(document.querySelector('#mr-pw-err')?.textContent).toContain('Scrie parola');
    expect(userEl().getAttribute('aria-invalid')).toBe('true');
    expect(pwEl().getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(userEl());
    // fără eroare generală — mesajele sunt ale câmpurilor
    expect(loginBox()).toBeNull();
  });

  it('butonul de conectare rămâne activ când câmpurile sunt goale', async () => {
    await bootLogin();
    expect(submitBtn().disabled).toBe(false);
  });

  it('autentificare nereușită: mesaj general (fără a pretinde care câmp), fără erori pe câmp', async () => {
    await bootLogin();
    await act(async () => {
      setVal(userEl(), 'elev-test');
      setVal(pwEl(), 'parola-mea');
    });
    await submitForm();
    expect(h.signInCalls).toBe(1);
    expect(loginBox()?.textContent).toContain('Nume sau parolă greșite.');
    expect(loginBox()?.getAttribute('role')).toBe('alert');
    // nu pretindem că știm care câmp e greșit: niciun mesaj inline de câmp
    expect(document.querySelector('#mr-user-err')).toBeNull();
    expect(document.querySelector('#mr-pw-err')).toBeNull();
  });

  it('eroare de rețea: mesaj general cu „Reîncearcă", NU eroare de parolă', async () => {
    h.signInImpl = async () => ({ data: {}, error: { message: 'Failed to fetch' } });
    await bootLogin();
    await act(async () => {
      setVal(userEl(), 'elev-test');
      setVal(pwEl(), 'parola-mea');
    });
    await submitForm();
    expect(loginBox()?.textContent).toContain('Conexiunea a eșuat');
    expect(loginBox()?.textContent).toContain('Reîncearcă');
    expect(document.querySelector('#mr-pw-err')).toBeNull();
    expect(document.querySelector('#mr-user-err')).toBeNull();
    // butonul de reîncercare închide mesajul și duce focusul pe parolă
    const retry = [...document.querySelectorAll('#mr-login-err button')].find((b) =>
      (b.textContent || '').includes('Reîncearcă'),
    ) as HTMLButtonElement;
    await act(async () => {
      retry.click();
      await Promise.resolve();
    });
    expect(loginBox()).toBeNull();
    expect(document.activeElement).toBe(pwEl());
  });

  it('păstrarea numelui de utilizator după orice eroare recuperabilă', async () => {
    await bootLogin();
    await act(async () => {
      setVal(userEl(), 'elev-test');
      setVal(pwEl(), 'parola-mea');
    });
    await submitForm(); // eroare de autentificare
    expect(userEl().value).toBe('elev-test');
    h.signInImpl = async () => ({ data: {}, error: { message: 'Failed to fetch' } });
    await act(async () => {
      setVal(pwEl(), 'alta-parola');
    });
    await submitForm(); // eroare de rețea
    expect(userEl().value).toBe('elev-test');
  });

  it('ștergerea și reascunderea parolei după eroare (inclusiv dacă era afișată)', async () => {
    await bootLogin();
    await act(async () => {
      setVal(userEl(), 'elev-test');
      setVal(pwEl(), 'parola-mea');
    });
    // afișează parola (butonul ochi)
    const eye = document.querySelector('button[aria-label="Arată parola"]') as HTMLButtonElement;
    await act(async () => {
      eye.click();
      await Promise.resolve();
    });
    expect(pwEl().getAttribute('type')).toBe('text');
    await submitForm(); // eroare de autentificare
    expect(pwEl().value).toBe('');
    expect(pwEl().getAttribute('type')).toBe('password');
  });

  it('RO/RU: etichete, exemple fictive, ajutor și erori traduse complet', async () => {
    await act(async () => {
      setLang('ru');
    });
    await bootLogin();
    expect(document.body.textContent).toContain('Имя пользователя');
    expect(pwEl()).toBeTruthy();
    expect(userEl().getAttribute('placeholder')).toBe('напр.: andrei');
    expect(document.querySelector('#mr-user-help')?.textContent).toContain('Имя, полученное от взрослого');
    expect(document.querySelector('#mr-pw-help')?.textContent).toContain('Пароль, полученный от взрослого');
    await submitForm(); // câmpuri goale → erori în rusă
    expect(document.querySelector('#mr-user-err')?.textContent).toContain('Введи имя');
    expect(document.querySelector('#mr-pw-err')?.textContent).toContain('Введи пароль');
    // și înapoi în română
    await act(async () => {
      setLang('ro');
      await Promise.resolve();
    });
    expect(document.body.textContent).toContain('Nume utilizator');
    expect(userEl().getAttribute('placeholder')).toBe('ex: andrei');
    expect(document.querySelector('#mr-user-err')?.textContent).toContain('Scrie numele');
  });

  it('trimitere repetată blocată; spinner vizibil în timpul autentificării', async () => {
    let resolveSignIn: (v: { data: Record<string, never>; error: { status?: number; message: string } | null }) => void;
    h.signInImpl = () => new Promise((r) => { resolveSignIn = r; });
    await bootLogin();
    await act(async () => {
      setVal(userEl(), 'elev-test');
      setVal(pwEl(), 'parola-mea');
    });
    await submitForm();
    // în curs: buton blocat, spinner vizibil, text „Se conectează…"
    expect(submitBtn().disabled).toBe(true);
    expect(submitBtn().getAttribute('aria-busy')).toBe('true');
    expect(document.querySelector('.toy-spinner')).toBeTruthy();
    expect(submitBtn().textContent).toContain('Se conectează');
    // a doua trimitere în timpul primeia este blocată
    await submitForm();
    expect(h.signInCalls).toBe(1);
    // după răspuns, starea de trimitere se încheie
    await act(async () => {
      resolveSignIn!({ data: {}, error: { status: 400, message: 'invalid' } });
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(submitBtn().disabled).toBe(false);
    expect(document.querySelector('.toy-spinner')).toBeNull();
    expect(loginBox()?.textContent).toContain('Nume sau parolă greșite.');
  });
});
