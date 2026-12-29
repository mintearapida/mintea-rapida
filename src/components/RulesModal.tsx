import React, { useRef, useState } from 'react';

import { GAME_MAP } from '../lib/constants';
import { GAME_EXAMPLES, rulesFor } from '../lib/gameRules';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { GameIcon, UiIcon } from './Glyph';
import { ModalDialog } from './ModalDialog';

/**
 * Cardul „Cum se joacă” (P0-3): reguli scurte per joc, RO/RU, accesibil
 * (dialog, Escape închide, focus pe buton). Se afișează o dată la prima
 * pornire a unui joc și oricând din butonul „?”.
 * P17: comportamentul de dialog (strat + focalizare) vine din ModalDialog —
 * aspectul și conținutul rămân neschimbate.
 */
export function RulesModal({
  gameId,
  onClose,
  fallbackFocus,
  trigger,
}: {
  gameId: string;
  onClose: () => void;
  /** P17: fallback de focus când declanșatorul s-a demontat (ex. prima pornire de joc). */
  fallbackFocus?: () => HTMLElement | null;
  /** P17: declanșatorul explicit (butonul „?”), pentru revenirea focalizării. */
  trigger?: () => HTMLElement | null;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [showExample, setShowExample] = useState(false);
  const example = GAME_EXAMPLES[gameId];

  const game = GAME_MAP[gameId];
  const rules = rulesFor(gameId);
  if (!game || !rules) return null;

  return (
    <ModalDialog
      label={tr('Cum se joacă')}
      onEscape={onClose}
      initialFocus={() => btnRef.current}
      fallbackFocus={fallbackFocus}
      trigger={trigger}
      overlayClassName="fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-[60] overflow-y-auto"
      panelClassName="my-auto bg-card rounded-3xl p-6 w-full max-w-[380px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up"
    >
      <div className="text-4xl mb-1 flex justify-center items-center gap-2">
        <GameIcon id={gameId} size={48} />
      </div>
      <h3 className="text-2xl font-extrabold text-[var(--h-253358)] mb-0.5 flex items-center justify-center gap-1.5">
        <UiIcon name="help" size={20} className="w-5 h-5" aria-hidden="true" />
        {tr('Cum se joacă')}
      </h3>
      <p className="font-body text-sm text-[var(--h-5b6a91)] mb-3">{tr(game.n)}</p>
      <p className="font-body text-[15px] leading-relaxed text-[var(--h-253358)] mb-4">{tr(rules)}</p>
      {example && (
        <div className="mb-4">
          <button
            type="button"
            aria-expanded={showExample}
            className="toy-btn toy-sec w-full !py-1.5 !text-sm"
            onClick={() => {
              sfx.tap();
              setShowExample((v) => !v);
            }}
          >
            {showExample ? tr('Ascunde exemplul') : tr('Vezi un exemplu')}
          </button>
          {showExample && (
            <p className="font-body text-sm text-[var(--h-5b6a91)] mt-2 mb-0 text-left">
              <b>{tr('Demonstrație — nu intră în scor.')}</b> {tr(example)}
            </p>
          )}
        </div>
      )}
      <button
        ref={btnRef}
        type="button"
        className="toy-btn toy-pri w-full flex items-center justify-center gap-2"
        onClick={() => {
          sfx.tap();
          onClose();
        }}
      >
        {tr('Am înțeles')}
      </button>
    </ModalDialog>
  );
}
