// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useDayKey } from '../useDayKey';

// act() în React 19 cere mediul de test marcat explicit
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const seen: string[] = [];
function Probe() {
  const day = useDayKey();
  useEffect(() => {
    seen.push(day);
  }, [day]);
  return null;
}

function mount(): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<Probe />);
  });
  return root;
}

describe('useDayKey (pasul 5: separarea logicii de interfață)', () => {
  afterEach(() => {
    vi.useRealTimers();
    seen.length = 0;
    document.body.innerHTML = '';
  });

  it('trece la noua zi când se trece de miezul nopții', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 23, 59, 59));
    const root = mount();
    expect(seen[seen.length - 1]).toBe('2026-12-19');
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 20, 0, 0, 15));
      vi.advanceTimersByTime(15_000);
    });
    expect(seen[seen.length - 1]).toBe('2026-12-20');
    act(() => {
      root.unmount();
    });
  });

  it('se actualizează la revenirea în filă și nu rămân intervale după demontare', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 8, 0, 0));
    const root = mount();
    expect(seen[seen.length - 1]).toBe('2026-12-19');
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 20, 9, 0, 0));
      window.dispatchEvent(new Event('focus'));
    });
    expect(seen[seen.length - 1]).toBe('2026-12-20');
    act(() => {
      root.unmount();
    });
    // intervalul de 15 s și listenerul de focus s-au curățat la demontare
    expect(vi.getTimerCount()).toBe(0);
  });
});
