// @vitest-environment jsdom
// P17 — ModalDialog: roluri ARIA, focalizare (intrare, trap, revenire), Escape
// doar când permite, fără închidere la clic în exterior, aspect personalizabil.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useRef, useState } from 'react';
import { ModalDialog } from '../ModalDialog';
import { __overlayDebug } from '../../lib/overlay';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

function mount(node: React.ReactNode): void {
  const container = document.createElement('div');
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

afterEach(unmount);

function pressKey(key: string, shift = false): void {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, shiftKey: shift }));
  });
}

/** Scenariu complet: declanșator în afara dialogului + dialog cu butoane. */
function Scenario({ onEscapeSpy }: { onEscapeSpy: () => void }) {
  const [open, setOpen] = useState(true);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstRef = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <button ref={triggerRef} type="button" id="declansator">
        Deschide
      </button>
      {open && (
        <ModalDialog
          label="Dialog de test"
          onEscape={() => {
            onEscapeSpy();
            setOpen(false);
          }}
          initialFocus={() => firstRef.current}
          trigger={() => triggerRef.current}
        >
          <button ref={firstRef} type="button">
            Unu
          </button>
          <button type="button">Doi</button>
          <button type="button">Trei</button>
        </ModalDialog>
      )}
    </div>
  );
}

describe('P17 — ModalDialog', () => {
  it('are role=dialog, aria-modal și numele accesibil', () => {
    mount(<Scenario onEscapeSpy={() => {}} />);
    const dlg = document.querySelector('[role="dialog"]')!;
    expect(dlg.getAttribute('aria-modal')).toBe('true');
    expect(dlg.getAttribute('aria-label')).toBe('Dialog de test');
  });

  it('focalizarea intră în dialog la deschidere, pe ținta cerută', () => {
    mount(<Scenario onEscapeSpy={() => {}} />);
    expect(document.activeElement?.textContent).toBe('Unu');
  });

  it('fără țintă explicită, focalizarea intră pe primul element focusabil (sau pe container)', () => {
    mount(
      <ModalDialog label="Simplu" onEscape={() => {}}>
        <button type="button">Primul</button>
      </ModalDialog>,
    );
    expect(document.activeElement?.textContent).toBe('Primul');
    unmount();
    mount(
      <ModalDialog label="Fără butoane" onEscape={() => {}}>
        <p>doar text</p>
      </ModalDialog>,
    );
    expect(document.activeElement?.getAttribute('role')).toBe('dialog');
  });

  it('Tab-ul ciclat în interiorul dialogului (focus trap)', () => {
    mount(<Scenario onEscapeSpy={() => {}} />);
    const buttons = [...document.querySelectorAll('[role="dialog"] button')] as HTMLButtonElement[];
    act(() => buttons[2].focus()); // Trei
    pressKey('Tab'); // de pe ultimul → primul
    expect(document.activeElement?.textContent).toBe('Unu');
    pressKey('Tab', true); // Shift+Tab de pe primul → ultimul
    expect(document.activeElement?.textContent).toBe('Trei');
  });

  it('Escape închide dialogul prin onEscape; focalizarea revine la declanșator', () => {
    const spy = vi.fn();
    mount(<ScenarioFresh onEscapeSpy={spy} />);
    // deschidere de pe declanșator (ca în utilizarea reală)
    const trigger = document.getElementById('declansator') as HTMLButtonElement;
    act(() => trigger.click());
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(document.activeElement?.textContent).toBe('Unu');
    pressKey('Escape');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement?.id).toBe('declansator');
  });

  it('onEscape=null: Escape NU închide dialogul (și nu aruncă)', () => {
    const spy = vi.fn();
    mount(
      <ModalDialog label="Fix" onEscape={null}>
        <button type="button">Ok</button>
      </ModalDialog>,
    );
    pressKey('Escape');
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it('clicul în exterior NU închide dialogul (decizie: doar buton dedicat sau Escape)', () => {
    const spy = vi.fn();
    mount(
      <ModalDialog label="Confirmare" onEscape={spy}>
        <button type="button">Da</button>
      </ModalDialog>,
    );
    const overlay = document.querySelector('[role="dialog"]')!;
    act(() => {
      // jsdom nu are PointerEvent; handler-ul real ascultă „pointerdown” simplu
      overlay.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    });
    expect(spy).not.toHaveBeenCalled();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('păstrează clasele de aspect primite (overlay + panou)', () => {
    mount(
      <ModalDialog
        label="Aspect"
        onEscape={() => {}}
        overlayClassName="overlay-custom z-[60]"
        panelClassName="panou-custom p-6"
      >
        <p>x</p>
      </ModalDialog>,
    );
    const dlg = document.querySelector('[role="dialog"]')!;
    expect(dlg.className).toContain('overlay-custom');
    expect(dlg.className).toContain('z-[60]');
    expect(dlg.querySelector('.panou-custom')).not.toBeNull();
  });

  it('după demontare nu rămân înregistrări în stivă și focalizarea revine', () => {
    mount(<Scenario onEscapeSpy={() => {}} />);
    expect(__overlayDebug().layers).toHaveLength(1);
    unmount();
    expect(__overlayDebug()).toEqual({ layers: [], escapeListenerAttached: false });
  });
});

/** Declanșatorul e focusat ÎNAINTE de montarea dialogului (ca în utilizarea reală). */
function ScenarioFresh({ onEscapeSpy }: { onEscapeSpy: () => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstRef = useRef<HTMLButtonElement>(null);
  return (
    <div>
      <button
        ref={triggerRef}
        type="button"
        id="declansator"
        onClick={() => {
          triggerRef.current?.focus();
          setOpen(true);
        }}
      >
        Deschide
      </button>
      {open && (
        <ModalDialog
          label="Dialog de test"
          onEscape={() => {
            onEscapeSpy();
            setOpen(false);
          }}
          initialFocus={() => firstRef.current}
          trigger={() => triggerRef.current}
        >
          <button ref={firstRef} type="button">
            Unu
          </button>
        </ModalDialog>
      )}
    </div>
  );
}
