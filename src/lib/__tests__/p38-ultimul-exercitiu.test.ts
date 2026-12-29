// P38 — ultimul exercițiu: trei istorice fictive (fără date, zero real, reușită).
import { describe, it, expect } from 'vitest';
import { emptyProgress, lastExerciseOf } from '../progress';

describe('P38 — lastExerciseOf', () => {
  it('istoric gol: „n-ai jucat încă”, nu un zero', () => {
    expect(lastExerciseOf(emptyProgress())).toEqual({ kind: 'none' });
  });

  it('zero real: a jucat și are 0 pct — se diferențiază de lipsa încercărilor', () => {
    const p = emptyProgress();
    p.recent = [{ gameId: 'cal', level: 0, score: 0, stars: 0, isRecord: false, at: 1 }];
    const last = lastExerciseOf(p);
    expect(last).toMatchObject({ kind: 'played', gameId: 'cal', zero: true, score: 0 });
  });

  it('reușită: ultimul rezultat, cu record, fără a-l confunda cu cel vechi', () => {
    const p = emptyProgress();
    p.recent = [
      { gameId: 'cal', level: 2, score: 42, stars: 3, isRecord: true, at: 3 },
      { gameId: 'flash', level: 0, score: 0, stars: 0, isRecord: false, at: 2 },
    ];
    expect(lastExerciseOf(p)).toMatchObject({
      kind: 'played',
      gameId: 'cal',
      level: 2,
      score: 42,
      stars: 3,
      isRecord: true,
      zero: false,
    });
  });

  it('joc necunoscut în istoric: tratat ca lipsă, nu ca rezultat', () => {
    const p = emptyProgress();
    p.recent = [{ gameId: 'jocinexistent', level: 0, score: 5, stars: 1, isRecord: false, at: 1 }];
    expect(lastExerciseOf(p)).toEqual({ kind: 'none' });
  });
});
