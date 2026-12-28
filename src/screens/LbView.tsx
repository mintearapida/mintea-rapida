

import type { AppApi } from '../useApp';
import { LeaderboardView } from '../components/lazyScreens';

export function LbView({ api }: { api: AppApi }) {
  const {
    lbGame,
    lbLevel,
    me,
    setLbGame,
    setLbLevel,
    setView,
  } = api;
  if (!me) return null;
  return (
          <LeaderboardView
            me={me}
            gameId={lbGame}
            level={lbLevel}
            onChangeGame={setLbGame}
            onChangeLevel={setLbLevel}
            onBack={() => setView('home')}
            onPlay={() => setView('games')}
          />
  );
}
