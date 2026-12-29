import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLang, tr } from '../lib/i18n';
import { ArrowLeft, Bot, BookOpen, Clock, Globe, Lightbulb, Undo2 } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { RichText } from './RichText';
import {
  CHS,
  CHT,
  chBotLevel,
  chFenOf,
  chIX,
  chLegal,
  chMake,
  chMaterial,
  chMoveLabel,
  chParse,
  chessTapDecision,
  chPseudo,
  chSQ,
  chStatus,
  type BotDifficulty,
  type ChessMove,
  type ChessState,
  type Color,
} from '../lib/chess';
import { CHT_RU, DKT_RU } from '../lib/contentRu';
import {
  DKS,
  DKT,
  dkBotLevel,
  dkCounts,
  dkFenOf,
  dkMake,
  dkMoveLabel,
  dkMoves,
  dkParse,
  dkSQ,
  dkStatus,
  dkW,
  type CheckersMove,
  type CheckersState,
} from '../lib/checkers';
import { net, sb } from '../lib/supabase';
import { sfx } from '../lib/sound';
import { CheckerDisc, ChessPieceSvg, ConfettiBurst } from './Mascot';
import { Emoji, Glyph } from "./Glyph";
import { ActivityCard } from './ActivityCard';
import { ModalDialog } from './ModalDialog';

export type BoardKind = 'chess' | 'checkers';
type SubScreen = 'menu' | 'tut' | 'botmenu' | 'play';
type DialogKind = null | 'promo' | 'leavebot' | 'leave' | 'wait' | 'declined' | 'offer';

/**
 * P17: numele accesibil al dialogului = titlul existent (chei RO/RU deja în
 * dicționar — fără texte noi de tradus).
 */
function dlgLabel(d: DialogKind, oppName: string): string {
  switch (d) {
    case 'promo':
      return tr('Alege piesa 👑');
    case 'leavebot':
      return tr('Ieși din joc?');
    case 'leave':
      return tr('Ce vrei să faci?');
    case 'wait':
      return tr('Ai propus remiză');
    case 'declined':
      return tr('Remiza a fost refuzată');
    case 'offer':
      return `${oppName || tr('Adversarul')} ${tr('propune remiză')}`;
    default:
      return '';
  }
}

/**
 * P17: dialogurile de confirmare se închid prin „Escape" cu acțiunea neutră
 * existentă („Continuă jocul”). Excepții: „promo” (alegerea piesei la
 * promovare) și „offer” (răspunsul la remiză) — acolo închiderea ar modifica
 * logica jocului, deci „Escape" NU le închide (decizie asumată).
 */
export function dlgEscapeNeutral(d: DialogKind): boolean {
  return d !== null && d !== 'promo' && d !== 'offer';
}

interface OnlinePayload {
  id?: string;
  status: 'waiting' | 'playing' | 'active' | 'finished';
  color?: Color;
  white_name?: string;
  black_name?: string;
  fen?: string;
  last_move?: string | null;
  seconds_left?: number;
  draw_offer?: 'me' | 'opp' | null;
  draw_tried_me?: boolean;
  result?: 'white' | 'black' | 'draw';
  reason?: string;
}

interface GameOverInfo {
  result: 'white' | 'black' | 'draw';
  reason: string;
}

interface BoardRenderProps {
  kind: BoardKind;
  board: string[];
  flip?: boolean;
  mini?: boolean;
  sel?: number;
  hl?: Set<number>;
  caps?: Set<number>;
  last?: number[] | null;
  hint?: number[] | null;
  chk?: number;
  onTap?: (idx: number) => void;
}

const BoardGrid: React.FC<BoardRenderProps> = ({
  kind,
  board,
  flip = false,
  mini = false,
  sel = -1,
  hl,
  caps,
  last,
  hint,
  chk = -1,
  onTap,
}) => (
  <div className={`board-wrap ${mini ? 'is-mini' : ''}`}>
    {Array.from({ length: 64 }, (_, v) => {
      const i = flip ? 63 - v : v;
      const r = i >> 3;
      const f = i & 7;
      const p = board[i];
      const isDark = (r + f) % 2 === 1;
      const isSel = sel === i;
      const isLast = Boolean(last && last.includes(i));
      const isHint = Boolean(hint && hint.includes(i));
      const isChk = chk === i;
      const isHl = Boolean(hl && hl.has(i));
      const isCapRing = Boolean(caps && caps.has(i));

      return (
        <button
          key={v}
          type="button"
          onClick={onTap ? () => onTap(i) : undefined}
          disabled={!onTap}
          className={`board-sq ${isDark ? 'sq-dark' : 'sq-light'}${isSel ? ' sq-sel' : ''}${
            isLast ? ' sq-last' : ''
          }${isHint ? ' sq-hint' : ''}${isChk ? ' sq-check' : ''}`}
          aria-label={[
            chSQ(i),
            isSel ? tr('piesă selectată') : '',
            isHl ? tr('destinație legală') : '',
            isLast ? tr('ultima mutare') : '',
          ]
            .filter(Boolean)
            .join(', ')}
        >
          {v % 8 === 0 && (
            <span
              className={`absolute top-0.5 left-1 font-sans font-bold leading-none pointer-events-none opacity-75 ${
                mini ? 'text-[8px]' : 'text-[10px]'
              } text-[var(--h-7c502b)]}`}
            >
              {8 - r}
            </span>
          )}
          {v > 55 && (
            <span
              className={`absolute bottom-0.5 right-1 font-sans font-bold leading-none pointer-events-none opacity-75 ${
                mini ? 'text-[8px]' : 'text-[10px]'
              } text-[var(--h-7c502b)]}`}
            >
              {'abcdefgh'[f]}
            </span>
          )}

          {p &&
            (kind === 'chess' ? (
              <ChessPieceSvg piece={p} />
            ) : (
              <CheckerDisc isWhite={dkW(p)} isKing={p === 'K' || p === 'k'} />
            ))}

          {kind === 'chess' && isHl && (
            <span
              className={
                p
                  ? 'absolute inset-[3px] rounded-full border-[3.5px] border-[var(--h-ff4757)]/85 pointer-events-none'
                  : 'absolute w-[30%] h-[30%] rounded-full bg-[var(--h-24b55c)]/80 pointer-events-none shadow-sm'
              }
            />
          )}

          {kind === 'checkers' && isHl && (
            <span className="absolute w-[30%] h-[30%] rounded-full bg-[var(--h-24b55c)]/85 pointer-events-none shadow-sm" />
          )}
          {kind === 'checkers' && isCapRing && (
            <span className="absolute inset-[3px] rounded-full border-[3.5px] border-[var(--h-ff4757)]/90 pointer-events-none" />
          )}
        </button>
      );
    })}
  </div>
);

interface BoardGamesProps {
  kind: BoardKind;
  onExitToOnline: () => void;
  onRequireLogin: (msg: string) => void;
  onWin?: () => void;
}

