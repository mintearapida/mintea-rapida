// ─────────────────────────────────────────────────────────────────
// P15 — Cardul de activitate (skill: react-components).
// Component comun pentru cardurile de activitate (HomeView și hub-uri viitoare):
// o zonă vizuală dedicată ilustrației, titlu, descriere, nivel opțional,
// un rând de stare opțional și o SINGURĂ destinație clară (butonul întreg).
//
// Componentul deține STRUCTURA (ordinea golurilor + regulile flex care împiedică
// suprapunerea desenului peste text la titluri pe două rânduri); conținutul
// (ilustrații, pastile, săgeți) rămâne al consumatorului — identitatea vizuală
// și stilul ilustrațiilor nu se schimbă aici.
// ─────────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';

export interface ActivityCardProps {
  /** Zona vizuală dedicată desenului/ilustrației (nu se micșorează, nu se suprapune). */
  art: ReactNode;
  /** Clase pentru zona de desen (ex. „game-art" — aspectul existent al cardului). */
  artClassName?: string;
  /** Titlul activității (poate ocupa două rânduri fără suprapuneri). */
  title: ReactNode;
  /** Descrierea activității (opțională). */
  description?: ReactNode;
  /** Nivelul (opțional) — afișat între descriere și starea suplimentară. */
  level?: ReactNode;
  /** Stare suplimentară (ex. „Jucat · Record") — informațiile existente se păstrează. */
  meta?: ReactNode;
  /** Indicatorul de destinație (săgeată etc.) — decorativ, rămâne la alegerea consumatorului. */
  trailing?: ReactNode;
  /** Destinația unică a cardului: întregul card este acest buton. */
  onClick?: () => void;
  /** Clase suplimentare pentru buton (familia vizuală a cardului: „category c0", etc.). */
  className?: string;
  /** Stil inline pentru buton (variabile CSS de culoare, ex. --card-bg). */
  style?: CSSProperties;
}

export function ActivityCard({
  art,
  artClassName,
  title,
  description,
  level,
  meta,
  trailing,
  onClick,
  className,
  style,
}: ActivityCardProps) {
  return (
    <button type="button" className={className} style={style} onClick={onClick}>
      <span
        className={['activity-card-art', artClassName].filter(Boolean).join(' ')}
      >
        {art}
      </span>
      <span className="activity-card-body">
        <strong>{title}</strong>
        {description != null && <small>{description}</small>}
        {level != null && <span className="activity-card-level">{level}</span>}
        {meta}
      </span>
      {trailing}
    </button>
  );
}
