import React from 'react';
import { tr } from '../lib/i18n';

function lazyScreen<C extends React.ComponentType<any>>(C: React.LazyExoticComponent<C>) {
  type Props = React.ComponentProps<C>;
  return function Screen(props: Props) {
    return (
      <React.Suspense
        fallback={<div className="p-8 text-center font-body text-sm text-[var(--h-4a5a82)]">{tr('Se încarcă…')}</div>}
      >
        <C {...props} />
      </React.Suspense>
    );
  };
}
export const SinglePlayerGame = lazyScreen(
  React.lazy(() => import('./SinglePlayerGame').then((m) => ({ default: m.SinglePlayerGame }))),
);
export const CourseMath = lazyScreen(
  React.lazy(() => import('./CourseMath').then((m) => ({ default: m.CourseMath }))),
);
export const BoardGames = lazyScreen(
  React.lazy(() => import('./BoardGames').then((m) => ({ default: m.BoardGames }))),
);
export const DuelGame = lazyScreen(React.lazy(() => import('./DuelGame').then((m) => ({ default: m.DuelGame }))));
export const ChallengeView = lazyScreen(
  React.lazy(() => import('./ChallengeView').then((m) => ({ default: m.ChallengeView }))),
);
export const LeaderboardView = lazyScreen(
  React.lazy(() => import('./LeaderboardView').then((m) => ({ default: m.LeaderboardView }))),
);
export const ProgressView = lazyScreen(
  React.lazy(() => import('./ProgressView').then((m) => ({ default: m.ProgressView }))),
);
export const ReadingTest = lazyScreen(
  React.lazy(() => import('./ReadingTest').then((m) => ({ default: m.ReadingTest }))),
);

// P75 — ecrane care nu sunt necesare la prima randare (pagina de start). Se încarcă la prima deschidere.
// HomeView, hub-urile de jocuri/teste/cursuri, LoadingView, LoginView și GameView rămân statice.
export const GroupView = lazyScreen(React.lazy(() => import('../screens/GroupView').then((m) => ({ default: m.GroupView }))));
export const PickView = lazyScreen(React.lazy(() => import('../screens/PickView').then((m) => ({ default: m.PickView }))));
export const ResultView = lazyScreen(React.lazy(() => import('../screens/ResultView').then((m) => ({ default: m.ResultView }))));
export const ProgView = lazyScreen(React.lazy(() => import('../screens/ProgView').then((m) => ({ default: m.ProgView }))));
export const ParentReportView = lazyScreen(
  React.lazy(() => import('../screens/ParentReportView').then((m) => ({ default: m.ParentReportView }))),
);
export const ParentCodeView = lazyScreen(
  React.lazy(() => import('../screens/ParentCodeView').then((m) => ({ default: m.ParentCodeView }))),
);
export const ReadTestView = lazyScreen(
  React.lazy(() => import('../screens/ReadTestView').then((m) => ({ default: m.ReadTestView }))),
);
export const LbView = lazyScreen(React.lazy(() => import('../screens/LbView').then((m) => ({ default: m.LbView }))));
export const ChessView = lazyScreen(React.lazy(() => import('../screens/ChessView').then((m) => ({ default: m.ChessView }))));
