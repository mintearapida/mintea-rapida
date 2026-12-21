

import type { AppApi } from '../useApp';
import { SinglePlayerGame } from '../components/lazyScreens';

export function GameView({ api }: { api: AppApi }) {
  const {
    activeGame,
    activeLevel,
    handleGameEnd,
    playNonce,
    prefs,
    quickWorkout,
    setQuickWorkout,
    setView,
    startGame,
  } = api;
  return (
    <div>

          <SinglePlayerGame
            key={`${activeGame.id}-${activeLevel}-${playNonce}`}
            game={activeGame}
            level={activeLevel}
            useCountdown={prefs.countdown}
            onBack={() => {
              if (quickWorkout) {
                setQuickWorkout(null);
                setView('games');
              } else {
                setView('pick');
              }
            }}
            onRestart={() => startGame(activeGame.id, activeLevel)}
            onEasier={() => startGame(activeGame.id, Math.max(0, activeLevel - 1))}
            onEnd={handleGameEnd}
          />
    </div>
  );
}
