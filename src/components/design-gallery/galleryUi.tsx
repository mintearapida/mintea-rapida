'use client';
// ─────────────────────────────────────────────────────────────────
// P20 — Cromul de documentație al galeriei /sistem-vizual.
//
// ATENȚIE: aceste componente sunt DOAR cadrul de prezentare al documentației
// (titluri de secțiune, cutii de demonstrație, cadre „greșit/corect").
// NU sunt componente de design reutilizabile și NU o bibliotecă paralelă —
// galeria documentează implementarea REALĂ a aplicației, cu componentele ei.
// Clasele sunt prefixate „gal-” pentru izolare tehnică totală (condiția 4:
// exemplele galeriei nu ating componentele reale și nici alte ecrane).
// ─────────────────────────────────────────────────────────────────
import type { CSSProperties, ReactNode } from 'react';
import { tr } from '../../lib/i18n';

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="gal-section">
      <h2 id={`${id}-t`} className="hub-sub mt-8 mb-3">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Cutie de demonstrație: fundal neutru, ca exemplul să nu depindă de ecran. */
export function DemoBox({ children, row = true }: { children: ReactNode; row?: boolean }) {
  return (
    <div
      className={`gal-demo rounded-2xl border-2 border-[var(--input-border)] bg-[var(--card)] p-4 ${
        row ? 'flex flex-wrap items-center gap-3' : ''
      }`}
    >
      {children}
    </div>
  );
}

/** Notă explicativă sub un exemplu. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="hub-instr mt-2 mb-4">{children}</p>;
}

/**
 * Cadru „greșit / corect" pentru anti-patternuri. Copiii „greșiți" sunt izolați
 * vizual (chenar roșu punctat) și tehnic (trăiesc doar în această galerie).
 */
export function GoodBad({
  wrong,
  right,
  why,
}: {
  wrong: ReactNode;
  right: ReactNode;
  why: string;
}) {
  return (
    <div className="gal-goodbad grid gap-3 sm:grid-cols-2 mb-4">
      <div className="rounded-2xl border-2 border-dashed border-[var(--bad-bd)] bg-[var(--bad-soft)] p-3">
        <p className="m-0 mb-2 text-xs font-extrabold text-[var(--bad-ink)]">{tr('Greșit')}</p>
        {wrong}
      </div>
      <div className="rounded-2xl border-2 border-solid border-[var(--ok-bd)] bg-[var(--ok-soft)] p-3">
        <p className="m-0 mb-2 text-xs font-extrabold text-[var(--ok-ink)]">{tr('Corect')}</p>
        {right}
      </div>
      <p className="m-0 sm:col-span-2 font-body text-sm text-[var(--rol-text-secundar)]">{why}</p>
    </div>
  );
}

/** Rând de documentare pentru un token de rol (P11): nume, sursă, mostră vie. */
export function TokenRow({ name, source }: { name: string; source: string }) {
  const chipStyle: CSSProperties = { background: `var(${name})` };
  return (
    <div className="gal-token flex items-center gap-3 py-1.5">
      <span
        aria-hidden="true"
        className="inline-block w-9 h-9 shrink-0 rounded-lg border-2 border-[var(--input-border)]"
        style={chipStyle}
      />
      <code className="text-xs font-extrabold text-[var(--type)]">{name}</code>
      <span className="font-body text-xs text-[var(--rol-text-secundar)]">
        {tr('Sursă')}: <code>{source}</code>
      </span>
    </div>
  );
}
