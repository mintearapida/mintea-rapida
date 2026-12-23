// @vitest-environment jsdom
// P17 — integrarea comportamentului de dialog în componentele reale:
// RulesModal, ParentGate, CopyDialog, pauza din SinglePlayerGame, dialogurile
// din BoardGames și DuelGame. Escape, focalizare, anulare fără acces, RO/RU.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useState } from 'react';
import { RulesModal } from '../components/RulesModal';
import { ParentGate, isGateUnlocked } from '../components/ParentGate';
import { CopyDialog } from '../components/ChallengeView';
import { SinglePlayerGame } from '../components/SinglePlayerGame';
import { BoardGames, dlgEscapeNeutral } from '../components/BoardGames';
import { DuelGame } from '../components/DuelGame';
import { ModalDialog } from '../components/ModalDialog';
import { GAME_MAP } from '../lib/constants';
import { setLang } from '../lib/i18n';
import { RU } from '../lib/translations';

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

function pressEscape(): void {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  });
}

function clickButton(text: string | RegExp): void {
  const btn = [...document.querySelectorAll('button')].find((b) =>
    typeof text === 'string' ? b.textContent?.trim() === text : text.test(b.textContent || ''),
  ) as HTMLButtonElement | undefined;
  expect(btn, `buton „${text}”`).toBeTruthy();
  act(() => btn!.click());
}

afterEach(() => {
  unmount();
  setLang('ro');
  localStorage.clear();
});

// ── RulesModal ───────────────────────────────────────────────────────────────

function RulesScenario() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" id="btn-reguli" onClick={() => setOpen(true)}>
        Reguli
      </button>
      {open && (
        <RulesModal
          gameId="calc"
          trigger={() => document.getElementById('btn-reguli')}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

describe('P17 — RulesModal', () => {
  it('dialog cu nume accesibil, focus pe „Am înțeles”, Escape închide și revine la declanșator', () => {
    mount(<RulesScenario />);
    const trigger = document.getElementById('btn-reguli') as HTMLButtonElement;
    act(() => trigger.click());
    const dlg = document.querySelector('[role="dialog"]');
    expect(dlg?.getAttribute('aria-label')).toBe('Cum se joacă');
    expect(document.activeElement?.textContent).toBe('Am înțeles');
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement?.id).toBe('btn-reguli');
  });

  it('declanșator demontat (prima pornire de joc): Escape închide, focus pe fallback', () => {
    function AutoRules() {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <button type="button" id="zona-jocului">
            Zona de joc
          </button>
          {open && <RulesModal gameId="calc" onClose={() => setOpen(false)} fallbackFocus={() => document.getElementById('zona-jocului')} />}
        </div>
      );
    }
    mount(<AutoRules />);
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement?.id).toBe('zona-jocului');
  });

  it('RO/RU: eticheta dialogului e tradusă complet', () => {
    setLang('ru');
    mount(<RulesScenario />);
    act(() => (document.getElementById('btn-reguli') as HTMLButtonElement).click());
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(RU['Cum se joacă']);
    expect(document.activeElement?.textContent).toBe(RU['Am înțeles']);
  });
});

// ── ParentGate ───────────────────────────────────────────────────────────────

describe('P17 — ParentGate (anularea nu acordă acces)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('buton „Anulează” + Escape închid poarta fără deblocare', () => {
    const onUnlock = vi.fn();
    const onCancel = vi.fn();
    mount(<ParentGate onUnlock={onUnlock} onCancel={onCancel} />);
    expect(document.activeElement?.id).toBe('parent-gate-input');
    expect(document.body.textContent).toContain('Anulează');
    clickButton('Anulează');
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onUnlock).not.toHaveBeenCalled();
    expect(localStorage.getItem('mr_parent_gate_at')).toBeNull();
    expect(isGateUnlocked()).toBe(false);
    unmount();
    // aceeași regulă pentru Escape
    const onCancel2 = vi.fn();
    const onUnlock2 = vi.fn();
    mount(<ParentGate onUnlock={onUnlock2} onCancel={onCancel2} />);
    pressEscape();
    expect(onCancel2).toHaveBeenCalledTimes(1);
    expect(onUnlock2).not.toHaveBeenCalled();
    expect(isGateUnlocked()).toBe(false);
  });

  it('răspunsul corect deblochează în continuare (flux neatins)', () => {
    const onUnlock = vi.fn();
    mount(<ParentGate onUnlock={onUnlock} onCancel={() => {}} />);
    const label = [...document.querySelectorAll('label')].find((l) => l.textContent?.includes('+'));
    const m = (label?.textContent || '').match(/(\d+)\s*\+\s*(\d+)/);
    const sum = Number(m![1]) + Number(m![2]);
    const input = document.getElementById('parent-gate-input') as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, String(sum));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => (document.querySelector('form') as HTMLFormElement).requestSubmit());
    expect(onUnlock).toHaveBeenCalledTimes(1);
    expect(isGateUnlocked()).toBe(true);
  });

  it('RO/RU: „Anulează” → „Отмена”, eticheta dialogului tradusă', () => {
    setLang('ru');
    mount(<ParentGate onUnlock={() => {}} onCancel={() => {}} />);
    expect(document.body.textContent).toContain('Отмена');
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(RU['Verificare pentru părinți']);
  });
});

