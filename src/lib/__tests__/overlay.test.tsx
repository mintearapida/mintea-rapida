// @vitest-environment jsdom
// P17 — stiva comună de straturi și gestionarea focalizării (unitare).
// Verifică: „Escape” închide NUMAI stratul superior care permite închiderea,
// consumarea evenimentului, focus trap, revenirea focalizării la declanșator,
// fallback la demontarea declanșatorului, fără listeneri/înregistrări reziduale.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useRef, useState } from 'react';
import {
  __overlayDebug,
  focusFirstIn,
  useEscapeLayer,
  useMenuFocusReturn,
  useModalFocus,
} from '../overlay';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let container: HTMLElement;

function mount(node: React.ReactNode): void {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
}

function unmount(): void {
  if (root) {
    act(() => root!.unmount());
    root = null;
  }
  document.body.innerHTML = '';
}

function pressEscape(): void {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  });
}

function pressTab(shift = false): void {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true, shiftKey: shift }));
  });
}

afterEach(unmount);

// ── straturi pentru stiva Escape ─────────────────────────────────────────────

function EscapeLayers({
  menuOpen,
  dialogOpen,
  dialogClosable,
  onMenuEscape,
  onDialogEscape,
}: {
  menuOpen: boolean;
  dialogOpen: boolean;
  dialogClosable: boolean;
  onMenuEscape: () => void;
  onDialogEscape: () => void;
}) {
  useEscapeLayer(menuOpen, onMenuEscape, 'menu');
  useEscapeLayer(dialogOpen, dialogClosable ? onDialogEscape : null, 'dialog');
  return <div data-testid="straturi" />;
}

describe('P17 — stiva de straturi (Escape)', () => {
  it('Escape închide NUMAI stratul superior (meniu + dialog suprapuse)', () => {
    const onMenuEscape = vi.fn();
    const onDialogEscape = vi.fn();
    mount(
      <EscapeLayers menuOpen dialogOpen dialogClosable onMenuEscape={onMenuEscape} onDialogEscape={onDialogEscape} />,
    );
    expect(__overlayDebug().layers.map((l) => l.kind)).toEqual(['menu', 'dialog']);
    pressEscape();
    expect(onDialogEscape).toHaveBeenCalledTimes(1);
    expect(onMenuEscape).not.toHaveBeenCalled();
  });

  it('stratul superior care NU permite închiderea consumă Escape; stratul de dedesubt nu se închide', () => {
    const onMenuEscape = vi.fn();
    const onDialogEscape = vi.fn();
    mount(
      <EscapeLayers menuOpen dialogOpen dialogClosable={false} onMenuEscape={onMenuEscape} onDialogEscape={onDialogEscape} />,
    );
    pressEscape();
    expect(onDialogEscape).not.toHaveBeenCalled();
    expect(onMenuEscape).not.toHaveBeenCalled();
  });

  it('fără straturi deschise, listenerul global NU rămâne activ după demontare', () => {
    const onEscape = vi.fn();
    mount(<EscapeLayers menuOpen={false} dialogOpen={false} dialogClosable onMenuEscape={onEscape} onDialogEscape={onEscape} />);
    expect(__overlayDebug()).toEqual({ layers: [], escapeListenerAttached: false });
    unmount();
    expect(__overlayDebug()).toEqual({ layers: [], escapeListenerAttached: false });
    // Escape fără straturi nu produce efecte și nu aruncă
    pressEscape();
    expect(onEscape).not.toHaveBeenCalled();
  });

  it('la demontare, înregistrările din stivă sunt curățate', () => {
    mount(
      <EscapeLayers menuOpen dialogOpen dialogClosable onMenuEscape={() => {}} onDialogEscape={() => {}} />,
    );
    expect(__overlayDebug().layers).toHaveLength(2);
    unmount();
    expect(__overlayDebug()).toEqual({ layers: [], escapeListenerAttached: false });
  });
});

