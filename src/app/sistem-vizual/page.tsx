'use client';
// ─────────────────────────────────────────────────────────────────
// P20 — Biblioteca vizuală /sistem-vizual.
// Documentare vizuală a implementării REALE (componente, tokeni, teme, limbi).
// Nu este legată din navigarea aplicației; nu este indexată (layout.tsx).
// Comutatoarele galeriei sunt izolate: nu modifică mr_theme / mr_lang.
// ─────────────────────────────────────────────────────────────────
import Link from 'next/link';
import { tr, useLang } from '../../lib/i18n';
import { GalleryControls } from '../../components/design-gallery/GalleryControls';
import { FoundationSections } from '../../components/design-gallery/sectionsFoundation';
import {
  ButtonSection,
  CardSection,
  DialogSection,
  FormSection,
  IllustrationSection,
  StatusSection,
  ToastSection,
  WrongUsageSection,
} from '../../components/design-gallery/sectionsComponents';
import { DecisionsSection, GuideSection, LanguageSection } from '../../components/design-gallery/sectionsGuide';

const TOC: { id: string; label: string }[] = [
  { id: 'principii', label: 'Principii de identitate' },
  { id: 'tokeni', label: 'Tokeni de culoare' },
  { id: 'tipografie', label: 'Tipografie' },
  { id: 'spatiere', label: 'Spațiere' },
  { id: 'butoane', label: 'Butoane' },
  { id: 'carduri', label: 'Carduri' },
  { id: 'mesaje', label: 'Mesaje de stare' },
  { id: 'toast', label: 'Toast (confirmare temporară)' },
  { id: 'dialoguri', label: 'Dialoguri și meniuri' },
  { id: 'formulare', label: 'Formulare' },
  { id: 'ilustratii', label: 'Ilustrații și simboluri' },
  { id: 'limbi', label: 'Română și rusă' },
  { id: 'greseli', label: 'Așa nu — utilizări greșite frecvente' },
  { id: 'ecran-nou', label: 'Cum adaugi un ecran nou' },
  { id: 'decizii', label: 'Decizii și discrepanțe documentate' },
];

export default function SistemVizualPage() {
  // Abonare la limbă: la schimbarea comutatorului galeriei, toate secțiunile se re-randează.
  useLang();
  return (
    // Fără „anim-fade-up” pe <main>: animația lasă un transform persistent, iar un
    // element position:fixed (Toast, ModalDialog) s-ar raporta la acest container, nu la fereastră.
    <main className="max-w-[880px] mx-auto p-3 pb-16">
      <header className="flex items-center gap-2 mb-3 mt-2">
        <Link href="/" className="toy-btn toy-icon-btn" aria-label={tr('Înapoi la aplicație')} title={tr('Înapoi la aplicație')}>
          <span aria-hidden="true">←</span>
        </Link>
        <h1 className="hub-title m-0 flex-1">{tr('Biblioteca vizuală')}</h1>
      </header>
      <p className="hub-instr mb-3">
        {tr('Galerie internă de documentare a identității vizuale. Nu face parte din navigarea aplicației.')}
      </p>
      <div className="mb-4">
        <GalleryControls />
      </div>
      <nav aria-label={tr('Biblioteca vizuală')} className="mb-2">
        <ul className="m-0 p-0 list-none flex flex-wrap gap-2">
          {TOC.map((t) => (
            <li key={t.id}>
              <a href={`#${t.id}`} className="text-xs font-extrabold text-[var(--rol-navigare)] underline">
                {tr(t.label)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <FoundationSections />
      <ButtonSection />
      <CardSection />
      <StatusSection />
      <ToastSection />
      <DialogSection />
      <FormSection />
      <IllustrationSection />
      <LanguageSection />
      <WrongUsageSection />
      <GuideSection />
      <DecisionsSection />
    </main>
  );
}