// ── CopyDialog ───────────────────────────────────────────────────────────────

describe('P17 — CopyDialog', () => {
  it('dialog cu nume accesibil, focus pe text, Escape și „Gata” închid', () => {
    const onClose = vi.fn();
    mount(<CopyDialog text="Salut, lume!" onClose={onClose} />);
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Copiază textul de mai jos');
    expect((document.activeElement as HTMLElement)?.tagName).toBe('TEXTAREA');
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(1);
    clickButton('Gata');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

// ── straturi suprapuse: două dialoguri reale ────────────────────────────────

describe('P17 — două dialoguri suprapuse', () => {
  it('Escape închide doar dialogul superior; al doilea Escape îl închide pe celălalt', () => {
    function Stacked() {
      const [a, setA] = useState(true);
      const [b, setB] = useState(true);
      return (
        <div>
          {a && (
            <ModalDialog label="Dialog A" onEscape={() => setA(false)}>
              <button type="button">Buton A</button>
            </ModalDialog>
          )}
          {b && (
            <ModalDialog label="Dialog B" onEscape={() => setB(false)}>
              <button type="button">Buton B</button>
            </ModalDialog>
          )}
        </div>
      );
    }
    mount(<Stacked />);
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(2);
    pressEscape();
    expect(document.querySelector('[role="dialog"][aria-label="Dialog B"]')).toBeNull();
    expect(document.querySelector('[role="dialog"][aria-label="Dialog A"]')).not.toBeNull();
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

// ── SinglePlayerGame: reguli + pauză (straturi reale în joc) ───────────────

describe('P17 — SinglePlayerGame (pauză + reguli)', () => {
  beforeEach(() => {
    localStorage.clear(); // regulile nu au fost văzute → RulesModal apare prima dată
  });

  it('Escape închide întâi regulile (nu deschide pauza), apoi pauza se deschide și se închide corect', () => {
    mount(
      <SinglePlayerGame
        game={GAME_MAP['calc']}
        level={0}
        onBack={() => {}}
        onEnd={() => {}}
      />,
    );
    // regulile apar la prima pornire
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Cum se joacă');
    // Escape #1: închide DOAR stratul superior (regulile)
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.textContent).not.toContain('Pauză');
    // Escape #2: deschide pauza (scurtătura documentată a jocului, păstrată)
    pressEscape();
    const dlg = document.querySelector('[role="dialog"]');
    expect(dlg?.getAttribute('aria-label')).toBe('Pauză');
    // focusul intră în pauză, pe butonul „Continuă”
    expect(document.activeElement?.textContent).toContain('Continuă');
    // Escape #3: închide pauza, focusul revine în zona de joc
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

// ── BoardGames: confirmare „Ieși din joc?” ───────────────────────────────────

describe('P17 — BoardGames (dialog de confirmare)', () => {
  it('„Ieși din joc?” e dialog modal; Escape = „Continuă jocul” (logica neatinsă)', () => {
    mount(<BoardGames kind="chess" onExitToOnline={() => {}} onRequireLogin={() => {}} onWin={() => {}} />);
    // meniu → contra calculatorului → alb → joc → înapoi → „Ieși din joc?”
    clickButton(/Contra calculatorului/);
    clickButton(/Albe/);
    const back = document.querySelector('button[aria-label="Înapoi"]') as HTMLButtonElement;
    expect(back).toBeTruthy();
    // în browserele reale, click-ul focalizează butonul (jsdom nu o face)
    act(() => back.focus());
    act(() => back.click());
    const dlg = document.querySelector('[role="dialog"]');
    expect(dlg?.getAttribute('aria-label')).toBe('Ieși din joc?');
    expect(document.activeElement?.textContent).toBe('Continuă jocul');
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    // focusul revine la butonul Înapoi (declanșatorul)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Înapoi');
  });

  it('promo și oferta de remiză NU se închid prin Escape (ar modifica logica jocului)', () => {
    expect(dlgEscapeNeutral('promo')).toBe(false);
    expect(dlgEscapeNeutral('offer')).toBe(false);
    expect(dlgEscapeNeutral('leavebot')).toBe(true);
    expect(dlgEscapeNeutral('leave')).toBe(true);
    expect(dlgEscapeNeutral('wait')).toBe(true);
    expect(dlgEscapeNeutral('declined')).toBe(true);
  });
});

// ── DuelGame: confirmare la ieșirea din duel ────────────────────────────────

describe('P17 — DuelGame (dialog de confirmare)', () => {
  it('„Ce vrei să faci?” e dialog modal; Escape = „Continuă duelul”', () => {
    mount(<DuelGame myName="Ana" onExitToOnline={() => {}} onRequireLogin={() => {}} />);
    clickButton(/Pornește duelul de antrenament/);
    const back = document.querySelector('button[aria-label="Înapoi"]') as HTMLButtonElement;
    expect(back).toBeTruthy();
    act(() => back.focus());
    act(() => back.click());
    const dlg = document.querySelector('[role="dialog"]');
    expect(dlg?.getAttribute('aria-label')).toBe('Ce vrei să faci?');
    expect(document.activeElement?.textContent).toContain('Continuă duelul');
    pressEscape();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Înapoi');
  });
});
