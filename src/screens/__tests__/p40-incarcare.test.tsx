// @vitest-environment jsdom
// P40 — încărcare și recuperare: stări separate, reîncercare, fără spinner fără ieșire.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { LoadingView } from '../LoadingView';
import { setLang } from '../../lib/i18n';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

async function render(onRetry?: () => void) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(<LoadingView onRetry={onRetry} />);
  });
  return { el, root };
}

function retryBtn(el: HTMLElement) {
  return [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Încearcă din nou'));
}

describe('P40 — LoadingView', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
    setLang('ro');
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  });

  it('la pornire normală: fără buton și fără mesaj de eroare', async () => {
    const { el, root } = await render();
    expect(retryBtn(el)).toBeUndefined();
    expect(el.textContent).not.toContain('conexiune');
    await act(async () => root.unmount());
  });

  it('după 4 s: mesaj calm și ieșire prin reîncercare', async () => {
    vi.useFakeTimers();
    const onRetry = vi.fn();
    const { el, root } = await render(onRetry);
    await act(async () => {
      vi.advanceTimersByTime(3999);
    });
    expect(retryBtn(el)).toBeUndefined();
    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(el.textContent).toContain('durează mai mult decât de obicei');
    act(() => retryBtn(el)!.click());
    expect(onRetry).toHaveBeenCalledTimes(1);
    await act(async () => root.unmount());
  });

  it('offline: mesajul spune că progresul rămâne local, iar reconectarea ascunde mesajul', async () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    const { el, root } = await render(() => {});
    expect(el.textContent).toContain('Progresul rămâne salvat pe telefon');
    expect(retryBtn(el)).toBeDefined();
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    expect(el.textContent).not.toContain('Progresul rămâne salvat pe telefon');
    await act(async () => root.unmount());
  });

  it('RU: mesajele au traducere', async () => {
    setLang('ru');
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    const { el, root } = await render(() => {});
    expect(el.textContent).toContain('Прогресс сохранён на телефоне');
    expect(el.textContent).toContain('Попробуй ещё раз');
    await act(async () => root.unmount());
  });
});
