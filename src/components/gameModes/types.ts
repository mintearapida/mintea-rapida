// Tipul comun al motoarelor de joc (mutat din SinglePlayerGame.tsx).

export interface EngineCtx {
  lv: number;
  isTimedOver: () => boolean;
  isPaused: () => boolean;
  setProgress: (pct: number | null, label?: string) => void;
  setScoreDirect: (n: number, burst?: string) => void;
  noteResult: (ok: boolean) => void;
  hit: (base?: number, comboBonus?: number) => number;
  miss: (penalty?: number) => number;
  getScore: () => number;
  finish: (finalScore?: number) => void;
}
