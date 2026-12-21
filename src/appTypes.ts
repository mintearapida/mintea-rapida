import type { GameDef } from './lib/constants';
import type { BadgeDef, DailyMission, RoundMeta } from './lib/progress';

// Tipuri partajate pentru App + hook + ecrane.

export type ViewName =
  | 'loading'
  | 'home'
  | 'grp'
  | 'pick'
  | 'game'
  | 'res'
  | 'lb'
  | 'prog'
  | 'login'
  | 'parent'
  | 'parentcode'
  | 'terms'
  | 'privacy'
  | 'report'
  | 'chess'
  | 'dame'
  | 'duel'
  | 'challenge'
  | 'readtest'
  | 'tests'
  | 'games'
  | 'cursuri';

export interface ResultState {
  game: GameDef;
  level: number;
  score: number;
  oldBest: number;
  newBest: number;
  stars: 0 | 1 | 2 | 3;
  isRecord: boolean;
  message: string;
  meta: RoundMeta;
  newBadges: BadgeDef[];
  completedMissions: DailyMission[];
}

export interface ScoreRow {
  game: string;
  level: number;
  score: number;
  weekly?: boolean;
}
