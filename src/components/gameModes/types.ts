// Tipul comun al motoarelor de joc (mutat din SinglePlayerGame.tsx).

export interface EngineCtx {
  lv: number;
  isTimedOver: () => boolean;
  isPaused: () => boolean;
  /** Milisecunde de joc efectiv (fără pauze) de la începutul rundei. */
  activeElapsed: () => number;
  setProgress: (pct: number | null, label?: string) => void;
  setScoreDirect: (n: number, burst?: string) => void;
  noteResult: (ok: boolean, item?: string) => void;
  hit: (base?: number, comboBonus?: number) => number;
  miss: (penalty?: number, item?: string) => number;
  getScore: () => number;
  finish: (finalScore?: number) => void;
}
