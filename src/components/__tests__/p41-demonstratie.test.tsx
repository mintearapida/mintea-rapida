// @vitest-environment jsdom
// P41 — demonstrație în afara rundei: se deschide la cerere, se sare („Am înțeles”),
// e text (fără cronometru, fără scor) și există RO + RU pentru jocurile gratuite.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { RulesModal } from '../RulesModal';
import { GAME_EXAMPLES, rulesFor } from '../../lib/gameRules';
import { RU } from '../../lib/translations';
import { FREE_IDS } from '../../lib/constants';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

function mount(onClose = vi.fn(), gameId = 'calc') {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(<RulesModal gameId={gameId} onClose={onClose} />);
  });
  return { container, onClose };
}

const btn = (c: HTMLElement | Document, name: string) =>
  Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.trim() === name) as HTMLButtonElement | undefined;

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
});

describe('P41 — demonstrația se deschide și se sare', () => {
  it('exemplul e ascuns implicit și apare la cerere, cu eticheta „nu intră în scor”', () => {
    const { container } = mount();
    expect(container.textContent).not.toContain('Exemplu: 7 + 5');
    act(() => btn(document, 'Vezi un exemplu')!.click());
    const text = document.body.textContent || '';
    expect(text).toContain('Exemplu: 7 + 5');
    expect(text).toContain('nu intră în scor');
    expect(btn(document, 'Ascunde exemplul')).toBeTruthy();
  });

  it('„Am înțeles” sare peste demonstrație și închide cardul (fără scor)', () => {
    const { container, onClose } = mount();
    act(() => btn(document, 'Am înțeles')!.click());
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('P41 — conținut RO/RU pentru jocurile gratuite', () => {
  it.each([...FREE_IDS])('%s are exemplu, regulă și traducere RU', (id) => {
    const ex = GAME_EXAMPLES[id];
    expect(ex).toBeTruthy();
    expect(RU[ex]).toBeTruthy();
    const rule = rulesFor(id)!;
    expect(RU[rule]).toBeTruthy();
  });
});