// ── focalizare la dialoguri ──────────────────────────────────────────────────

function DialogHarness({
  open,
  initialFocus,
  fallbackFocus,
  trigger,
}: {
  open: boolean;
  initialFocus?: () => HTMLElement | null;
  fallbackFocus?: () => HTMLElement | null;
  trigger?: () => HTMLElement | null;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  // aceeași combinație de hook-uri ca în ModalDialog-ul real
  useEscapeLayer(open, () => {}, 'dialog', () => dialogRef.current, () => focusFirstIn(dialogRef.current));
  useModalFocus(open, dialogRef, { initialFocus, fallbackFocus, trigger });
  if (!open) return null;
  return (
    <div ref={dialogRef} role="dialog" aria-label="Dialog de test" tabIndex={-1}>
      <button type="button">Unu</button>
      <button type="button">Doi</button>
    </div>
  );
}

function FocusScenario({
  dialogOpen,
  initialFocus,
  fallbackFocus,
  triggerGone,
}: {
  dialogOpen: boolean;
  initialFocus?: () => HTMLElement | null;
  fallbackFocus?: () => HTMLElement | null;
  triggerGone?: boolean;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fallbackRef = useRef<HTMLButtonElement>(null);
  return (
    <div>
      {!triggerGone && (
        <button ref={triggerRef} type="button" id="declansator">
          Deschide
        </button>
      )}
      <button ref={fallbackRef} type="button" id="fallback">
        Fallback
      </button>
      <DialogHarness
        open={dialogOpen}
        initialFocus={initialFocus}
        fallbackFocus={fallbackFocus ?? (() => fallbackRef.current)}
        trigger={triggerGone ? undefined : () => triggerRef.current}
      />
    </div>
  );
}

describe('P17 — focalizarea în dialogurile modale', () => {
  it('la deschidere focalizarea intră în dialog; Tab ciclat în interior (focus trap)', () => {
    mount(<FocusScenario dialogOpen={false} />);
    const trigger = document.getElementById('declansator') as HTMLButtonElement;
    act(() => trigger.focus());
    expect(document.activeElement?.id).toBe('declansator');
    // deschide dialogul (cu focus pe declanșator, ca în viața reală)
    act(() => {
      root!.render(<FocusScenario dialogOpen />);
    });
    expect(document.activeElement?.textContent).toBe('Unu');
    // Tab de pe ultimul → revine pe primul
    const doi = [...document.querySelectorAll('[role="dialog"] button')].find((b) => b.textContent === 'Doi') as HTMLButtonElement;
    act(() => doi.focus());
    pressTab();
    expect(document.activeElement?.textContent).toBe('Unu');
    // Shift+Tab de pe primul → ultimul
    pressTab(true);
    expect(document.activeElement?.textContent).toBe('Doi');
  });

  it('la închidere focalizarea revine la declanșator', () => {
    mount(<FocusScenario dialogOpen={false} />);
    const trigger = document.getElementById('declansator') as HTMLButtonElement;
    act(() => trigger.focus());
    act(() => {
      root!.render(<FocusScenario dialogOpen />);
    });
    expect(document.activeElement?.textContent).toBe('Unu');
    act(() => {
      root!.render(<FocusScenario dialogOpen={false} />);
    });
    expect(document.activeElement?.id).toBe('declansator');
  });

  it('declanșator demontat → focalizarea merge pe fallback-ul explicit', () => {
    mount(<FocusScenario dialogOpen={false} triggerGone={false} />);
    const trigger = document.getElementById('declansator') as HTMLButtonElement;
    act(() => trigger.focus());
    act(() => {
      root!.render(<FocusScenario dialogOpen triggerGone={false} />);
    });
    expect(document.activeElement?.textContent).toBe('Unu');
    // declanșatorul dispare din DOM, apoi dialogul se închide
    act(() => {
      root!.render(<FocusScenario dialogOpen={false} triggerGone />);
    });
    expect(document.activeElement?.id).toBe('fallback');
  });

  it('un dialog rămas deschis: focalizarea nu ajunge în spatele lui, ci în interiorul lui', () => {
    const triggerRef = { current: null as HTMLButtonElement | null };
    function TwoDialogs({ aOpen, bOpen }: { aOpen: boolean; bOpen: boolean }) {
      const aRef = useRef<HTMLDivElement>(null);
      const bRef = useRef<HTMLDivElement>(null);
      // aceeași combinație de hook-uri ca în ModalDialog-ul real
      useEscapeLayer(aOpen, () => {}, 'dialog', () => aRef.current, () => focusFirstIn(aRef.current));
      useModalFocus(aOpen, aRef, {});
      useEscapeLayer(bOpen, () => {}, 'dialog', () => bRef.current, () => focusFirstIn(bRef.current));
      useModalFocus(bOpen, bRef, {});
      return (
        <div>
          <button ref={triggerRef} type="button" id="trigger-comun">
            Trigger
          </button>
          {aOpen && (
            <div ref={aRef} role="dialog" aria-label="Dialog A" tabIndex={-1}>
              <button type="button">Buton A</button>
            </div>
          )}
          {bOpen && (
            <div ref={bRef} role="dialog" aria-label="Dialog B" tabIndex={-1}>
              <button type="button">Buton B</button>
            </div>
          )}
        </div>
      );
    }
    mount(<TwoDialogs aOpen bOpen={false} />);
    act(() => triggerRef.current!.focus());
    // B se deschide peste A
    act(() => {
      root!.render(<TwoDialogs aOpen bOpen />);
    });
    expect(document.activeElement?.textContent).toBe('Buton B');
    // B se închide; A rămâne deschis → focalizarea intră în A, NU pe trigger (care e în spatele lui A)
    act(() => {
      root!.render(<TwoDialogs aOpen bOpen={false} />);
    });
    expect(document.activeElement?.textContent).toBe('Buton A');
  });
});

// ── meniuri neblocante: focalizarea NU se mută la deschidere ────────────────

function MenuHarness({ open }: { open: boolean }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useMenuFocusReturn(open, () => menuRef.current, () => triggerRef.current);
  return (
    <div>
      <button ref={triggerRef} type="button" id="trigger-meniu">
        Meniu
      </button>
      {open && (
        <div ref={menuRef} id="continut-meniu">
          <button type="button">Opțiune</button>
        </div>
      )}
    </div>
  );
}

describe('P17 — meniuri neblocante (focalizare)', () => {
  it('la închidere, dacă focalizarea era în meniu, revine pe declanșator', () => {
    mount(<MenuHarness open={false} />);
    const trigger = document.getElementById('trigger-meniu') as HTMLButtonElement;
    act(() => trigger.focus());
    act(() => {
      root!.render(<MenuHarness open />);
    });
    // meniul NU mută focalizarea la deschidere (neblocant)
    expect(document.activeElement?.id).toBe('trigger-meniu');
    const opt = document.querySelector('#continut-meniu button') as HTMLButtonElement;
    act(() => opt.focus());
    act(() => {
      root!.render(<MenuHarness open={false} />);
    });
    expect(document.activeElement?.id).toBe('trigger-meniu');
  });

  it('dacă focalizarea NU era în meniu, închiderea nu o fură', () => {
    mount(<MenuHarness open={false} />);
    const trigger = document.getElementById('trigger-meniu') as HTMLButtonElement;
    act(() => trigger.focus());
    act(() => {
      root!.render(<MenuHarness open />);
    });
    const outside = document.createElement('button');
    outside.id = 'in-afara';
    document.body.appendChild(outside);
    act(() => outside.focus());
    act(() => {
      root!.render(<MenuHarness open={false} />);
    });
    expect(document.activeElement?.id).toBe('in-afara');
  });
});
