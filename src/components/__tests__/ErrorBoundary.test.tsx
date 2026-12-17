// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import ErrorBoundary from '../ErrorBoundary';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const Boom = () => {
  throw new Error('Module boom');
};

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('arată mesajul prietenos când un copil aruncă eroare', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    act(() => {
      root.render(
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>,
      );
    });
    expect(host.textContent).toContain('Ceva n-a mers bine');
    expect(host.textContent).toContain('Încearcă din nou');
    spy.mockRestore();
  });

  it('butonul „Încearcă din nou" dă reload real (nu doar re-randare)', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reload = vi.fn();
    const original = window.location;
    Object.defineProperty(window, 'location', {
      value: { ...original, reload },
      writable: true,
      configurable: true,
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    act(() => {
      root.render(
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>,
      );
    });
    const btn = host.querySelector('button');
    act(() => btn?.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(reload).toHaveBeenCalledTimes(1);
    Object.defineProperty(window, 'location', { value: original, writable: true, configurable: true });
    spy.mockRestore();
  });
});
