// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { WaCta } from '../WaCta';
import { WA_ACCESS_URL, WA_REPORT_URL } from '../../lib/constants';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mount(node: React.ReactNode): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(node);
  });
  return root;
}

describe('WaCta — CTA mare de WhatsApp', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('link extern sigur, implicit către WA_ACCESS_URL', () => {
    const root = mount(<WaCta className="gap-2">Scrie-mi</WaCta>);
    const a = document.querySelector('a') as HTMLAnchorElement;
    expect(a.getAttribute('href')).toBe(WA_ACCESS_URL);
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    expect(a.className).toContain('toy-wa');
    expect(a.className).toContain('gap-2');
    expect(a.textContent).toContain('Scrie-mi');
    act(() => root.unmount());
  });

  it('acceptă alt URL (pagina de raportare folosește WA_REPORT_URL)', () => {
    const root = mount(<WaCta href={WA_REPORT_URL}>Contact</WaCta>);
    const a = document.querySelector('a') as HTMLAnchorElement;
    expect(a.getAttribute('href')).toBe(WA_REPORT_URL);
    act(() => root.unmount());
  });
});
