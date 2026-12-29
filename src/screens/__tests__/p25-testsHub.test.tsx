// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { TestsHubView } from '../TestsHubView';
import { setLang } from '../../lib/i18n';
import { TEST_ILLUSTRATIONS } from '../../lib/constants';
import type { AppApi } from '../../useApp';

// act() în React 19 cere mediul de test marcat explicit
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mockApi(): AppApi {
  return {
    me: null,
    setView: () => {},
    openLogin: () => {},
  } as unknown as AppApi;
}

const mounted: Root[] = [];

function mount(): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  mounted.push(root);
  act(() => {
    root.render(<TestsHubView api={mockApi()} />);
  });
  return root;
}

/** Fișierul de fundal al ilustrației de test (span cu data-art-state). */
function illustrationSpan(): HTMLElement {
  const el = document.querySelector('[data-art-state]') as HTMLElement | null;
  if (!el) throw new Error('ilustrația testului nu este randată');
  return el;
}

describe('P25 — ilustrația testului de citire', () => {
  afterEach(() => {
    act(() => {
      while (mounted.length) mounted.pop()?.unmount();
      document.body.innerHTML = '';
    });
    act(() => setLang('ro'));
  });

  it('fișierul ilustrației există în public/ și este WebP', () => {
    const rel = TEST_ILLUSTRATIONS.citire;
    expect(rel).toBe('/tests/citire-448.webp');
    const abs = join(process.cwd(), 'public', rel);
    expect(existsSync(abs)).toBe(true);
  });

  it('ilustrația este legată de ID-ul testului, nu de limbă: aceeași sursă în RO și RU', () => {
    setLang('ro');
    mount();
    const srcRo = illustrationSpan().style.backgroundImage;
    expect(illustrationSpan().getAttribute('data-art-state')).toBe('image');
    act(() => {
      while (mounted.length) mounted.pop()?.unmount();
      document.body.innerHTML = '';
    });

    act(() => setLang('ru'));
    mount();
    const srcRu = illustrationSpan().style.backgroundImage;
    expect(illustrationSpan().getAttribute('data-art-state')).toBe('image');

    expect(srcRo).toContain('/tests/citire-448.webp');
    expect(srcRu).toBe(srcRo);
  });

  it('ilustrația rămâne decorativă (aria-hidden) și nu conține text în atributele ei', () => {
    setLang('ro');
    mount();
    const el = illustrationSpan();
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).toBe('');
  });
});
