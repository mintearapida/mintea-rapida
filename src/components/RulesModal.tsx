import React, { useEffect, useRef } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { GAME_MAP } from '../lib/constants';
import { rulesFor } from '../lib/gameRules';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { GameIcon } from './Glyph';

/**
 * Cardul „Cum se joacă” (P0-3): reguli scurte per joc, RO/RU, accesibil
 * (dialog, Escape închide, focus pe buton). Se afișează o dată la prima
 * pornire a unui joc și oricând din butonul „?”.
 */
export function RulesModal({ gameId, onClose }: { gameId: string; onClose: () => void }) {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    btnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const game = GAME_MAP[gameId];
  const rules = rulesFor(gameId);
  if (!game || !rules) return null;

  return (
    <div
      className="fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-label={tr('Cum se joacă')}
    >
      <div className="bg-card rounded-3xl p-6 w-full max-w-[380px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up">
        <div className="text-4xl mb-1 flex justify-center items-center gap-2">
          <GameIcon id={gameId} size={40} />
        </div>
        <h3 className="text-2xl font-extrabold text-[var(--h-253358)] mb-0.5 flex items-center justify-center gap-1.5">
          <HelpCircle className="w-5 h-5 text-[var(--h-e23b48)]" aria-hidden="true" />
          {tr('Cum se joacă')}
        </h3>
        <p className="font-body text-sm text-[var(--h-5b6a91)] mb-3">{tr(game.n)}</p>
        <p className="font-body text-[15px] leading-relaxed text-[var(--h-253358)] mb-5">{tr(rules)}</p>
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
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
