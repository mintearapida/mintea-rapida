import { useEffect, useRef } from 'react';
import { tr } from './lib/i18n';
import { Toast } from './components/Toast';
import { useApp } from './useApp';
import { isViewAllowed } from './lib/viewPolicy';
import { ChallengeView, DuelGame } from './components/lazyScreens';
import { PrivacyPage, ReportPage, TermsPage } from './components/LegalPages';
import { HomeView } from './screens/HomeView';
import { GamesHubView } from './screens/GamesHubView';
import { TestsHubView } from './screens/TestsHubView';
import { CoursesHubView } from './screens/CoursesHubView';
import { GroupView } from './screens/GroupView';
import { PickView } from './screens/PickView';
import { ResultView } from './screens/ResultView';
import { LoginView } from './screens/LoginView';
import { GameView } from './screens/GameView';
import { LoadingView } from './screens/LoadingView';
import { ProgView } from './screens/ProgView';
import { ParentReportView } from './screens/ParentReportView';
import { ParentCodeView } from './screens/ParentCodeView';
import { ReadTestView } from './screens/ReadTestView';
import { LbView } from './screens/LbView';
import { ChessView } from './screens/ChessView';
import { Emoji, Glyph } from "./components/Glyph";

/** Ecranele fluxului de joc (pick → joc → rezultat + ecranele de joc propriu-zise):
 *  o singură lățime de conținut, centrată vertical (vezi .game-shell). */
const GAME_SHELL_VIEWS = new Set([
  'pick',
  'game',
  'res',
  'chess',
  'dame',
  'duel',
  'challenge',
  'readtest',
]);

export function App() {
  const api = useApp();
  const {
    lang,
    toastBadge,
    setToastBadge,
    waking,
    result,
    view,
    me,
    activeGameId,
    setActiveGroupId,
    setView,
    openLogin,
    handleSpecialWin,
  } = api;
  // Poarta de acces: aceeași regulă pentru butoane și pentru URL (vezi lib/viewPolicy).
  // Fără cont peste o vedere restricționată se afișează LoginView (ca la readtest/lb).
  const canSeeView = isViewAllowed(view, Boolean(me), activeGameId);
  // P55: la schimbarea ecranului focusul nu rămâne pe un element eliminat (BODY).
  // Mutăm focusul pe <main id="continut"> ca Tab să pornească din noul ecran.
  // Nu mutăm focusul dacă e deja pe un element din pagină (ex. dialog deschis).
  const mainRef = useRef<HTMLElement>(null);
  const viewMounted = useRef(false);
  useEffect(() => {
    if (!viewMounted.current) {
      viewMounted.current = true;
      return;
    }
    const a = document.activeElement;
    if (!a || a === document.body || !document.contains(a)) {
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [view]);

  return (
    <div data-lang={lang} className="min-h-screen relative">
      {/* Legătură de salt la conținut (WCAG 2.2) — devine vizibilă la focus */}
      <a href="#continut" className="skip-link">
        {tr('Sari la conținut')}
      </a>
      {/* P19: insigna nou deblocată — confirmare temporară prin componenta Toast
          (durată limitată + închidere manuală, role=status polite, timer cu cleanup).
          Cheia pe id remontează componenta la fiecare insignă nouă → anunț o singură dată. */}
      {toastBadge && (
        <Toast
          key={toastBadge.id}
          icon={<Emoji code={toastBadge.e} size={22} />}
          msg={`${tr('✨ Insignă nouă deblocată!')} ${tr(toastBadge.n)}`}
          durationMs={4000}
          onClose={() => setToastBadge(null)}
        />
      )}

      {/* Slow server wake-up banner */}
      {waking && (
        <div className="sticky top-0 z-50 bg-[var(--h-fff3bf)] text-[var(--h-5c4a00)] border-b-2 border-[var(--h-f5c542)] text-center py-2.5 px-4 text-sm font-extrabold shadow-sm">
          {tr('⏳ Se pornește serverul… poate dura până la 30 de secunde. Te rugăm să aștepți.')}
        </div>
      )}

      <main
        ref={mainRef}
        id="continut"
        tabIndex={-1}
        className={
          view === 'home'
            ? 'landing'
            : GAME_SHELL_VIEWS.has(view)
              ? 'game-shell'
              : 'hub-shell'
        }
      >
        {/* ==================== LOADING ==================== */}
        {view === 'loading' && <LoadingView api={api} />}

        {/* ==================== HOME ==================== */}
        {view === 'home' && <HomeView api={api} />}

        {/* ==================== GAMES HUB ==================== */}
        {view === 'games' && <GamesHubView api={api} />}

        {/* ==================== TESTS HUB ==================== */}
        {view === 'tests' && <TestsHubView api={api} />}

        {/* ==================== CURSURI ==================== */}
        {view === 'cursuri' && <CoursesHubView api={api} />}

        {/* ==================== GROUP VIEW ==================== */}
        {view === 'grp' && <GroupView api={api} />}

        {/* ==================== LEVEL PICKER ==================== */}
        {view === 'pick' && canSeeView && <PickView api={api} />}

        {/* ==================== SINGLE-PLAYER GAME ==================== */}
        {view === 'game' && canSeeView && <GameView api={api} />}

        {/* ==================== RESULT SCREEN ==================== */}
        {view === 'res' && result && <ResultView api={api} />}

        {/* ==================== PROGRESS & BADGES ==================== */}
        {view === 'prog' && <ProgView api={api} />}

        {/* ==================== ZONA PĂRINTELUI (P0-4/P0-5) ==================== */}
        {view === 'parent' && <ParentReportView api={api} />}
        {view === 'parentcode' && <ParentCodeView api={api} />}
        {/* ==================== TEST DE VITEZĂ DE CITIRE ==================== */}
        {view === 'readtest' && canSeeView && <ReadTestView api={api} />}

        {/* ==================== LOGIN (sau poarta pentru vizitatori) ==================== */}
        {(view === 'login' || !canSeeView) && <LoginView api={api} />}

        {/* ==================== LEADERBOARD ==================== */}
        {view === 'lb' && canSeeView && <LbView api={api} />}

        {/* ==================== CHESS & CHECKERS ==================== */}
        {(view === 'chess' || view === 'dame') && canSeeView && <ChessView api={api} />}

        {/* ==================== DUELUL MINTII ==================== */}
        {view === 'duel' && canSeeView && (
          <DuelGame
            myName={me?.name || 'Tu'}
            onExitToOnline={() => {
              setActiveGroupId('online');
              setView('grp');
            }}
            onRequireLogin={openLogin}
            onWin={() => handleSpecialWin('duel')}
          />
        )}

        {/* ==================== PROVOCĂRI (zi + link) ==================== */}
        {view === 'challenge' && <ChallengeView api={api} />}

        {/* ==================== TERMS, PRIVACY & REPORT ==================== */}
        {view === 'terms' && (
          <TermsPage
            onBack={() => setView('home')}
            onPrivacy={() => setView('privacy')}
            onReport={() => setView('report')}
          />
        )}
        {view === 'privacy' && (
          <PrivacyPage
            onBack={() => setView('home')}
            onTerms={() => setView('terms')}
            onReport={() => setView('report')}
          />
        )}
        {view === 'report' && (
          <ReportPage
            onBack={() => setView('home')}
            onTerms={() => setView('terms')}
            onPrivacy={() => setView('privacy')}
            onReport={() => setView('report')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
