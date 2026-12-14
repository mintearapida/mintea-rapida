

import type { AppApi } from '../useApp';
import { ReadingTest } from '../components/lazyScreens';

export function ReadTestView({ api }: { api: AppApi }) {
  const {
    handleReadingResult,
    me,
    setView,
  } = api;
  if (!me) return null;
  return (
          <ReadingTest
            userId={me.id}
            onBack={() => setView('tests')}
            onResult={handleReadingResult}
          />
  );
}
