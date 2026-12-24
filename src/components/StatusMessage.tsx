import React from 'react';
import { Glyph } from './Glyph';

// ─────────────────────────────────────────────────────────────────
// P19 — StatusMessage: mesajul de stare persistent, unitar, al platformei.
//
// Tonuri: success / warning / error / info / empty.
// Sensul comunică prin TEXT (titlu + mesaj), nu prin culoare sau simbol:
// fiecare ton are simbol propriu (formă distinctă și în tonuri de gri),
// model de chenar propriu (continuu / punctat / dublu / neutru) și titlu
// explicit. Culoarea (paleta existentă --ok-*, --gold-*, --bad-*, --blue-*)
// este doar stratul suplimentar.
//
// Accesibilitate: `announce` controlează anunțul la cititoarele de ecran —
// DOAR mesajele care apar în urma unei acțiuni primește regiune live
// (error → role="alert", restul → role="status" polite). Mesajele statice
// randate odată cu pagina NU au regiune live (se citesc la navigare, fără
// anunțuri repetate la fiecare randare).
// ─────────────────────────────────────────────────────────────────

export type StatusTone = 'success' | 'warning' | 'error' | 'info' | 'empty';

const TONE_GLYPH: Record<StatusTone, string> = {
  success: 'check', // pătrat rotunjit + bifă
  warning: 'st-warn', // triunghi + !
  error: 'st-error', // octogon + X
  info: 'st-info', // cerc + i
  empty: 'star', // folosit doar dacă apelantul nu dă art/icon
};

// Clasele statice (Tailwind le compilează doar ca literali) — prin ton.
const TONE_BOX: Record<StatusTone, string> = {
  success: 'bg-[var(--ok-soft)] border-2 border-solid border-[var(--ok-bd)]',
  warning: 'bg-[var(--gold-bg)] border-2 border-dashed border-[var(--gold-bd)]',
  error:
    'bg-[var(--bad-soft)] border-4 border-double border-[var(--bad-bd)]',
  info: 'bg-[var(--blue-bg)] border-2 border-solid border-[var(--blue-bd)]',
  empty:
    'bg-[var(--surface-tile)] border-2 border-dashed border-[var(--input-border)]',
};

const TONE_INK: Record<StatusTone, string> = {
  success: 'text-[var(--ok-ink)]',
  warning: 'text-[var(--gold-ink)]',
  error: 'text-[var(--bad-ink)]',
  info: 'text-[var(--blue-ink)]',
  empty: 'text-[var(--type)]',
};

export interface StatusMessageProps {
  tone: StatusTone;
  /** Titlu scurt, explicit — sensul trebuie să fie clar din text, fără culoare. */
  title?: string;
  /** Explicația concisă (obligatoriu). */
  message: string;
  /** Simbol alternativ; `null` = fără simbol (textul rămâne purtătorul sensului). */
  icon?: React.ReactNode | null;
  /** Ilustrație mică existentă (ex. planta din Progres) — pentru tonul empty. */
  art?: React.ReactNode;
  /** Acțiune de recuperare — buton real, accesibil prin tastatură. */
  action?: { label: string; onClick: () => void };
  /** Conținut suplimentar (ex. două butoane în cardul de blocare din GroupView). */
  children?: React.ReactNode;
  /** true DOAR când mesajul apare în urma unei acțiuni și trebuie anunțat. */
  announce?: boolean;
  /** Variantă compactă (sub controale, în formulare). */
  compact?: boolean;
  /** Id pe container (ex. ținte de accesibilitate ale formularului de login). */
  id?: string;
  className?: string;
}

export const StatusMessage: React.FC<StatusMessageProps> = ({
  tone,
  title,
  message,
  icon,
  art,
  action,
  children,
  announce = false,
  compact = false,
  id,
  className = '',
}) => {
  const liveProps = announce
    ? tone === 'error'
      ? ({ role: 'alert' } as const)
      : ({ role: 'status', 'aria-live': 'polite' as const, 'aria-atomic': true } as const)
    : {};

  const symbolNode =
    art ?? (icon === null ? null : (icon ?? <Glyph name={TONE_GLYPH[tone]} size={compact ? 18 : 22} />));

  return (
    <div
      id={id}
      data-tone={tone}
      {...liveProps}
      className={`rounded-2xl ${TONE_BOX[tone]} ${compact ? 'px-3 py-2' : 'px-3.5 py-3'} font-body ${className}`}
    >
      <div className={`flex ${compact ? 'items-start gap-2' : 'items-start gap-2.5'}`}>
        {symbolNode && (
          <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-xl ${TONE_INK[tone]} ${
              art ? '' : compact ? 'mt-0.5' : 'mt-0.5'
            }`}
          >
            {symbolNode}
          </span>
        )}
        <div className="min-w-0 flex-1 text-left">
          {title && (
            <p className={`m-0 font-extrabold ${compact ? 'text-xs' : 'text-sm'} ${TONE_INK[tone]}`}>
              {title}
            </p>
          )}
          <p
            className={`m-0 ${title ? 'mt-0.5' : ''} ${compact ? 'text-xs' : 'text-sm'} font-bold ${
              title ? 'text-[var(--type)]' : TONE_INK[tone]
            }`}
          >
            {message}
          </p>
          {children}
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className={`toy-btn toy-sec mt-2 !py-1.5 !px-3.5 !text-xs font-extrabold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatusMessage;
