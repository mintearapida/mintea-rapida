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
