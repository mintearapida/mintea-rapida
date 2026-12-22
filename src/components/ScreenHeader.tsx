import { UiIcon } from './Glyph';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';

// Bara de titlu a ecranelor-hub: buton „înapoi" + titlu + slot pentru dreapta.
// Un singur loc pentru comportamentul butonului (sfx + navigare) și accesibilitate.
// Ecranele cu șablon vizual diferit (ex. TestsHubView) își păstrează header-ul propriu.
export function ScreenHeader({
  onBack,
  title,
  titleClass = 'text-xl font-extrabold text-[var(--h-253358)] m-0',
  titleTag: TitleTag = 'h1',
  headerClass = 'flex items-center justify-between gap-2 mb-3',
  right,
}: {
  onBack: () => void;
  title: React.ReactNode;
  titleClass?: string;
  titleTag?: 'h1' | 'span';
  headerClass?: string;
  right?: React.ReactNode;
}) {
  return (
    <header className={headerClass}>
      <button
        type="button"
        className="toy-btn toy-icon-btn"
        onClick={() => {
          sfx.tap();
          onBack();
        }}
        aria-label={tr('Înapoi')}
        title={tr('Înapoi')}
      >
        <UiIcon name="back" size={20} className="w-5 h-5" />
      </button>
      <TitleTag className={titleClass}>{title}</TitleTag>
      {right}
    </header>
  );
}
