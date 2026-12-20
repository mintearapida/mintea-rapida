// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { LoadingView } from '../LoadingView';
import { setLang } from '../../lib/i18n';
import type { AppApi } from '../../useApp';

async function renderLoading(): Promise<{ el: HTMLElement; root: Root }> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => {
    root.render(<LoadingView api={{} as AppApi} />);
  });
  return { el, root };
}

describe('LoadingView — lockupul de brand în două culori', () => {
  it('RO: „Mintea" în culoarea textului, „Rapidă" cu accent', async () => {
    setLang('ro');
    const { el, root } = await renderLoading();
    expect(el.textContent).toBe('Mintea Rapidă');
    expect(el.querySelector('.loading-brand em')?.textContent).toBe('Rapidă');
    await act(async () => root.unmount());
    el.remove();
  });

  it('RU: brandul localizat, aceeași regulă de accent', async () => {
    setLang('ru');
    const { el, root } = await renderLoading();
    expect(el.textContent).toBe('Быстрый Ум');
    expect(el.querySelector('.loading-brand em')?.textContent).toBe('Ум');
    await act(async () => root.unmount());
    el.remove();
    setLang('ro');
  });
});