const BOT_DIFFS: Array<{ id: BotDifficulty; e: string; n: string; desc: string }> = [
  { id: 'easy', e: '🐣', n: 'Începător', desc: 'blând, perfect de exersat' },
  { id: 'normal', e: '🤖', n: 'Simplu', desc: 'echilibrat' },
  { id: 'smart', e: '🦉', n: 'Isteț', desc: 'se gândește 2 mutări înainte' },
];

interface BotSnapshot {
  chess?: ChessState;
  dk?: CheckersState;
  lastSq: number[] | null;
  moveLog: string[];
}

export const BoardGames: React.FC<BoardGamesProps> = ({
  kind,
  onExitToOnline,
  onRequireLogin,
  onWin,
}) => {
  const isChess = kind === 'chess';
  const title = isChess ? tr('Șah') : tr('Dame');

  const [screen, setScreen] = useState<SubScreen>('menu');
  const [mode, setMode] = useState<'bot' | 'on'>('bot');
  const [botDiff, setBotDiff] = useState<BotDifficulty>('normal');
  const [phase, setPhase] = useState<'wait' | 'play'>('play');
  const [myColor, setMyColor] = useState<Color>('w');
  const [oppName, setOppName] = useState('');

  const [chessState, setChessState] = useState<ChessState>(() => chParse(CHS));
  const [dkState, setDkState] = useState<CheckersState>(() => dkParse(DKS));
  const [botHistory, setBotHistory] = useState<BotSnapshot[]>([]);
  const [moveLog, setMoveLog] = useState<string[]>([]);
  const [hintSq, setHintSq] = useState<number[] | null>(null);

  const [sel, setSel] = useState<number>(-1);
  const [hl, setHl] = useState<Set<number>>(new Set());
  const [pre, setPre] = useState<number[]>([]);
  const [lastSq, setLastSq] = useState<number[] | null>(null);
  const [dlg, setDlg] = useState<DialogKind>(null);
  const [promoSq, setPromoSq] = useState<{ f: number; t: number } | null>(null);
  const [note, setNote] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const onWinRef = useRef(onWin);
  useEffect(() => {
    onWinRef.current = onWin;
  }, [onWin]);

  const [onlineView, setOnlineView] = useState<OnlinePayload | null>(null);
  const [leftSec, setLeftSec] = useState<number>(300);
  const [t0, setT0] = useState<number>(() => Date.now());
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // Refs for clean async polling & cancellation
  const sessionIdRef = useRef(0);
  const gameIdRef = useRef<string | null>(null);
  const phaseRef = useRef<'wait' | 'play'>('wait');
  const busyRef = useRef(false);
  const pendDrawRef = useRef(false);
  const dlgRef = useRef<DialogKind>(null);
  const contBtnRef = useRef<HTMLButtonElement>(null);
  const fen0Ref = useRef<string>('');
  const failRef = useRef(0);
  const endSoundPlayedRef = useRef(false);

  useEffect(() => {
    dlgRef.current = dlg;
  }, [dlg]);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  // Reset când se comută între șah și dame: părintele (ChessView) remontează
  // componenta cu key={kind} — starea pornește curată, fără efect de reset.

  // Cleanup on unmount (obiectul ref e stabil — evităm citirea ref.current în cleanup)
  useEffect(() => {
    const ref = sessionIdRef;
    return () => {
      ref.current++;
    };
  }, []);

  // Online clock ticker
  useEffect(() => {
    if (screen !== 'play' || mode !== 'on' || phase !== 'play') return;
    const iv = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [screen, mode, phase]);

  // P48: Escape anulează selecția piesei (tastatură), fără efect când nu e nimic selectat
  // sau când e deschis un dialog (dialogurile au propriul Escape).
  useEffect(() => {
    if (!isChess || sel < 0 || dlg) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSel(-1);
        setHl(new Set());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isChess, sel, dlg]);

  // Derived legal moves, status, game over
  const chessLegal = useMemo(
    () => (isChess ? chLegal(chessState) : []),
    [isChess, chessState]
  );
  const chessSt = useMemo(
    () => (isChess ? chStatus(chessState, chessLegal) : 'ok'),
    [isChess, chessState, chessLegal]
  );

  const dkLegal = useMemo(
    () => (!isChess ? dkMoves(dkState) : []),
    [isChess, dkState]
  );
  const dkSt = useMemo(
    () => (!isChess ? dkStatus(dkState, dkLegal) : 'ok'),
    [isChess, dkState, dkLegal]
  );

  const currentTurn: Color = isChess ? chessState.t : dkState.t;

  const gameOver: GameOverInfo | null = useMemo(() => {
    if (mode === 'on') {
      if (onlineView && onlineView.status === 'finished' && onlineView.result) {
        return {
          result: onlineView.result,
          reason: onlineView.reason || '',
        };
      }
      return null;
    }
    if (isChess) {
      if (chessSt === 'mate') {
        return { result: chessState.t === 'w' ? 'black' : 'white', reason: 'mate' };
      }
      if (chessSt === 'stalemate' || chessSt === 'draw') {
        return { result: 'draw', reason: chessSt };
      }
      return null;
    } else {
      if (dkSt === 'lost') {
        return { result: dkState.t === 'w' ? 'black' : 'white', reason: 'win' };
      }
      if (dkSt === 'draw') {
        return { result: 'draw', reason: 'draw' };
      }
      return null;
    }
  }, [mode, onlineView, isChess, chessSt, chessState.t, dkSt, dkState.t]);

  const didWin = Boolean(
    gameOver &&
      ((gameOver.result === 'white' && myColor === 'w') ||
        (gameOver.result === 'black' && myColor === 'b'))
  );

  useEffect(() => {
    if (gameOver && screen === 'play' && !endSoundPlayedRef.current) {
      endSoundPlayedRef.current = true;
      if (didWin) {
        sfx.record();
        onWinRef.current?.();
      } else {
        sfx.finish();
      }
    }
    if (!gameOver) {
      endSoundPlayedRef.current = false;
    }
  }, [gameOver, didWin, screen]);

  const triggerBotTurn = useCallback(
    (sid: number, state: ChessState | CheckersState, botColor: Color, diff: BotDifficulty) => {
      setTimeout(() => {
        if (sessionIdRef.current !== sid) return;
        if (isChess) {
          const cs = state as ChessState;
          if (cs.t !== botColor) return;
          const m = chBotLevel(cs, diff);
          if (!m) return;
          const isCap = Boolean(cs.b[m.t] || m.ep);
          const lbl = chMoveLabel(cs, m);
          setChessState(chMake(cs, m));
          setLastSq([m.f, m.t]);
          setMoveLog((prev) => [...prev, lbl]);
          if (isCap) sfx.capture();
          else sfx.move();
        } else {
          const ds = state as CheckersState;
          if (ds.t !== botColor) return;
          const m = dkBotLevel(ds, diff);
          if (!m) return;
          const lbl = dkMoveLabel(m);
          setDkState(dkMake(ds, m));
          setLastSq([m.path[0], m.path[m.path.length - 1]]);
          setMoveLog((prev) => [...prev, lbl]);
          if (m.caps.length) sfx.capture();
          else sfx.move();
        }
      }, diff === 'smart' ? 520 : 620);
    },
    [isChess]
  );

  const startBotGame = (col: Color) => {
    sfx.tap();
    const sid = ++sessionIdRef.current;
    const diffInfo = BOT_DIFFS.find((d) => d.id === botDiff) || BOT_DIFFS[1];
    setMode('bot');
    setPhase('play');
    phaseRef.current = 'play';
    setMyColor(col);
    setOppName(`${tr('Robot')} · ${tr(diffInfo.n)}`);
    setSel(-1);
    setHl(new Set());
    setPre([]);
    setLastSq(null);
    setHintSq(null);
    setBotHistory([]);
    setMoveLog([]);
    setDlg(null);
    setNote('');
    setOnlineView(null);
    endSoundPlayedRef.current = false;

    if (isChess) {
      const init = chParse(CHS);
      setChessState(init);
      setScreen('play');
      if (col === 'b') triggerBotTurn(sid, init, 'w', botDiff);
    } else {
      const init = dkParse(DKS);
      setDkState(init);
      setScreen('play');
      if (col === 'b') triggerBotTurn(sid, init, 'w', botDiff);
    }
  };

  const handleUndoBot = () => {
    if (mode !== 'bot' || botHistory.length === 0 || currentTurn !== myColor) return;
    sfx.tap();
    const snap = botHistory[botHistory.length - 1];
    setBotHistory((prev) => prev.slice(0, -1));
    if (isChess && snap.chess) setChessState(snap.chess);
    if (!isChess && snap.dk) setDkState(snap.dk);
    setLastSq(snap.lastSq);
    setMoveLog(snap.moveLog);
    setSel(-1);
    setHl(new Set());
    setPre([]);
    setHintSq(null);
  };

  const handleHintBot = () => {
    if (mode !== 'bot' || gameOver || currentTurn !== myColor) return;
    sfx.tap();
    if (isChess) {
      const m = chBotLevel(chessState, 'smart');
      if (m) {
        setHintSq([m.f, m.t]);
        setSel(m.f);
        setHl(new Set(chessLegal.filter((x) => x.f === m.f).map((x) => x.t)));
      }
    } else {
      const m = dkBotLevel(dkState, 'smart');
      if (m) {
        setHintSq([m.path[0], m.path[1]]);
        setPre([m.path[0]]);
        setSel(m.path[0]);
        setHl(new Set(dkLegal.filter((x) => x.path[0] === m.path[0]).map((x) => x.path[1])));
      }
    }
  };

  const syncOnline = useCallback(
    (sid: number, v: OnlinePayload | null) => {
      if (sessionIdRef.current !== sid || !v) return;
      setOnlineView(v);
      if (v.id) gameIdRef.current = v.id;

      if (v.status === 'waiting') {
        phaseRef.current = 'wait';
        setPhase('wait');
        return;
      }

      const wasPlay = phaseRef.current === 'play';
      phaseRef.current = 'play';
      setPhase('play');

      const col: Color = v.color || 'w';
      setMyColor(col);
      setOppName((col === 'w' ? v.black_name : v.white_name) || 'Adversar');

      if (v.fen) {
        const fenChanged = fen0Ref.current !== v.fen || !wasPlay;
        if (fenChanged) {
          if (wasPlay && fen0Ref.current) sfx.move();
          fen0Ref.current = v.fen;
          setSel(-1);
          setHl(new Set());
          setPre([]);
          if (isChess) setChessState(chParse(v.fen));
          else setDkState(dkParse(v.fen));
        }
      }

      if (v.last_move) {
        if (isChess) {
          setLastSq([chIX(v.last_move.slice(0, 2)), chIX(v.last_move.slice(2, 4))]);
        } else {
          const matches = v.last_move.match(/[a-h][1-8]/g);
          if (matches && matches.length >= 2) {
            setLastSq([chIX(matches[0]), chIX(matches[matches.length - 1])]);
          }
        }
      } else {
        setLastSq(null);
      }

      setLeftSec(v.seconds_left ?? 300);
      setT0(Date.now());
      setNowTick(Date.now());
      setNote('');

      if (v.status === 'finished') {
        setDlg(null);
        pendDrawRef.current = false;
      } else {
        if (v.draw_offer === 'opp') {
          setDlg('offer');
        } else {
          if (dlgRef.current === 'offer') setDlg(null);
          if (pendDrawRef.current && v.draw_offer !== 'me') {
            if (dlgRef.current === 'wait') setDlg('declined');
            else setNote(tr('Adversarul a refuzat remiza.'));
          }
        }
        pendDrawRef.current = v.draw_offer === 'me';
      }
    },
    [isChess]
  );

  const startOnline = () => {
    sfx.tap();
    if (!sb) {
      onRequireLogin(tr('Serviciul nu răspunde acum. Încearcă din nou puțin mai târziu.'));
      return;
    }
    const sid = ++sessionIdRef.current;
    gameIdRef.current = null;
    phaseRef.current = 'wait';
    fen0Ref.current = '';
    failRef.current = 0;
    pendDrawRef.current = false;
    busyRef.current = false;
    endSoundPlayedRef.current = false;

    setMode('on');
    setPhase('wait');
    setOnlineView(null);
    setSel(-1);
    setHl(new Set());
    setPre([]);
    setLastSq(null);
    setHintSq(null);
    setBotHistory([]);
    setMoveLog([]);
    setDlg(null);
    setNote('');
    setBusy(false);
    setScreen('play');

    const pollMs = (window as unknown as { __chp?: number }).__chp || 2000;

    const loop = async () => {
      if (sessionIdRef.current !== sid) return;
      if (!busyRef.current && sb) {
        try {
          const playing = phaseRef.current === 'play' && gameIdRef.current;
          const res = playing
            ? await sb.rpc('bg_get', { gid: gameIdRef.current })
            : await sb.rpc('bg_join', { k: kind });
          if (sessionIdRef.current !== sid) return;
          if (res.error) throw res.error;
          failRef.current = 0;
          syncOnline(sid, res.data as OnlinePayload);
        } catch {
          if (sessionIdRef.current !== sid) return;
          failRef.current++;
          if (failRef.current === 4 && phaseRef.current === 'play') {
            setNote(tr('Conexiune slabă…'));
          }
        }
      }
      if (sessionIdRef.current === sid) {
        setTimeout(loop, pollMs);
      }
    };
    loop();
  };

  const cancelOnline = async () => {
    sfx.tap();
    const gid = gameIdRef.current;
    const wasWait = phaseRef.current !== 'play';
    sessionIdRef.current++;
    gameIdRef.current = null;
    if (gid && wasWait && sb) {
      try {
        await sb.rpc('bg_cancel', { gid });
      } catch {
        // ignore cancel failure
      }
    }
    setScreen('menu');
  };

  const playChessMove = async (m: ChessMove) => {
    const prev = chessState;
    const next = chMake(prev, m);
    const isCap = Boolean(prev.b[m.t] || m.ep);
    const lbl = chMoveLabel(prev, m);
    if (mode === 'bot') {
      setBotHistory((h) => [...h, { chess: prev, lastSq, moveLog }]);
      setMoveLog((log) => [...log, lbl]);
    }
    setChessState(next);
    setLastSq([m.f, m.t]);
    setHintSq(null);
    setSel(-1);
    setHl(new Set());
    if (isCap) sfx.capture();
    else sfx.move();

    if (mode === 'bot') {
      const st = chStatus(next);
      if (st === 'ok' || st === 'check') {
        triggerBotTurn(sessionIdRef.current, next, myColor === 'w' ? 'b' : 'w', botDiff);
      }
      return;
    }

    if (!sb || !gameIdRef.current) return;
    const sid = sessionIdRef.current;
    setBusy(true);
    busyRef.current = true;
    const st = chStatus(next);
    const outcome =
      st === 'mate' ? 'mate' : st === 'stalemate' ? 'stalemate' : st === 'draw' ? 'draw' : null;
    try {
      const uci = chSQ(m.f) + chSQ(m.t) + (m.pr || '');
      const res = await net(
        sb.rpc('bg_move', {
          gid: gameIdRef.current,
          uci,
          new_fen: chFenOf(next),
          outcome,
        })
      );
      if (res.error) throw res.error;
      setBusy(false);
      busyRef.current = false;
      fen0Ref.current = chFenOf(next);
      syncOnline(sid, res.data as OnlinePayload);
    } catch {
      setBusy(false);
      busyRef.current = false;
      setChessState(prev);
      setNote(tr('Mutarea nu a fost trimisă. Se resincronizează…'));
    }
  };

  const playCheckersMove = async (m: CheckersMove) => {
    const prev = dkState;
    const next = dkMake(prev, m);
    const lbl = dkMoveLabel(m);
    if (mode === 'bot') {
      setBotHistory((h) => [...h, { dk: prev, lastSq, moveLog }]);
      setMoveLog((log) => [...log, lbl]);
    }
    setDkState(next);
    setLastSq([m.path[0], m.path[m.path.length - 1]]);
    setHintSq(null);
    setSel(-1);
    setHl(new Set());
    setPre([]);
    if (m.caps.length) sfx.capture();
    else sfx.move();

    if (mode === 'bot') {
      const st = dkStatus(next);
      if (st === 'ok' || st === 'cap') {
        triggerBotTurn(sessionIdRef.current, next, myColor === 'w' ? 'b' : 'w', botDiff);
      }
      return;
    }

    if (!sb || !gameIdRef.current) return;
    const sid = sessionIdRef.current;
    setBusy(true);
    busyRef.current = true;
    const st = dkStatus(next);
    const outcome = st === 'lost' ? 'win' : st === 'draw' ? 'draw' : null;
    try {
      const uci = m.path.map(dkSQ).join('');
      const res = await net(
        sb.rpc('bg_move', {
          gid: gameIdRef.current,
          uci,
          new_fen: dkFenOf(next),
          outcome,
        })
      );
      if (res.error) throw res.error;
      setBusy(false);
      busyRef.current = false;
      fen0Ref.current = dkFenOf(next);
      syncOnline(sid, res.data as OnlinePayload);
    } catch {
      setBusy(false);
      busyRef.current = false;
      setDkState(prev);
      setNote(tr('Mutarea nu a fost trimisă. Se resincronizează…'));
    }
  };

  const handleSquareTap = (i: number) => {
    if (gameOver || dlg || busy || currentTurn !== myColor) return;

    if (isChess) {
      const p = chessState.b[i];
      const own = Boolean(p && (p === p.toUpperCase()) === (myColor === 'w'));
      // P48: decizia e în chessTapDecision (lib/chess.ts) — tap și tastatură identice
      const d = chessTapDecision(chessLegal, sel, i, own);
      if (d.kind === 'move') {
        playChessMove(d.move);
      } else if (d.kind === 'promo') {
        sfx.tap();
        setPromoSq({ f: sel, t: i });
        setDlg('promo');
      } else if (d.kind === 'select') {
        sfx.tap();
        setSel(i);
        setHl(new Set(chessLegal.filter((m) => m.f === i).map((m) => m.t)));
      } else {
        setSel(-1);
        setHl(new Set());
      }
    } else {
      const p = dkState.b[i];
      const own = Boolean(p && dkW(p) === (myColor === 'w'));

      const advance = (np: number[]) => {
        const c = dkLegal.filter((m) => np.every((x, k) => m.path[k] === x));
        if (!c.length) return false;
        const exact = c.find((m) => m.path.length === np.length);
        if (exact) {
          playCheckersMove(exact);
          return true;
        }
        sfx.tap();
        setPre(np);
        setSel(np[0]);
        setHl(new Set(c.map((m) => m.path[np.length])));
        return true;
      };

      if (pre.length && hl.has(i)) {
        if (advance([...pre, i])) return;
      }
      if (own && (pre.length < 2 || i === pre[0])) {
        const c = dkLegal.filter((m) => m.path[0] === i);
        if (c.length) {
          sfx.tap();
          setPre([i]);
          setSel(i);
          setHl(new Set(c.map((m) => m.path[1])));
          return;
        }
      }
      setPre([]);
      setSel(-1);
      setHl(new Set());
    }
  };

  const handleDialogAction = async (act: string) => {
    sfx.tap();
    if (act === 'cont') {
      setDlg(null);
      return;
    }
    if (act === 'menu') {
      sessionIdRef.current++;
      setDlg(null);
      setScreen('menu');
      return;
    }
    if (act.startsWith('pr_') && promoSq) {
      const pr = act.slice(3);
      setDlg(null);
      const m = chessLegal.find((x) => x.f === promoSq.f && x.t === promoSq.t && x.pr === pr);
      setPromoSq(null);
      if (m) playChessMove(m);
      return;
    }
    if (!sb || !gameIdRef.current) return;
    const map: Record<string, [string, Record<string, unknown>]> = {
      resign: ['bg_resign', { gid: gameIdRef.current }],
      offer: ['bg_draw', { gid: gameIdRef.current, act: 'offer' }],
      accept: ['bg_draw', { gid: gameIdRef.current, act: 'accept' }],
      decline: ['bg_draw', { gid: gameIdRef.current, act: 'decline' }],
    };
    const fn = map[act];
    if (!fn) return;
    setDlg(act === 'offer' ? 'wait' : null);
    if (act === 'offer') pendDrawRef.current = true;
    const sid = sessionIdRef.current;
    try {
      const res = await net(sb.rpc(fn[0], fn[1]));
      if (res.error) throw res.error;
      syncOnline(sid, res.data as OnlinePayload);
    } catch {
      setNote(tr('Mutarea nu a ajuns. Verifică internetul și încearcă din nou.'));
    }
  };

  const handleBackInPlay = () => {
    sfx.tap();
    if (mode === 'bot') {
      if (gameOver) {
        sessionIdRef.current++;
        setScreen('menu');
      } else {
        setDlg('leavebot');
      }
      return;
    }
    if (phase !== 'play') {
      cancelOnline();
      return;
    }
    if (gameOver) {
      sessionIdRef.current++;
      setScreen('menu');
      return;
    }
    setDlg('leave');
  };

  // ---------- MENU ----------
  if (screen === 'menu') {
    return (
      <div className="anim-fade-up max-w-[960px] mx-auto">
        <header className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={() => {
              sfx.tap();
              onExitToOnline();
            }}
            aria-label={tr('Înapoi')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-extrabold text-[var(--h-253358)] m-0">
            {isChess ? <Glyph name="chess" size={22} /> : <Glyph name="checker" size={22} />} {title}
          </h1>
          <ThemeToggle />
        </header>

        <div className="bg-card/85 rounded-3xl p-4 mb-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-[#f6e3bf] border-2 border-[#c7935e] flex items-center justify-center shrink-0">
            {isChess ? (
              <ChessPieceSvg piece="N" className="w-11 h-11" />
            ) : (
              <CheckerDisc isWhite={false} isKing />
            )}
          </div>
          <p className="font-body text-sm text-[var(--h-3c4c73)] m-0">
            {isChess
              ? tr('Învață mutările pieselor, antrenează-te contra calculatorului sau provoacă un prieten online!')
              : tr('Capturi obligatorii, capturi în lanț și dame zburătoare! Alege cum vrei să joci.')}
          </p>
        </div>

        <div className="space-y-3">
          <ActivityCard
            className="toy-btn level-btn"
            style={{ '--lv-bg': 'var(--h-ffe470)', '--lv-lip': 'var(--h-dfb930)' } as React.CSSProperties}
            onClick={() => {
              sfx.tap();
              setScreen('tut');
            }}
            art={
              <span className="w-11 h-11 rounded-2xl bg-card/70 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-[var(--h-253358)]" />
              </span>
            }
            title={tr('Tutorial')}
            titleClassName="block text-xl leading-tight"
            description={isChess ? tr('14 lecții ilustrate · reguli și piese') : tr('8 lecții ilustrate · reguli și capturi')}
            descriptionClassName="font-body text-xs opacity-80"
            bodyClassName="ml-3 flex-1 text-left"
            trailing={
              <span className="text-xs font-extrabold bg-card/70 px-3 py-1 rounded-full">
                {tr('Învață')}
              </span>
            }
          />

          <ActivityCard
            className="toy-btn level-btn"
            style={{ '--lv-bg': 'var(--h-83eba6)', '--lv-lip': 'var(--h-46bc70)' } as React.CSSProperties}
            onClick={() => {
              sfx.tap();
              setScreen('botmenu');
            }}
            art={
              <span className="w-11 h-11 rounded-2xl bg-card/70 flex items-center justify-center">
                <Bot className="w-6 h-6 text-[var(--h-253358)]" />
              </span>
            }
            title={tr('Contra calculatorului')}
            titleClassName="block text-xl leading-tight"
            description={tr('Joc simplu, fără limită de timp')}
            descriptionClassName="font-body text-xs opacity-80"
            bodyClassName="ml-3 flex-1 text-left"
            trailing={
              <span className="text-xs font-extrabold bg-card/70 px-3 py-1 rounded-full">
                {tr('Robot')}
              </span>
            }
          />

          <ActivityCard
            className="toy-btn toy-start"
            onClick={startOnline}
            art={
              <span className="w-11 h-11 rounded-2xl bg-card/70 flex items-center justify-center">
                <Globe className="w-6 h-6 text-[var(--h-253358)]" />
              </span>
            }
            title={tr('Joc online')}
            titleClassName="block text-xl leading-tight"
            description={tr('Contra unui jucător · 5 min / mutare')}
            descriptionClassName="font-body text-xs opacity-80"
            bodyClassName="ml-3 flex-1 text-left"
            trailing={
              <span className="text-xs font-extrabold bg-card/70 px-3 py-1 rounded-full">
                {tr('Live')}
              </span>
            }
          />
        </div>
      </div>
    );
  }

  // ---------- TUTORIAL ----------
  if (screen === 'tut') {
    const ru = getLang() === 'ru';
    const chItems = ru ? CHT.map((it, i) => (CHT_RU[i] ? { ...it, ...CHT_RU[i] } : it)) : CHT;
    const dkItems = ru ? DKT.map((it, i) => (DKT_RU[i] ? { ...it, ...DKT_RU[i] } : it)) : DKT;
    return (
      <div className="anim-fade-up pb-6">
        <header className="flex items-center justify-between gap-2 mb-4 sticky top-2 z-10 bg-[var(--h-fff6df)]/90 backdrop-blur rounded-2xl p-1.5 border border-[var(--h-bfe2f5)]">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={() => {
              sfx.tap();
              setScreen('menu');
            }}
            aria-label={tr('Înapoi')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-extrabold text-[var(--h-253358)] m-0">{tr('📖 Tutorial')} {title}</h1>
          <ThemeToggle />
        </header>

        <div className="space-y-4">
          {isChess
            ? chItems.map((item, idx) => {
                const parsed = item.f ? chParse(item.f) : null;
                const sqIdx = item.s ? chIX(item.s) : -1;
                const hlSet = parsed
                  ? new Set(
                      item.hl !== undefined
                        ? item.hl.map(chIX)
                        : chPseudo(parsed)
                            .filter((m) => m.f === sqIdx)
                            .map((m) => m.t)
                    )
                  : undefined;
                return (
                  <article
                    key={idx}
                    className="bg-card/95 rounded-3xl p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)]"
                  >
                    <h2 className="text-lg font-extrabold text-[var(--h-253358)] mb-1.5">{item.h}</h2>
                    <p className="font-body text-[14.5px] leading-relaxed text-[var(--h-433769)] m-0">
                      <RichText text={item.t} />
                    </p>
                    {parsed && (
                      <div className="mt-3">
                        <BoardGrid
                          kind="chess"
                          board={parsed.b}
                          mini
                          sel={sqIdx}
                          hl={hlSet}
                          chk={item.k ? chIX(item.k) : -1}
                        />
                      </div>
                    )}
                  </article>
                );
              })
            : dkItems.map((item, idx) => {
                const parsed = item.f ? dkParse(item.f) : null;
                const sqIdx = item.s ? chIX(item.s) : -1;
                const moves = parsed ? dkMoves(parsed).filter((m) => m.path[0] === sqIdx) : [];
                return (
                  <article
                    key={idx}
                    className="bg-card/95 rounded-3xl p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)]"
                  >
                    <h2 className="text-lg font-extrabold text-[var(--h-253358)] mb-1.5">{item.h}</h2>
                    <p className="font-body text-[14.5px] leading-relaxed text-[var(--h-433769)] m-0">
                      <RichText text={item.t} />
                    </p>
                    {parsed && (
                      <div className="mt-3">
                        <BoardGrid
                          kind="checkers"
                          board={parsed.b}
                          mini
                          sel={sqIdx}
                          hl={new Set(moves.map((m) => m.path[m.path.length - 1]))}
                          caps={new Set(moves.flatMap((m) => m.caps))}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
        </div>

        <button
          type="button"
          className="toy-btn toy-pri w-full mt-5"
          onClick={() => {
            sfx.tap();
            setScreen('menu');
          }}
        >
          {tr('Gata, hai să jucăm! 🚀')}
        </button>
      </div>
    );
  }

  // ---------- BOT COLOR MENU ----------
  if (screen === 'botmenu') {
    return (
      <div className="anim-fade-up max-w-[960px] mx-auto">
        <header className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={() => {
              sfx.tap();
              setScreen('menu');
            }}
            aria-label={tr('Înapoi')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('🤖 Contra calculatorului')}</h1>
          <ThemeToggle />
        </header>

        <div className="bg-card/95 rounded-3xl p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] mb-4">
          <p className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] text-center mb-2">
            {tr('1. Alege puterea robotului')}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {BOT_DIFFS.map((d) => {
              const active = botDiff === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setBotDiff(d.id);
                  }}
                  className={`toy-btn rounded-2xl py-2.5 px-2 text-center border-2 ${
                    active
                      ? 'bg-[var(--h-e23b48)] text-white border-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-c9386b)]'
                      : 'bg-[var(--h-f6fbff)] text-[var(--h-253358)] border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)]'
                  }`}
                >
                  <span className="leading-none block mb-1"><Emoji code={d.e} size={22} /></span>
                  <span className="text-xs font-extrabold block">{tr(d.n)}</span>
                </button>
              );
            })}
          </div>
          <p className="font-body text-xs text-center text-[var(--h-5b6a91)] mt-2 mb-0">
            {tr((BOT_DIFFS.find((d) => d.id === botDiff) || BOT_DIFFS[1]).desc)}
          </p>
        </div>

        <p className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-2.5 text-center">
          {tr('2. Alege culoarea pieselor tale')}
        </p>

        <div className="space-y-3">
          <button
            type="button"
            className="toy-btn toy-start border-2 border-[var(--h-c9d8e6)]"
            onClick={() => startBotGame('w')}
          >
            <span className="flex items-center gap-3">
              <span className="w-10 h-10 flex items-center justify-center">
                {isChess ? <ChessPieceSvg piece="K" /> : <CheckerDisc isWhite isKing={false} />}
              </span>
              <b className="text-xl">{tr('Albe')}</b>
            </span>
            <span className="text-xs font-extrabold bg-[var(--h-fff4d6)] px-3 py-1 rounded-full">
              {tr('muți primul')}
            </span>
          </button>

          <button
            type="button"
            className="toy-btn toy-start"
            onClick={() => startBotGame('b')}
          >
            <span className="flex items-center gap-3">
              <span className="w-10 h-10 flex items-center justify-center">
                {isChess ? <ChessPieceSvg piece="k" /> : <CheckerDisc isWhite={false} isKing={false} />}
              </span>
              <b className="text-xl">{tr('Negre')}</b>
            </span>
            <span className="text-xs font-extrabold bg-card/70 px-3 py-1 rounded-full">
              {tr('robotul mută primul')}
            </span>
          </button>

          <button
            type="button"
            className="toy-btn toy-start"
            onClick={() => startBotGame(Math.random() < 0.5 ? 'w' : 'b')}
          >
            <span className="flex items-center gap-3">
              <span className="w-10 flex justify-center"><Glyph name="dice" size={28} /></span>
              <b className="text-xl">{tr('La întâmplare')}</b>
            </span>
            <span className="text-xs font-extrabold bg-card/70 px-3 py-1 rounded-full">
              {tr('surpriză')}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ---------- ONLINE WAITING ----------
  if (mode === 'on' && phase === 'wait') {
    return (
      <div className="anim-fade-up max-w-[960px] mx-auto">
        <header className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={cancelOnline}
            aria-label={tr('Anulează')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">
            <Glyph name="globe" size={18} /> {title} {tr('online')}
          </h1>
          <ThemeToggle />
        </header>

        <div className="bg-card/95 rounded-3xl p-7 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mt-4">
          <div className="text-6xl mb-3 anim-float inline-block"><Glyph name="search" size={56} /></div>
          <h2 className="text-2xl font-extrabold text-[var(--h-e23b48)] mb-2">{tr('Se caută un adversar…')}</h2>
          <p className="font-body text-sm text-[var(--h-4a5a82)] leading-relaxed mb-3">
            {tr('Aștepți până se conectează alt jucător. Dacă este deja cineva în așteptare, partida\n            începe automat. Culoarea (alb sau negru) se alege la întâmplare.')}
          </p>
          <p className="font-body text-xs text-[var(--h-71819f)] bg-[var(--h-f2f9ff)] rounded-xl py-2 px-3 inline-block border border-[var(--h-cfe8f8)] mb-5">
            {tr('⏱️ Ai 5 minute pentru fiecare mutare. Dacă nu muți la timp, pierzi.')}
          </p>
          <button type="button" className="toy-btn toy-sec w-full" onClick={cancelOnline}>
            {tr('Anulează căutarea')}
          </button>
        </div>
      </div>
    );
  }

  // ---------- ACTIVE PLAY ----------
  const clockSec = Math.max(0, leftSec - Math.floor((nowTick - t0) / 1000));
  const clockLabel = `${Math.floor(clockSec / 60)}:${String(clockSec % 60).padStart(2, '0')}`;
  const isMyTurn = !gameOver && currentTurn === myColor;

  const reasonLabel = (o: GameOverInfo): string => {
    const won =
      (o.result === 'white' && myColor === 'w') || (o.result === 'black' && myColor === 'b');
    const map: Record<string, string> = {
      mate: 'șah mat',
      stalemate: 'pat',
      draw: 'regulă de remiză',
      win: won ? 'adversarul nu mai poate muta' : 'nu mai ai mutări',
      timeout: 'timpul a expirat',
      resign: won ? 'adversarul a renunțat' : 'ai renunțat',
      agreement: 'prin acord',
    };
    return map[o.reason] ? tr(map[o.reason]) : '';
  };

  // Status banner text
  let statusText = '';
  let statusTone = 'bg-card text-[var(--h-253358)] border-[var(--h-bfe2f5)]';
  if (gameOver) {
    statusText =
      gameOver.result === 'draw'
        ? tr('🤝 Remiză')
        : didWin
        ? tr('🎉 Ai câștigat!')
        : tr('😔 Partida s-a încheiat');
    statusTone =
      gameOver.result === 'draw'
        ? 'bg-[var(--h-fff4c2)] text-[var(--h-5c4700)] border-[var(--h-f5c542)]'
        : didWin
        ? 'bg-[var(--h-d8fae6)] text-[var(--h-125c31)] border-[var(--h-46bc70)]'
        : 'bg-[var(--h-ffe4e7)] text-[var(--h-8a1e2a)] border-[var(--h-ff8b96)]';
  } else if (isMyTurn) {
    if (isChess && chessSt === 'check') {
      statusText = tr('⚠️ Șah! Rândul tău');
      statusTone = 'bg-[var(--h-ffe4e7)] text-[var(--h-a61e2b)] border-[var(--h-ff5d6c)]';
    } else if (!isChess && dkSt === 'cap') {
      statusText =
        pre.length > 1
          ? tr('🔁 Continuă captura! Atinge următorul punct verde')
          : tr('⚔️ Captură obligatorie! Rândul tău');
      statusTone = 'bg-[var(--h-fff0c2)] text-[var(--h-704700)] border-[var(--h-f59f00)]';
    } else {
      statusText = tr('✨ Rândul tău');
      statusTone = 'bg-[var(--h-e1fce9)] text-[var(--h-145e32)] border-[var(--h-52cc7d)]';
    }
  } else {
    statusText =
      mode === 'bot' ? tr('🤖 Calculatorul se gândește…') : tr('⏳ Rândul adversarului ({n})').replace('{n}', oppName);
  }

  // Highlighted caps in active Checkers play when a piece is selected
  const activeDkCaps =
    !isChess && sel >= 0
      ? new Set(
          dkLegal
            .filter((m) => (pre.length ? pre.every((x, k) => m.path[k] === x) : m.path[0] === sel))
            .flatMap((m) => m.caps)
        )
      : undefined;

  const chkSq =
    isChess && (chessSt === 'check' || chessSt === 'mate')
      ? chessState.b.indexOf(chessState.t === 'w' ? 'K' : 'k')
      : -1;

  const material = isChess ? chMaterial(chessState.b) : null;
  const counts = !isChess ? dkCounts(dkState.b) : null;

  const oppColor: Color = myColor === 'w' ? 'b' : 'w';
  const myCaptured = material ? (myColor === 'w' ? material.blackLost : material.whiteLost) : [];
  const oppCaptured = material ? (myColor === 'w' ? material.whiteLost : material.blackLost) : [];
  const myAdv = material ? (myColor === 'w' ? material.diff : -material.diff) : 0;

  return (
    <div className="anim-fade-up relative">
      {gameOver && didWin && <ConfettiBurst />}

      <header className="flex items-center justify-between gap-2 mb-2.5">
        <button
          type="button"
          className="toy-btn toy-icon-btn"
          onClick={handleBackInPlay}
          aria-label={tr('Înapoi')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <b className="text-base sm:text-lg text-[var(--h-253358)] truncate">
          {mode === 'bot' ? `${title} ${tr('vs Robot')}` : `${title} vs ${oppName || '?'}`}
        </b>
        {mode === 'on' && !gameOver ? (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-extrabold text-sm border-2 ${
              isMyTurn
                ? clockSec <= 30
                  ? 'bg-[var(--h-ffe4e7)] text-[var(--h-c92a38)] border-[var(--h-ff5d6c)]'
                  : 'bg-[var(--h-fff3bf)] text-[var(--h-5c4700)] border-[var(--h-f5c542)]'
                : 'bg-card text-[var(--h-5b6a91)] border-[var(--h-bfe2f5)]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {clockLabel}
          </span>
        ) : (
          <ThemeToggle />
        )}
      </header>

      {/* Status pill */}
      <div
        className={`rounded-2xl px-3.5 py-2 mb-2.5 border-2 text-center font-extrabold text-sm sm:text-base transition-colors ${statusTone}`}
      >
        <div>{statusText}</div>
        {gameOver && reasonLabel(gameOver) && (
          <div className="font-body text-xs font-semibold opacity-80">{reasonLabel(gameOver)}</div>
        )}
        {note && !gameOver && (
          <div className="font-body text-xs font-semibold text-[var(--h-c92a38)] mt-0.5">{tr(note)}</div>
        )}
      </div>

      {/* Top (Opponent) strip */}
      <div className="flex items-center justify-between px-1 mb-1.5 text-xs font-bold text-[var(--h-4a5a82)] max-w-[460px] mx-auto">
        <span className="flex items-center gap-1.5">
          <span>{oppColor === "w" ? <span style={{ display: "inline-block", width: 15, height: 15, borderRadius: "50%", background: "#fff", border: "2px solid #253358" }} /> : <span style={{ display: "inline-block", width: 15, height: 15, borderRadius: "50%", background: "#253358" }} />}</span>
          <span className="truncate max-w-[140px]">{oppName || 'Adversar'}</span>
          {!isChess && counts && (
            <span className="bg-card/80 px-2 py-0.5 rounded-full border border-[var(--h-bfe2f5)]">
              {oppColor === 'w' ? counts.white : counts.black} {tr('piese')}
            </span>
          )}
        </span>
        {isChess && (
          <span className="flex items-center gap-0.5 flex-wrap justify-end min-h-[18px]">
            {oppCaptured.slice(0, 10).map((pc, idx) => (
              <ChessPieceSvg key={idx} piece={pc} className="w-4 h-4" />
            ))}
            {myAdv < 0 && <span className="ml-1 text-[var(--h-253358)]">+{Math.abs(myAdv)}</span>}
          </span>
        )}
      </div>

      {/* Board */}
      <BoardGrid
        kind={kind}
        board={isChess ? chessState.b : dkState.b}
        flip={myColor === 'b'}
        sel={sel}
        hl={hl}
        caps={activeDkCaps}
        last={!isChess && pre.length > 1 ? pre.slice(1) : lastSq}
        hint={hintSq}
        chk={chkSq}
        onTap={handleSquareTap}
      />

      {/* Bottom (You) strip */}
      <div className="flex items-center justify-between px-1 mt-2 text-xs font-bold text-[var(--h-253358)] max-w-[460px] mx-auto">
        <span className="flex items-center gap-1.5">
          <span>{myColor === "w" ? <span style={{ display: "inline-block", width: 15, height: 15, borderRadius: "50%", background: "#fff", border: "2px solid #253358" }} /> : <span style={{ display: "inline-block", width: 15, height: 15, borderRadius: "50%", background: "#253358" }} />}</span>
          <span>{tr('Tu (')}{myColor === 'w' ? 'albele' : 'negrele'})</span>
          {!isChess && counts && (
            <span className="bg-card/90 px-2 py-0.5 rounded-full border border-[var(--h-bfe2f5)]">
              {myColor === 'w' ? counts.white : counts.black} {tr('piese')}
            </span>
          )}
        </span>
        {isChess && (
          <span className="flex items-center gap-0.5 flex-wrap justify-end min-h-[18px]">
            {myCaptured.slice(0, 10).map((pc, idx) => (
              <ChessPieceSvg key={idx} piece={pc} className="w-4 h-4" />
            ))}
            {myAdv > 0 && <span className="ml-1 text-[var(--h-19a352)]">+{myAdv}</span>}
          </span>
        )}
      </div>

      {/* Bot helper toolbar: Undo, Hint, recent moves */}
      {mode === 'bot' && !gameOver && (
        <div className="mt-3 max-w-[460px] mx-auto space-y-2">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={botHistory.length === 0 || !isMyTurn}
              onClick={handleUndoBot}
              className={`toy-btn toy-sec min-h-[44px] text-sm flex items-center justify-center gap-1.5 ${
                botHistory.length === 0 || !isMyTurn ? 'opacity-45' : ''
              }`}
            >
              <Undo2 className="w-4 h-4" />
              {tr('Înapoi')}
            </button>
            <button
              type="button"
              disabled={!isMyTurn}
              onClick={handleHintBot}
              className={`toy-btn toy-sec min-h-[44px] text-sm flex items-center justify-center gap-1.5 text-[var(--h-2563eb)] ${
                !isMyTurn ? 'opacity-45' : ''
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              {tr('Indiciu')}
            </button>
          </div>
          {moveLog.length > 0 && (
            <div className="bg-card/80 rounded-2xl px-3 py-1.5 border border-[var(--h-cfe8f8)] flex items-center gap-1.5 overflow-x-auto text-xs font-body text-[var(--h-4a5a82)]">
              <span className="font-extrabold text-[var(--h-8397bb)] shrink-0">{tr('Mutări:')}</span>
              {moveLog.slice(-6).map((mv, i, arr) => {
                const moveNo = moveLog.length - arr.length + i + 1;
                return (
                  <span
                    key={moveNo}
                    className={`px-2 py-0.5 rounded-lg shrink-0 font-bold ${
                      i === arr.length - 1
                        ? 'bg-[var(--h-ffe470)] text-[var(--h-253358)]'
                        : 'bg-[var(--h-fff6e3)] text-[var(--h-4a5a82)]'
                    }`}
                  >
                    {moveNo}. {mv}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}

      {gameOver && (
        <div className="mt-4 max-w-[460px] mx-auto flex gap-2.5">
          <button
            type="button"
            className="toy-btn toy-pri flex-1"
            onClick={() => {
              sfx.tap();
              if (mode === 'bot') setScreen('botmenu');
              else setScreen('menu');
            }}
          >
            {mode === 'bot' ? tr('Joc nou') : tr('Înapoi la meniu')}
          </button>
        </div>
      )}

      {/* Modal Dialogs (P17: comportament comun prin ModalDialog; aspect păstrat) */}
      {dlg && (
        <ModalDialog
          label={dlgLabel(dlg, oppName)}
          onEscape={dlgEscapeNeutral(dlg) ? () => handleDialogAction('cont') : null}
          initialFocus={dlgEscapeNeutral(dlg) ? () => contBtnRef.current : undefined}
          overlayClassName="fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-50"
          panelClassName="bg-card rounded-3xl p-5 w-full max-w-[350px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up"
        >
            {dlg === 'promo' && (
              <>
                <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-3">{tr('Alege piesa 👑')}</h3>
                <div className="grid grid-cols-4 gap-2">
                  {['q', 'r', 'b', 'n'].map((q) => (
                    <button
                      key={q}
                      type="button"
                      className="toy-btn tile-btn p-2"
                      onClick={() => handleDialogAction(`pr_${q}`)}
                    >
                      <ChessPieceSvg piece={myColor === 'w' ? q.toUpperCase() : q} />
                    </button>
                  ))}
                </div>
              </>
            )}

            {dlg === 'leavebot' && (
              <>
                <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-1">{tr('Ieși din joc?')}</h3>
                <p className="font-body text-sm text-[var(--h-5b6a91)] mb-4">{tr('Partida se va pierde.')}</p>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    className="toy-btn toy-sec w-full"
                    onClick={() => handleDialogAction('menu')}
                  >
                    {tr('Ieși')}
                  </button>
                  <button
                    ref={contBtnRef}
                    type="button"
                    className="toy-btn toy-pri w-full"
                    onClick={() => handleDialogAction('cont')}
                  >
                    {tr('Continuă jocul')}
                  </button>
                </div>
              </>
            )}

            {dlg === 'leave' && (
              <>
                <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-3">{tr('Ce vrei să faci?')}</h3>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    className="toy-btn toy-sec w-full text-[var(--h-c92a38)]"
                    onClick={() => handleDialogAction('resign')}
                  >
                    {tr('🏳️ Ieși și pierzi')}
                  </button>
                  {onlineView && !onlineView.draw_tried_me && (
                    <button
                      type="button"
                      className="toy-btn toy-sec w-full"
                      onClick={() => handleDialogAction('offer')}
                    >
                      {tr('🤝 Propune remiză')}
                    </button>
                  )}
                  <button
                    ref={contBtnRef}
                    type="button"
                    className="toy-btn toy-pri w-full"
                    onClick={() => handleDialogAction('cont')}
                  >
                    {tr('▶️ Continuă jocul')}
                  </button>
                </div>
              </>
            )}

            {dlg === 'wait' && (
              <>
                <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-1">{tr('Ai propus remiză')}</h3>
                <p className="font-body text-sm text-[var(--h-5b6a91)] mb-4">
                  {tr('Aștepți răspunsul adversarului…')}
                </p>
                <button
                  ref={contBtnRef}
                  type="button"
                  className="toy-btn toy-pri w-full"
                  onClick={() => handleDialogAction('cont')}
                >
                  {tr('Continuă jocul')}
                </button>
              </>
            )}

            {dlg === 'declined' && (
              <>
                <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-1">
                  {tr('Remiza a fost refuzată')}
                </h3>
                <p className="font-body text-sm text-[var(--h-5b6a91)] mb-4">
                  {tr('Poți ieși din joc (și pierzi) sau poți continua.')}
                </p>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    className="toy-btn toy-sec w-full text-[var(--h-c92a38)]"
                    onClick={() => handleDialogAction('resign')}
                  >
                    {tr('🏳️ Ieși și pierzi')}
                  </button>
                  <button
                    ref={contBtnRef}
                    type="button"
                    className="toy-btn toy-pri w-full"
                    onClick={() => handleDialogAction('cont')}
                  >
                    {tr('▶️ Continuă jocul')}
                  </button>
                </div>
              </>
            )}

            {dlg === 'offer' && (
              <>
                <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-1">
                  {oppName || 'Adversarul'} {tr('propune remiză')}
                </h3>
                <p className="font-body text-sm text-[var(--h-5b6a91)] mb-4">{tr('Accepți?')}</p>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    className="toy-btn toy-pri w-full"
                    onClick={() => handleDialogAction('accept')}
                  >
                    {tr('✅ Acceptă')}
                  </button>
                  <button
                    type="button"
                    className="toy-btn toy-sec w-full"
                    onClick={() => handleDialogAction('decline')}
                  >
                    {tr('❌ Refuză')}
                  </button>
                </div>
              </>
            )}
        </ModalDialog>
      )}
    </div>
  );
};
