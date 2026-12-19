

import type { AppApi } from '../useApp';
import { BoardGames } from '../components/lazyScreens';

export function ChessView({ api }: { api: AppApi }) {
  const {
    handleSpecialWin,
    openLogin,
    setActiveGroupId,
    setView,
    view,
  } = api;
  return (
          <BoardGames
            kind={view === 'chess' ? 'chess' : 'checkers'}
            onExitToOnline={() => {
              setActiveGroupId('online');
              setView('grp');
            }}
            onRequireLogin={openLogin}
            onWin={() => handleSpecialWin('board')}
          />
  );
}
