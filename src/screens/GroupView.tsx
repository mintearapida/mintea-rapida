import { GAMES, WA_ACCESS_URL } from '../lib/constants';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { ArrowLeft, MessageCircle } from 'lucide-react';

import type { AppApi } from '../useApp';
import { GameCard } from '../components/GameCard';

export function GroupView({ api }: { api: AppApi }) {
  const {
    activeGroup,
    best,
    me,
    openLogin,
    openPick,
    progress,
    setView,
  } = api;
  return (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('games');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">
                {activeGroup.e} {tr(activeGroup.n)}
              </h1>
              <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                {GAMES.filter((g) => g.grp === activeGroup.id).length}
              </span>
            </header>

            {!me && (
              <div className="bg-card/95 rounded-2xl p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] mb-4 flex flex-col gap-2.5">
                <p className="font-body text-xs sm:text-sm text-[var(--h-3c4c73)] m-0 text-center">
                  {tr('🔒 Aceste jocuri sunt disponibile doar cu cont. Conectează-te sau cere acces pe\n                  WhatsApp!')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      openLogin('');
                    }}
                    className="toy-btn toy-pri min-h-[42px] text-sm rounded-xl"
                  >
                    {tr('Intră în cont')}
                  </button>
                  <a
                    href={WA_ACCESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="toy-wa flex items-center justify-center gap-1.5 text-sm rounded-xl min-h-[42px] px-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {tr('WhatsApp')}
                  </a>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pb-4">
              {GAMES.filter((g) => g.grp === activeGroup.id).map((g) => (
                <GameCard
                  key={g.id}
                  game={g}
                  best={best}
                  locked={!me}
                  isFav={progress.favorites.includes(g.id)}
                  onClick={() => openPick(g.id)}
                />
              ))}
            </div>
          </div>
  );
}
