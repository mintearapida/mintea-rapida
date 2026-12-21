import React from 'react';
import { tr } from '../lib/i18n';
import { isFreeGame, type GameDef } from '../lib/constants';
import { gameSummary } from '../lib/progress';
import { Heart, Lock, Star } from 'lucide-react';
import { Art } from './Art';
import { artIndexForGame } from '../lib/constants';

export const GameCard: React.FC<{
  game: GameDef;
  best: Record<string, number>;
  locked?: boolean;
  isFav?: boolean;
  onClick: () => void;
}> = ({ game, best, locked = false, isFav = false, onClick }) => {
  const isBoard = game.id === 'chess' || game.id === 'dame';
  const isDuel = game.id === 'duel';
  const { stars: starSum, doneLevels } = gameSummary(best, game.id);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`toy-btn game-card group ${locked ? 'game-card-locked' : ''}`}
      style={{ '--card-bg': game.color, '--card-lip': game.lip } as React.CSSProperties}
    >
      <span
        className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
        aria-hidden="true"
      />

      <div className="flex items-start justify-between w-full mb-0.5 relative">
        <span className="drop-shadow-[0_2px_0_rgba(0,0,0,0.08)]">
          {/* PR5: aceeași activitate = aceeași ilustrație ca în HomeView */}
          <Art index={artIndexForGame(game.id)} size={52} radius={12} />
        </span>
        {locked ? (
          <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
            <Lock className="w-3.5 h-3.5" />
          </span>
        ) : isFav ? (
          <span className="w-6 h-6 rounded-full bg-card/80 flex items-center justify-center shadow-sm">
            <Heart className="w-3.5 h-3.5 fill-[var(--h-e2485c)] text-[var(--h-e2485c)]" />
          </span>
        ) : null}
      </div>

      <b className="text-[17.5px] font-extrabold leading-tight text-[var(--h-253358)] relative">
        {tr(game.n)}
      </b>
      <small className="font-body text-[12.5px] leading-snug text-[var(--h-253358)]/80 relative mb-2">
        {tr(game.d)}
      </small>

      <div className="mt-auto relative flex items-center justify-between gap-1 flex-wrap">
        {locked ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-card/65 text-[var(--h-3c4c73)] px-2.5 py-0.5 rounded-full">
            {tr('🔒 Cu cont')}
          </span>
        ) : isBoard ? (
          <span className="inline-block text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full">
            {tr('Online · Robot · Tutorial')}
          </span>
        ) : isDuel ? (
          <span className="inline-block text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full">
            {tr('Online · Robot')}
          </span>
        ) : (
          <>
            {isFreeGame(game.id) && (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2 py-0.5 rounded-full">
                {tr('✨ Gratuit')}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2 py-0.5 rounded-full">
              <span>{doneLevels.length}/4</span>
              <span className="inline-flex gap-0.5" aria-hidden="true">
                {[0, 1, 2, 3].map((l) => (
                  <i
                    key={l}
                    className={`block w-1.5 h-1.5 rounded-full ${
                      doneLevels.includes(l) ? 'bg-[var(--h-e23b48)]' : 'bg-[var(--h-253358)]/20'
                    }`}
                  />
                ))}
              </span>
            </span>
            {starSum > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold bg-card/75 text-[var(--h-7a5200)] px-2 py-0.5 rounded-full">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                {starSum}
              </span>
            )}
          </>
        )}
      </div>
    </button>
  );
};
