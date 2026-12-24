/**
 * Poarta pentru adulți (P0-4) — o întrebare simplă de adult înainte de
 * Zona Părintelui. Nu e un sistem de securitate: copilul curios poate trece,
 * dar e o barieră clară pentru accesul întâmplător. Răspunsul se validează
 * local; deblocarea ține 5 minute (localStorage), apoi se cere din nou.
 * P17: dialog modal (strat + focalizare) cu buton „Anulează” și „Escape” —
 * anularea închide poarta FĂRĂ a debloca accesul (Zona rămâne încuiată).
 */
import React, { useRef, useState } from 'react';
import { StatusMessage } from './StatusMessage';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { storage } from '../lib/storage';
import { ModalDialog } from './ModalDialog';

const GATE_KEY = 'mr_parent_gate_at';
const GATE_TTL_MS = 5 * 60 * 1000;

export function isGateUnlocked(): boolean {
  const at = Number(storage.get(GATE_KEY) || 0);
  return Number.isFinite(at) && Date.now() - at < GATE_TTL_MS;
}

function makeQuestion(): { text: string; answer: number } {
  const a = 12 + Math.floor(Math.random() * 78); // 12..89
  const b = 12 + Math.floor(Math.random() * (99 - a)); // a+b <= 99
  return { text: `${a} + ${b}`, answer: a + b };
}

export const ParentGate: React.FC<{
  onUnlock: () => void;
  /** P17: închiderea porții fără deblocare (butonul „Anulează” și „Escape”). */
  onCancel: () => void;
  /** P17: fallback de focus după anulare (declanșatorul nu există — poarta se deschide la încărcarea paginii). */
  fallbackFocus?: () => HTMLElement | null;
}> = ({ onUnlock, onCancel, fallbackFocus }) => {
  const [q] = useState(makeQuestion);
  const [val, setVal] = useState('');
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(val.trim()) === q.answer) {
      storage.set(GATE_KEY, String(Date.now()));
      sfx.ok();
      onUnlock();
    } else {
      setWrong(true);
      setVal('');
      sfx.bad();
    }
  };

  return (
    <ModalDialog
      label={tr('Verificare pentru părinți')}
      onEscape={() => {
        sfx.tap();
        onCancel();
      }}
      initialFocus={() => inputRef.current}
      fallbackFocus={fallbackFocus}
      overlayClassName="fixed inset-0 z-[1200] flex items-center justify-center bg-black/45 p-4"
      panelClassName="w-full max-w-[340px] rounded-[22px] border-[3px] border-[var(--h-bfe2f5)] bg-[var(--h-bfe2f5)] p-5 text-center shadow-[0_6px_0_var(--h-8ec5e8)]"
    >
      <div aria-hidden="true" className="text-[34px] leading-none">👤</div>
      <h2 className="mt-2 mb-1 text-[18px] font-extrabold text-[var(--h-253358)]">
        {tr('Verificare pentru părinți')}
      </h2>
      <p className="mb-3 font-body text-sm text-[var(--h-253358)]">
        {tr('Răspunde pentru a deschide Zona Părintelui.')}
      </p>
      <form onSubmit={submit}>
        <label htmlFor="parent-gate-input" className="block text-[22px] font-extrabold text-[var(--h-253358)] mb-2">
          {q.text} = ?
        </label>
        <input
          id="parent-gate-input"
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={val}
          onChange={(e) => {
            setVal(e.target.value);
            setWrong(false);
          }}
          aria-label={tr('Răspunsul')}
          className="w-24 rounded-2xl border-2 border-[var(--control-border)] bg-[var(--control-bg)] px-3 py-2 text-center text-xl font-extrabold text-[var(--h-253358)] outline-none focus:border-[var(--ok-bd)]"
        />
        {wrong && (
          <StatusMessage
            tone="error"
            compact
            announce
            className="mt-2"
            message={tr('Răspuns greșit. Încearcă din nou.')}
          />
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className="toy-btn toy-sec flex-1"
            onClick={() => {
              sfx.tap();
              onCancel();
            }}
          >
            {tr('Anulează')}
          </button>
          <button type="submit" className="toy-btn toy-pri flex-1">
            {tr('Deschide')}
          </button>
        </div>
      </form>
      <p className="mt-3 mb-0 font-body text-xs text-[var(--h-253358)]">
        {tr('Accesul rămâne deschis 5 minute pe acest dispozitiv.')}
      </p>
    </ModalDialog>
  );
};
