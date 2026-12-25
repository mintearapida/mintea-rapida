// @vitest-environment jsdom
// P22 — componenta Art: rezervă explicită pentru asset lipsă, fără erori în RO/RU.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Art } from '../Art';
import { setLang } from '../../lib/i18n';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// Imagine simulată: încărcarea reușește, cu excepția căilor din FAILING.
const FAILING = new Set<string>();
const RealImage = globalThis.Image;
class FakeImage {
  onerror: (() => void) | null = null;
  onload: (() => void) | null = null;
  set src(v: string) {
    queueMicrotask(() => {
      if (FAILING.has(v)) this.onerror?.();
      else this.onload?.();
    });
  }
}

let root: Root | null = null;
let container: HTMLElement | null = null;

async function render(node: React.ReactElement): Promise<HTMLElement> {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(node);
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  return container;
}

beforeEach(() => {
  FAILING.clear();
  (globalThis as unknown as { Image: unknown }).Image = FakeImage;
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = null;
  container = null;
  (globalThis as unknown as { Image: unknown }).Image = RealImage;
  vi.restoreAllMocks();
});

describe('P22 — Art: rezervă pentru asset lipsă', () => {
  it('index fără fișier (20) → rezervă, fără cale și fără text vizibil', async () => {
    const el = await render(<Art index={20} size={56} />);
    const span = el.querySelector('[data-art-state]') as HTMLElement;
    expect(span.getAttribute('data-art-state')).toBe('fallback');
    expect(span.style.backgroundImage).toBe('');
    expect(span.getAttribute('aria-hidden')).toBe('true');
    expect(el.textContent).toBe('');
    expect(el.innerHTML).not.toContain('toy20');
    // contur navy (direcția P21) și dimensiunea păstrată
    expect(span.style.border).toContain('rgb(26, 47, 95)');
    expect(span.style.width).toBe('56px');
  });

  it('imagine validă → afișată ca fundal', async () => {
    const el = await render(<Art index={3} size={56} />);
    const span = el.querySelector('[data-art-state]') as HTMLElement;
    expect(span.getAttribute('data-art-state')).toBe('image');
    expect(span.style.backgroundImage).toContain('/toy3.webp');
  });

  it('eroare de încărcare (cale invalidă) → rezervă după încărcare', async () => {
    FAILING.add('/toy4.webp');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await render(<Art index={4} size={56} />);
    const span = el.querySelector('[data-art-state]') as HTMLElement;
    expect(span.getAttribute('data-art-state')).toBe('fallback');
    expect(el.innerHTML).not.toContain('toy4');
    expect(warn).toHaveBeenCalled();
  });

  it('galerie RO și RU: rezerva se randează fără erori și fără text', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const lang of ['ro', 'ru'] as const) {
      setLang(lang, false);
      const el = await render(
        <div>
          <Art index={20} size={56} />
          <Art index={3} size={56} />
        </div>,
      );
      expect(el.querySelectorAll('[data-art-state="fallback"]').length).toBe(1);
      expect(el.querySelectorAll('[data-art-state="image"]').length).toBe(1);
      expect(el.textContent).toBe('');
      act(() => root?.unmount());
      container?.remove();
      root = null;
      container = null;
    }
    setLang('ro', false);
    expect(err).not.toHaveBeenCalled();
  });
});
