// @vitest-environment jsdom
// P39 — Experiența de „grup” (în aplicație: legătura părinte–copil, cu cod).
// GroupView din aplicație grupează doar jocurile; crearea/înscrierea/ieșirea reală
// sunt în ParentReportView (generare cod, „Asociază”, „Elimină legătura”) și
// ParentCodeView (cod expirat). Testăm: remediul pentru cod expirat, instrucțiunea
// lângă acțiune și confirmarea înainte de ieșire.
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

const linkChildMock = vi.fn();
const unlinkChildMock = vi.fn(async (_id: string) => {});
vi.mock('../../lib/family', () => ({
  linkChild: (code: string) => linkChildMock(code),
  unlinkChild: (id: string) => unlinkChildMock(id),
  listChildren: async () => [{ id: 'c1', name: 'Ana', e: '🦊' }],
  childReport: async () => null,
}));
vi.mock('../../lib/viewCode', async (orig) => ({
  ...(await orig<typeof import('../../lib/viewCode')>()),
  loadViewCodeState: async () => ({ active: false, expiresAt: null }),
}));
vi.mock('../../lib/supabase', () => ({
  sb: null,
  net: (p: Promise<unknown>) => p,
  subscribeWake: () => () => {},
}));

import { ParentReportView } from '../ParentReportView';
import { ParentCodeView } from '../ParentCodeView';
import type { AppApi } from '../../useApp';
import { storage } from '../../lib/storage';
import { emptyProgress } from '../../lib/progress';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
const flush = () => new Promise((r) => setTimeout(r, 30));

function apiFor(): AppApi {
  return {
    setView: vi.fn(),
    me: { id: 'p1', name: 'Părinte', e: '🦊' },
    best: {},
    progress: emptyProgress(),
    prefs: { countdown: false, largeText: false, highContrast: false, reducedMotion: false },
    setProgress: vi.fn(),
    setBest: vi.fn(),
    openLogin: vi.fn(),
  } as unknown as AppApi;
}

async function mountParent(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root!.render(<ParentReportView api={apiFor()} />);
    await flush();
  });
  return container;
}

function button(c: HTMLElement, name: string): HTMLButtonElement | undefined {
  return Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.trim() === name) as
    | HTMLButtonElement
    | undefined;
}

beforeEach(() => {
  linkChildMock.mockReset();
  unlinkChildMock.mockClear();
  storage.set('mr_parent_gate_at', Date.now());
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('P39 — instrucțiunea lângă acțiune', () => {
  it('explică pașii de asociere chiar lângă câmpul de cod', async () => {
    const c = await mountParent();
    const text = c.textContent || '';
    expect(text).toContain('Copilul generează codul în contul lui');
    expect(text).toContain('Codul e valabil 30 de zile');
    expect(text).toContain('12 caractere');
  });
});

describe('P39 — cod expirat are remediu clar', () => {
  it('mesajul de asociere spune ce să facă părintele', async () => {
    linkChildMock.mockResolvedValueOnce(null);
    const c = await mountParent();
    const input = c.querySelector('input[placeholder="XXXX-XXXX-XXXX"]') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'ABCD-EFGH-JKMN');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      button(c, 'Asociază')!.click();
      await flush();
    });
    const text = c.textContent || '';
    expect(text).toContain('Cod invalid sau expirat.');
    expect(text).toContain('Cere copilului un cod nou');
  });

  it('pagina de cod de vizualizare indică remediul pentru cod expirat', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root!.render(<ParentCodeView api={{ setView: vi.fn() } as unknown as AppApi} />);
    });
    const input = container.querySelector('input') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, 'ABCD-EFGH-JKMN');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      (container.querySelector('form') as HTMLFormElement).requestSubmit();
      await flush();
    });
    const text = container.textContent || '';
    expect(text).toContain('Cod invalid, expirat sau revocat');
    expect(text).toContain('Dacă a expirat, cere copilului un cod nou');
  });
});

describe('P39 — ieșirea din legătură cere confirmare', () => {
  it('prima apăsare NU elimină legătura; „Anulează” o păstrează', async () => {
    const c = await mountParent();
    const remove = c.querySelector('button[aria-label="Elimină legătura"]') as HTMLButtonElement;
    expect(remove).toBeTruthy();
    await act(async () => {
      remove.click();
      await flush();
    });
    expect(unlinkChildMock).not.toHaveBeenCalled();
    expect(c.textContent).toContain('Elimini legătura?');
    await act(async () => {
      button(c, 'Anulează')!.click();
      await flush();
    });
    expect(unlinkChildMock).not.toHaveBeenCalled();
    expect(c.textContent).not.toContain('Elimini legătura?');
  });

  it('după confirmare legătura se elimină', async () => {
    const c = await mountParent();
    await act(async () => {
      (c.querySelector('button[aria-label="Elimină legătura"]') as HTMLButtonElement).click();
      await flush();
    });
    await act(async () => {
      button(c, 'Da, elimină legătura')!.click();
      await flush();
    });
    expect(unlinkChildMock).toHaveBeenCalledWith('c1');
  });
});
