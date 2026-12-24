/**
 * P17 — Dialogul modal comun (Interaction Design).
 *
 * Unifică DOAR comportamentul (roluri ARIA, stiva de straturi, focalizare);
 * aspectul specific fiecărui dialog se păstrează prin `overlayClassName` și
 * `panelClassName`. Închiderea se face prin butoanele dedicate din conținut
 * sau prin „Escape" (numai stratul superior, dacă `onEscape` nu e null) —
 * NU prin clic în exterior (decizie asumată: confirmările nu se resping
 * accidental).
 */
import { useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { focusFirstIn, useEscapeLayer, useModalFocus } from '../lib/overlay';

/** Aceleași clase ca dialogurile inline existente (aspect păstrat). */
export const MODAL_OVERLAY_CLASS =
  'fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-50';
export const MODAL_PANEL_CLASS =
  'bg-card rounded-3xl p-5 w-full max-w-[350px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up';

export interface ModalDialogProps {
  /** Numele accesibil al dialogului (text deja tradus prin tr()). */
  label: string;
  /** null = „Escape" NU închide dialogul (logica jocului rămâne neatinsă). */
  onEscape: (() => void) | null;
  children: ReactNode;
  overlayClassName?: string;
  panelClassName?: string;
  /** Unde intră focalizarea la deschidere (implicit: primul element focusabil). */
  initialFocus?: () => HTMLElement | null;
  /** Fallback de focus dacă declanșatorul s-a demontat la închidere. */
  fallbackFocus?: () => HTMLElement | null;
  /** Declanșator explicit (implicit: elementul activ la deschidere). */
  trigger?: () => HTMLElement | null;
}

export function ModalDialog({
  label,
  onEscape,
  children,
  overlayClassName = MODAL_OVERLAY_CLASS,
  panelClassName = MODAL_PANEL_CLASS,
  initialFocus,
  fallbackFocus,
  trigger,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  // ORDINEA contează: stratul se înregistrează ÎNAINTEA focalizării, astfel
  // curățarea la închidere scoate stratul din stivă înainte de restaurarea
  // focalizării (nu ne bazaem pe ordinea curățărilor dintre hook-uri).
  useEscapeLayer(
    true,
    onEscape,
    'dialog',
    () => dialogRef.current,
    () => focusFirstIn(dialogRef.current),
  );
  useModalFocus(true, dialogRef, { initialFocus, fallbackFocus, trigger });
  // P20.1: portal în body — overlay-ul fixed acoperă fereastra, nu containerul părinte
  // (un strămoș cu transform, ex. anim-fade-up, ar muta overlay-ul).
  const node = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className={overlayClassName}
    >
      <div className={panelClassName}>{children}</div>
    </div>
  );
  return typeof document === 'undefined' ? null : createPortal(node, document.body);
}
