'use client';
// ─────────────────────────────────────────────────────────────────
// P14 — Familia de butoane (skill: component-design).
// Atom comun pentru butoanele principale, secundare și discrete,
// pornind de la limbajul vizual `.launch` / `.toy-*` (identitatea P11).
//
// Variante:  primary (plin) · secondary (card cu chenar) · discrete (fără container)
// Tones:    violet (implicit) · start (galbenul rezervat pornirii rundei) · wa (verde WhatsApp)
// Stări:    normală · hover (CSS, @media hover) · focus (CSS, :focus-visible) ·
//           apăsată (CSS, :active) · în așteptare (loading) · indisponibilă (disabled)
//
// Protecție la apăsare repetată (dublu clic):
//  - onClick poate întoarce o Promise → butonul intră automat în „loading"
//    până se termină acțiunea (doar acțiunile în curs sunt blocate — regula 6);
//  - oneShot → butonul se blochează după prima activare (navigări, porniri de
//    rundă): un dublu clic nu poate iniția două runde.
// ─────────────────────────────────────────────────────────────────
import {
  forwardRef,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

export type ToyButtonVariant = 'primary' | 'secondary' | 'discrete';
export type ToyButtonTone = 'violet' | 'start' | 'wa';

export interface ToyButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  /** Nivelul de accent: primary / secondary / discrete. */
  variant?: ToyButtonVariant;
  /** Culoarea rezervată (identitate P11): violet · start (galben) · wa (verde). */
  tone?: ToyButtonTone;
  /** Stare „în așteptare" controlată din exterior. */
  loading?: boolean;
  /** Blochează butonul după prima activare (pornire de rundă / navigare). */
  oneShot?: boolean;
  /** Clase de bază explicite (înlocuiesc familia) — ex. „launch" în landing. */
  classes?: string;
  /** Iconă în fața etichetei. */
  icon?: ReactNode;
  /** Poate întoarce o Promise: atunci butonul arată loading până se termină. */
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
}

/** Familia: claselor vizuale existente (neatinse ca aspect). */
const FAMILY: Record<ToyButtonVariant, Record<ToyButtonTone, string>> = {
  primary: {
    violet: 'toy-btn toy-pri',
    start: 'toy-btn toy-start',
    wa: 'toy-btn toy-wa',
  },
  secondary: {
    violet: 'toy-btn toy-sec',
    start: 'toy-btn toy-sec',
    wa: 'toy-btn toy-wa',
  },
  discrete: {
    violet: 'toy-btn toy-ghost',
    start: 'toy-btn toy-ghost',
    wa: 'toy-btn toy-ghost',
  },
};

/** Spinner mic pentru starea de așteptare (păstrează lățimea butonului). */
export function ToySpinner() {
  return (
    <span className="toy-spinner" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3.5" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export const ToyButton = forwardRef<HTMLButtonElement, ToyButtonProps>(function ToyButton(
  {
    variant = 'primary',
    tone = 'violet',
    loading = false,
    oneShot = false,
    classes,
    icon,
    className,
    children,
    onClick,
    disabled,
    ...rest
  },
  ref,
) {
  const [busy, setBusy] = useState(false);
  const lockedRef = useRef(false);
  const isBusy = loading || busy;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    // Starea de așteptare / disabled blochează activarea repetată.
    if (isBusy || disabled || lockedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const result = onClick?.(e);
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      // Acțiune în curs: loading până se termină, apoi se re-eliberează.
      lockedRef.current = true;
      setBusy(true);
      void (result as Promise<unknown>).finally(() => {
        lockedRef.current = false;
        if (!oneShot) setBusy(false);
      });
    }
    if (oneShot) {
      // Pornire de rundă / navigare: o singură activare.
      lockedRef.current = true;
      setBusy(true);
    }
  };

  const base = classes ?? FAMILY[variant][tone];

  return (
    <button
      ref={ref}
      type="button"
      className={[base, className].filter(Boolean).join(' ')}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      data-loading={isBusy || undefined}
      onClick={handleClick}
      {...rest}
    >
      {isBusy ? <ToySpinner /> : icon}
      {children}
    </button>
  );
});
