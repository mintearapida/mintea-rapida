

import type { AppApi } from '../useApp';
import { ProgressView } from '../components/lazyScreens';

export function ProgView({ api }: { api: AppApi }) {
  const {
    best,
    me,
    prefs,
    progress,
    setView,
    soundOn,
    startGame,
    toggleAccessibilityPref,
    toggleCountdown,
    toggleSound,
    toggleVibrate,
    vibrateOn,
  } = api;
  return (
          <ProgressView
            playerName={me ? me.name : 'campionule'}
            playerEmoji={me ? me.e : '🌟'}
            hasAccount={Boolean(me)}
            best={best}
            progress={progress}
            soundOn={soundOn}
            vibrateOn={vibrateOn}
            prefs={prefs}
            onToggleSound={toggleSound}
            onToggleVibrate={toggleVibrate}
            onToggleCountdown={toggleCountdown}
            onToggleLargeText={() => toggleAccessibilityPref('largeText')}
            onToggleHighContrast={() => toggleAccessibilityPref('highContrast')}
            onToggleReducedMotion={() => toggleAccessibilityPref('reducedMotion')}
            onPlayGame={(gid, lv) => startGame(gid, lv)}
            onGames={() => setView('games')}
            onBack={() => setView('home')}
            onParentReport={() => setView('parent')}
          />
  );
}
