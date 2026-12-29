// @vitest-environment jsdom
// Integrare: comportamentul când platforma nu e conectată la bază (sb = null).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('../lib/supabase', () => ({
  sb: null,
  net: <T,>(p: PromiseLike<T>): Promise<T> => Promise.resolve(p),
  subscribeWake: () => () => {},
}));

import { App } from '../App';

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

describe('Fără backend (sb = null)', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('aplicația pornește în modul oaspete, fără erori', async () => {
    const root = mountAt('/');
    await act(async () => {
      await Promise.resolve();
    });
    expect(document.body.textContent).toContain('Jocuri gratuite');
    act(() => root.unmount());
  });

  it('loginul afișează mesajul „platforma nu e conectată"', async () => {
    const root = mountAt('/cont');
    await act(async () => {
      await Promise.resolve();
    });
    const user = document.querySelector('input[type="text"], input:not([type])') as HTMLInputElement;
    const pw = document.querySelector('input[type="password"]') as HTMLInputElement;
    const setVal = (el: HTMLInputElement, v: string) => {
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
      setter?.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    await act(async () => {
      setVal(user, 'elev');
      setVal(pw, 'parola');
    });
    await act(async () => {
      const form = document.querySelector('form') as HTMLFormElement;
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(document.body.textContent).toContain('Serviciul nu răspunde acum');
    act(() => root.unmount());
  });

  it('P16 — eroarea de platformă e generală cu „Reîncearcă"; parola se șterge, numele rămâne', async () => {
    const root = mountAt('/cont');
    await act(async () => {
      await Promise.resolve();
    });
    const user = document.querySelector('input[type="text"], input:not([type])') as HTMLInputElement;
    const pw = document.querySelector('input[type="password"]') as HTMLInputElement;
    const setVal = (el: HTMLInputElement, v: string) => {
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
      setter?.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    await act(async () => {
      setVal(user, 'elev-test');
      setVal(pw, 'parola-mea');
    });
    await act(async () => {
      const form = document.querySelector('form') as HTMLFormElement;
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await Promise.resolve();
      await Promise.resolve();
    });
    // mesaj general (nu de parolă), cu posibilitate de reîncercare
    expect(document.body.textContent).toContain('Serviciul nu răspunde acum');
    expect(document.body.textContent).toContain('Reîncearcă');
    expect(document.querySelector('#mr-pw-err')).toBeNull();
    expect(document.querySelector('#mr-user-err')).toBeNull();
    // parola se golește și se ascunde; numele de utilizator rămâne
    expect(user.value).toBe('elev-test');
    expect(pw.value).toBe('');
    expect(pw.getAttribute('type')).toBe('password');
    act(() => root.unmount());
  });
});
