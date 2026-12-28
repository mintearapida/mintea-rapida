import { GAMES, LOCKMSG, WA_ACCESS_URL } from '../lib/constants';
import { StatusMessage } from '../components/StatusMessage';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { MessageCircle } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';

import type { AppApi } from '../useApp';
import { GameCard } from '../components/GameCard';
import { Art } from '../components/Art';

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
            <ScreenHeader
              onBack={() => setView('games')}
              title={
                <>
                  {activeGroup.e} {tr(activeGroup.n)}
                </>
              }
              right={
                <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                  {GAMES.filter((g) => g.grp === activeGroup.id).length}
                </span>
              }
            />

            {!me && (
              <StatusMessage
                tone="warning"
                title={tr('Ai nevoie de un cont')}
                message={tr(LOCKMSG)}
                className="mb-4 shadow-[0_4px_0_var(--h-8ec5e8)]"
              >
                <div className="grid grid-cols-2 gap-2 mt-2.5">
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
              </StatusMessage>
            )}

            {GAMES.filter((g) => g.grp === activeGroup.id).length === 0 ? (
              <StatusMessage
                tone="empty"
                art={<Art index={0} size={56} />}
                message={tr('Nu sunt jocuri în această grupă încă.')}
              />
            ) : null}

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
