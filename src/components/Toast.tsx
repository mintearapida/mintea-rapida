import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Glyph } from './Glyph';
import { tr } from '../lib/i18n';

// ─────────────────────────────────────────────────────────────────
// P19 — Toast: confirmarea temporară unificată a platformei.
//
// - durată limitată (default 3000 ms) + închidere manuală (buton X real,
//   accesibil prin tastatură, cu etichetă clară);
// - nu blochează controalele din spate: containerul fixed are
//   pointer-events-none; doar cardul mic al toast-ului primește clicuri;
// - poziționat sub zona de header (top ~68px), unde ecranele au titluri,
//   nu controale — verified la 360 px (nu acoperă butoanele de acțiune,
//   care sunt în jumătatea de jos);
// - timerul se curăță la demontare ȘI la înlocuirea mesajului (deps [msg]);
// - role="status" aria-live="polite" aria-atomic — un eveniment nou
//   (alt mesaj sau remontare cu key) se anunță o singură dată; re-randările
//   cu același mesaj nu re-anunță.
// ─────────────────────────────────────────────────────────────────

export interface ToastProps {
  msg: string;
  /** Simbol opțional (default: bifa de succes). */
  icon?: React.ReactNode;
  onClose: () => void;
  /** Durata până la închiderea automată, în milisecunde. */
  durationMs?: number;
}

export const Toast: React.FC<ToastProps> = ({ msg, icon, onClose, durationMs = 3000 }) => {
  useEffect(() => {
    const id = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(id);
  }, [msg, durationMs, onClose]);

  // P20.1: portal în body — containerul fixed nu depinde de strămoși cu transform (ex. anim-fade-up).
  const node = (
    <div className="fixed top-[68px] left-1/2 -translate-x-1/2 z-50 w-max max-w-[92%] pointer-events-none anim-fade-up">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-auto flex items-center gap-2 rounded-2xl border-2 border-[var(--input-border)] bg-[var(--card)] px-3.5 py-2.5 shadow-xl"
      >
        <span aria-hidden="true" className="inline-flex shrink-0 text-[var(--ok-ink)]">
          {icon ?? <Glyph name="check" size={18} />}
        </span>
        <span className="font-body text-sm font-extrabold text-[var(--type)]">{msg}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={tr('Închide')}
          className="shrink-0 cursor-pointer rounded-lg p-1 text-[var(--h-5b6a91)] hover:text-[var(--type)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
  return typeof document === 'undefined' ? null : createPortal(node, document.body);
};

export default Toast;
