// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { BrandName } from '../BrandName';
import { setLang } from '../../lib/i18n';

// act() în React 19 cere mediul de test marcat explicit
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mount(): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<BrandName />);
  });
  return root;
}

describe('BrandName — lockup de brand două culori, localizat', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
    setLang('ro');
  });

  it('RO: „Mintea" + accent pe „Rapidă"', () => {
    setLang('ro');
    const root = mount();
    const em = document.querySelector('em');
    expect(document.body.textContent).toContain('Mintea');
    expect(em?.textContent).toBe('Rapidă');
    act(() => root.unmount());
  });

  it('RU: „Быстрый" + accent pe „Ум"', () => {
    setLang('ru');
    const root = mount();
    const em = document.querySelector('em');
    expect(document.body.textContent).toContain('Быстрый');
    expect(em?.textContent).toBe('Ум');
    act(() => root.unmount());
  });

  it('se actualizează la schimbarea limbii', () => {
    setLang('ro');
    const root = mount();
    expect(document.querySelector('em')?.textContent).toBe('Rapidă');
    act(() => {
      setLang('ru');
    });
    expect(document.querySelector('em')?.textContent).toBe('Ум');
    act(() => root.unmount());
  });
});
