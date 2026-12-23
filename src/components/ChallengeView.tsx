// ChallengeView — centrul de provocări:
//  · „daily”  — Provocarea zilei (5 întrebări identice pentru toți, serie de zile)
//  · „duel”   — provocare primită pe link (aceleași întrebări, scor de bătut)
//  · „result” — rezultatul întors de prieten (verdict + revanșă)

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { plural, tr, useLang } from '../lib/i18n';
import { sfx } from '../lib/sound';
import {
  CHALLENGE_SIZE,
  challengeKey,
  formatCountdown,
  getChallengeItems,
  getChallengeItemsForSeed,
  getChallengeSeed,
  getChallengeStreak,
  msToMidnight,
} from '../lib/dailyChallenge';
import {
  buildShareUrl,
  encodeChallenge,
  encodeResult,
  sanitizeName,
  verdict,
  type DuelChallenge,
} from '../lib/duel';
import { LightningQuiz, type LightningResult } from './LightningQuiz';
import type { AppApi } from '../useApp';
import { Emoji, Glyph } from "./Glyph";
import { ToyButton } from './ToyButton';
import { ModalDialog } from './ModalDialog';

type Mode = 'daily' | 'duel' | 'result';

function formatTime(ms: number, lang: 'ro' | 'ru'): string {
  return `${(ms / 1000).toFixed(1)}${lang === 'ru' ? ' с' : 's'}`;
}

/** „1 zi la rând” / „3 zile la rând” · „1 день подряд” / „3 дня подряд” / „5 дней подряд” */
function daysLabel(n: number): string {
  return `${n} ` + plural(n, ['zi la rând', 'zile la rând'], ['день подряд', 'дня подряд', 'дней подряд']);
}

function recordLabel(n: number): string {
  return plural(n, ['Record: {n} zi', 'Record: {n} zile'], ['Рекорд: {n} день', 'Рекорд: {n} дня', 'Рекорд: {n} дней']).replace(
    '{n}',
    String(n)
  );
}

type ShareOutcome = 'shared' | 'copied' | 'manual';

/**
 * Partajare în trepte: fereastra nativă → clipboard API → execCommand.
 * Dacă webview-ul blochează totul, returnează 'manual' — aplicația deschide
 * un dialog cu textul deja selectat (mereu o cale de ieșire utilă).
 */
async function shareOrCopy(text: string): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch {
      // fereastra închisă sau interzisă → încercăm copierea
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    // clipboard API indisponibil → metoda clasică
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    ta.remove();
    if (ok) return 'copied';
  } catch {
    // ultimul nivel: dialogul de copiere manuală
  }
  return 'manual';
}

export function ChallengeView({ api }: { api: AppApi }) {
  const lang = useLang();
  const {
    me,
    challengeData,
    duelStats,
    incomingDuel,
    incomingResult,
    handleChallengeFinish,
    handleDuelFinish,
    clearIncoming,
    setView,
  } = api;

  const mode: Mode = incomingResult ? 'result' : incomingDuel ? 'duel' : 'daily';
  const [phase, setPhase] = useState<'home' | 'playing' | 'done'>(()=>api.launchDaily && mode==='daily' && !challengeData.history[challengeKey()] ? 'playing' : 'home');
  const [official, setOfficial] = useState(true);
  const [dailyResult, setDailyResult] = useState<LightningResult | null>(null);
  const [duelResult, setDuelResult] = useState<{ r: LightningResult; v: 'win' | 'lose' | 'draw'; ch: DuelChallenge } | null>(null);
  const [toast, setToast] = useState<string>('');
  const [fallbackText, setFallbackText] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [roundDay, setRoundDay] = useState(challengeKey);
  const todayKey = phase === 'home' ? challengeKey() : roundDay;
  // Streakul depinde și de ziua curentă (getChallengeStreak folosește data);
  // se recalculează la randare (istoricul e mic) — fără memo inutil.
  const streak = getChallengeStreak(challengeData.history);
  const todayPlay = challengeData.history[todayKey];
  const myName = sanitizeName(me?.name || '');

  // Numărătoarea inversă până la provocarea următoare (o dată pe secundă)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Reset flux la schimbarea modului / la venirea unui link nou —
  // ajustare stare la randare (pattern React recomandat, fără efect).
  const sessionKey = `${mode}:${incomingDuel?.seed ?? ''}:${incomingDuel?.ts ?? ''}:${incomingResult?.ts ?? ''}`;
  const [lastSessionKey, setLastSessionKey] = useState(sessionKey);
  if (lastSessionKey !== sessionKey) {
    setLastSessionKey(sessionKey);
    setPhase('home');
    setDailyResult(null);
    setDuelResult(null);
  }

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  // ── Provocarea zilei ───────────────────────────────────────────
  const dailyItems = useMemo(() => getChallengeItems(todayKey), [todayKey]);
  const dailySeed = getChallengeSeed(todayKey);

  const startDaily = useCallback(
    (asOfficial: boolean) => {
      setRoundDay(challengeKey());
      setOfficial(asOfficial);
      setDailyResult(null);
      setPhase('playing');
      sfx.tap();
    },
    []
  );

  const finishDaily = useCallback(
    (r: LightningResult) => {
      setDailyResult(r);
      setPhase('done');
      handleChallengeFinish(r, official, todayKey);
      if (r.correct >= 3) sfx.streak();
    },
    [handleChallengeFinish, official, todayKey]
  );

  // ── Duel primit pe link ────────────────────────────────────────
  const duelItems = useMemo(
    () => (incomingDuel ? getChallengeItemsForSeed(incomingDuel.seed) : []),
    [incomingDuel]
  );

  const finishDuel = useCallback(
    (r: LightningResult) => {
      if (!incomingDuel) return;
      const v = verdict(r.correct, r.timeMs, incomingDuel.correct, incomingDuel.timeMs);
      setDuelResult({ r, v, ch: incomingDuel });
      setPhase('done');
      handleDuelFinish(r, incomingDuel, v);
      if (v === 'win') sfx.streak();
      else if (v === 'lose') sfx.bad();
    },
    [handleDuelFinish, incomingDuel]
  );

  // ── Partajări ──────────────────────────────────────────────────
  /** O singură cale de partajare: nativ → copiat → dialog cu text selectabil. */
  const runShare = useCallback(async (text: string) => {
    const out = await shareOrCopy(text);
    if (out === 'copied') setToast(tr('Copiat! ✓'));
    else if (out === 'manual') setFallbackText(text);
    // 'shared' → fereastra nativă și-a făcut treaba
  }, []);

  const shareDailyResult = useCallback(async () => {
    if (!dailyResult) return;
    const text = tr('⚡ Am făcut {n}/5 la Provocarea zilei pe Mintea Rapidă! Poți să mă bați? 🔥')
      .replace('{n}', String(dailyResult.correct));
    await runShare(text);
  }, [dailyResult, runShare]);

  const shareDuelLink = useCallback(
    async (seed: number, correct: number, timeMs: number) => {
      const code = encodeChallenge({
        v: 1,
        seed,
        name: myName,
        correct,
        timeMs,
        ts: Date.now(),
      });
      const url = buildShareUrl('provocare', code);
      const text = tr('⚔️ Te provoc la un duel de minte pe Mintea Rapidă! Bate-mi scorul: {n}/5. Link: {u}')
        .replace('{n}', String(correct))
        .replace('{u}', url);
      await runShare(text);
    },
    [myName, runShare]
  );

  const sendDuelResult = useCallback(async () => {
    if (!duelResult) return;
    const code = encodeResult({
      v: 1,
      ch: duelResult.ch,
      myName,
      myCorrect: duelResult.r.correct,
      myTimeMs: duelResult.r.timeMs,
      ts: Date.now(),
    });
    const url = buildShareUrl('rezultat', code);
    const text = tr('🏁 Rezultatul duelului nostru de pe Mintea Rapidă: eu {n}/5. Vezi cine a câștigat! {u}')
      .replace('{n}', String(duelResult.r.correct))
      .replace('{u}', url);
    await runShare(text);
  }, [duelResult, myName, runShare]);

  const dateLabel = useMemo(() => {
    try {
      return new Date(todayKey+'T12:00:00').toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'ro-RO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
    } catch {
      return todayKey;
    }
  }, [lang, todayKey]);

  const countdown = formatCountdown(msToMidnight(new Date(now)));

  // Overlay comun: toast + dialog de copiere (în toate fluxurile).
  const overlays = (
    <>
      {toast && <Toast msg={toast} />}
      {fallbackText !== null && <CopyDialog text={fallbackText} onClose={() => setFallbackText(null)} />}
    </>
  );

  // ── Ecran: rezultat întors de prieten ──────────────────────────
  if (mode === 'result' && incomingResult) {
    const v = verdict(
      incomingResult.ch.correct,
      incomingResult.ch.timeMs,
      incomingResult.myCorrect,
      incomingResult.myTimeMs
    );
    const win = v === 'win';
    return (
      <div className="challenge-panel anim-fade-up max-w-[560px] mx-auto">
        <Header title={tr('Rezultatul duelului')} onBack={() => { clearIncoming(); setView('home'); }} />
        <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 text-center">
          <div className="text-5xl mb-2">{win ? <Glyph name="trophy" size={48} /> : v === "lose" ? <Glyph name="loop" size={48} /> : <Glyph name="handshake" size={48} />}</div>
          <h2 className="text-2xl font-extrabold text-[var(--h-253358)] mb-1">
            {win ? tr('Ai câștigat!') : v === 'lose' ? tr('De data asta ai pierdut.') : tr('Egalitate!')}
          </h2>
          <p className="text-sm font-bold text-[var(--h-4a5a82)] mb-4">
            {tr('{n} ți-a întors rezultatul duelului.').replace('{n}', incomingResult.myName)}
          </p>
          <ScoreRow mine={{ label: tr('Al tău'), correct: incomingResult.ch.correct, timeMs: incomingResult.ch.timeMs }}
            theirs={{ label: incomingResult.myName, correct: incomingResult.myCorrect, timeMs: incomingResult.myTimeMs }} />
          <div className="flex flex-col gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => {
                void shareDuelLink(Date.now() >>> 0, incomingResult.ch.correct, incomingResult.ch.timeMs);
                clearIncoming();
              }}
              className="rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold py-3.5 shadow-[0_4px_0_var(--h-b32733)] active:translate-y-0.5 cursor-pointer"
            >
              <Glyph name="swords" size={18} /> {tr('Revanșă cu întrebări noi')}
            </button>
            <button
              type="button"
              onClick={() => { clearIncoming(); setView('home'); }}
              className="rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
            >
              {tr('Înapoi acasă')}
            </button>
          </div>
        </div>
        {overlays}
      </div>
    );
  }

  // ── Ecran: duel primit pe link ─────────────────────────────────
  if (mode === 'duel' && incomingDuel) {
    return (
      <div className="challenge-panel anim-fade-up max-w-[560px] mx-auto">
        <Header title={tr('Duel')} onBack={() => { clearIncoming(); setView('home'); }} />
        {phase === 'home' && (
          <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 text-center">
            <div className="text-5xl mb-2"><Glyph name="swords" size={48} /></div>
            <h2 className="text-2xl font-extrabold text-[var(--h-253358)]">
              {tr('Te-a provocat {n}!').replace('{n}', incomingDuel.name)}
            </h2>
            <p className="text-sm font-bold text-[var(--h-4a5a82)] mt-1.5 mb-4">
              {tr('Aceleași {k} întrebări. Cine are mai multe corecte câștigă; la egalitate contează timpul.').replace(
                '{k}',
                String(CHALLENGE_SIZE)
              )}
            </p>
            <ScoreRow
              mine={{ label: tr('De bătut'), correct: incomingDuel.correct, timeMs: incomingDuel.timeMs }}
              theirs={null}
            />
            <button
              type="button"
              onClick={() => { setPhase('playing'); sfx.tap(); }}
              className="w-full mt-5 rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold py-4 text-lg shadow-[0_5px_0_var(--h-b32733)] active:translate-y-0.5 cursor-pointer"
            >
              <Glyph name="rocket" size={18} /> {tr('Începe provocarea!')}
            </button>
          </div>
        )}
        {phase === 'playing' && (
          <LightningQuiz
            items={duelItems}
            seed={incomingDuel.seed}
            label={tr('Duel fulger')}
            opponent={{ name: incomingDuel.name, correct: incomingDuel.correct, timeMs: incomingDuel.timeMs }}
            onFinish={finishDuel}
          />
        )}
        {phase === 'done' && duelResult && (
          <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 text-center">
            <div className="text-5xl mb-2">{duelResult.v === "win" ? <Glyph name="trophy" size={48} /> : duelResult.v === "lose" ? <Glyph name="loop" size={48} /> : <Glyph name="handshake" size={48} />}</div>
            <h2 className="text-2xl font-extrabold text-[var(--h-253358)]">
              {duelResult.v === 'win'
                ? tr('Ai câștigat duelul!')
                : duelResult.v === 'lose'
                ? tr('Ai pierdut de data asta. Revanșă?')
                : tr('Egalitate perfectă!')}
            </h2>
            <p className="text-sm font-bold text-[var(--h-4a5a82)] mt-1.5">
              {tr('Dueluri jucate: {p} · Victorii: {w} · Înfrângeri: {l}')
                .replace('{p}', String(duelStats.played))
                .replace('{w}', String(duelStats.wins))
                .replace('{l}', String(duelStats.losses))}
            </p>
            <ScoreRow
              mine={{ label: tr('Al tău'), correct: duelResult.r.correct, timeMs: duelResult.r.timeMs }}
              theirs={{ label: duelResult.ch.name, correct: duelResult.ch.correct, timeMs: duelResult.ch.timeMs }}
            />
            <div className="flex flex-col gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => void sendDuelResult()}
                className="rounded-2xl bg-[var(--h-43ac67)] text-white font-extrabold py-3.5 shadow-[0_4px_0_rgba(37,51,88,0.22)] active:translate-y-0.5 cursor-pointer"
              >
                <Glyph name="rocket" size={18} /> {tr('Trimite-i rezultatul')}
              </button>
              <button
                type="button"
                onClick={() => void shareDuelLink(Date.now() >>> 0, duelResult.r.correct, duelResult.r.timeMs)}
                className="rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold py-3.5 shadow-[0_4px_0_var(--h-b32733)] active:translate-y-0.5 cursor-pointer"
              >
                <Glyph name="swords" size={18} /> {tr('Provoacă pe altcineva (întrebări noi)')}
              </button>
              <button
                type="button"
                onClick={() => { clearIncoming(); setView('home'); }}
                className="rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
              >
                {tr('Înapoi acasă')}
              </button>
            </div>
          </div>
        )}
        {overlays}
      </div>
    );
  }

  // ── Ecran: Provocarea zilei ────────────────────────────────────
  return (
    <div className="challenge-panel anim-fade-up max-w-[560px] mx-auto">
      <Header title={tr('Provocarea zilei')} onBack={() => setView('home')} />

      {phase !== 'playing' && <div className="rounded-3xl border-2 border-[var(--h-f5c542)] bg-gradient-to-b from-[var(--h-fff3bf)] to-[var(--h-ffedd5)] p-5 shadow-[0_5px_0_var(--h-f5c542)] mb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)]">
              <Glyph name="bolt" size={18} /> {tr('Provocarea zilei')}
            </div>
            <div className="text-sm font-bold text-[var(--h-7a5200)] capitalize">{dateLabel}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)]">
              <Glyph name="target" size={18} /> {daysLabel(streak.current)}
            </div>
            <div className="text-xs font-bold text-[var(--h-7a5200)]">
              {recordLabel(Math.max(streak.best, challengeData.bestStreak))}
            </div>
          </div>
        </div>

        {/* Ultimele 7 zile */}
        <div className="flex items-center justify-between gap-1.5 mt-3">
          {streak.last7.map((d) => (
            <div
              key={d.key}
              title={d.key}
              className={`flex-1 h-2 rounded-full ${d.played ? 'bg-[var(--h-f09f51)]' : 'bg-[var(--h-7a5200)]/15'}`}
            />
          ))}
        </div>

        <div className="mt-3 text-center">
          <div className="text-3xl font-extrabold text-[var(--h-5c4a00)] tabular-nums">{countdown}</div>
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)]">
            {tr('până la provocarea următoare')}
          </div>
        </div>
      </div>}

      {/* Stare + acțiuni */}
      {phase === 'home' && (
        <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-5">
          {todayPlay ? (
            <>
              <div className="text-center mb-4">
                <div className="text-4xl mb-1"><Glyph name="check" size={38} /></div>
                <div className="text-lg font-extrabold text-[var(--h-253358)]">
                  {tr('Ai terminat provocarea de azi!')}
                </div>
                <div className="text-sm font-bold text-[var(--h-4a5a82)]">
                  {tr('Rezultatul tău: {n}/{t} corecte · {s}')
                    .replace('{n}', String(todayPlay.correct))
                    .replace('{t}', String(CHALLENGE_SIZE))
                    .replace('{s}', formatTime(todayPlay.timeMs, lang))}
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void shareDuelLink(dailySeed, todayPlay.correct, todayPlay.timeMs)}
                  className="rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold py-3.5 shadow-[0_4px_0_var(--h-b32733)] active:translate-y-0.5 cursor-pointer"
                >
                  <Glyph name="swords" size={18} /> {tr('Provocă un prieten cu scorul tău')}
                </button>
                <button
                  type="button"
                  onClick={() => shareDailyResult()}
                  className="rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
                >
                  <Glyph name="sparkle" size={18} /> {tr('Împărtășește rezultatul')}
                </button>
                <button
                  type="button"
                  onClick={() => startDaily(false)}
                  className="rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
                >
                  <Glyph name="repeat" size={18} /> {tr('Antrenament (nu afectează seria)')}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-center text-sm font-bold text-[var(--h-4a5a82)] mb-4">
                {tr('Răspunde la 5 întrebări. Ai 15 secunde pentru fiecare. La final, poți compara scorul cu prietenii.')}
              </p>
              <ToyButton
                variant="primary"
                tone="start"
                oneShot
                onClick={() => startDaily(true)}
                className="w-full"
              >
                <Glyph name="bolt" size={18} /> {tr('Joacă provocarea')}
              </ToyButton>
            </>
          )}
        </div>
      )}

      {phase === 'playing' && (
        <LightningQuiz
          items={dailyItems}
          seed={dailySeed}
          label={official ? tr('Provocarea zilei') : tr('Antrenament')}
          onFinish={finishDaily}
        />
      )}

      {phase === 'done' && dailyResult && (
        <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 text-center">
          <div className="text-5xl mb-2">{dailyResult.correct >= 4 ? <Glyph name="bolt" size={48} /> : dailyResult.correct >= 3 ? <Glyph name="star" size={48} /> : <Glyph name="target" size={48} />}</div>
          <h2 className="text-2xl font-extrabold text-[var(--h-253358)]">
            {dailyResult.correct}/{CHALLENGE_SIZE} {tr('corecte')} · {formatTime(dailyResult.timeMs, lang)}
          </h2>
          <p className="text-sm font-bold text-[var(--h-4a5a82)] mt-1.5">
            {official
              ? tr('Rezultat salvat! Seria ta ține {u}. 🔥').replace('{u}', daysLabel(Math.max(streak.current, 1)))
              : tr('Antrenament terminat — rezultatul oficial rămâne cel de azi.')}
          </p>
          <div className="flex flex-col gap-2.5 mt-5">
            <button
              type="button"
              onClick={() => void shareDuelLink(dailySeed, dailyResult.correct, dailyResult.timeMs)}
              className="rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold py-3.5 shadow-[0_4px_0_var(--h-b32733)] active:translate-y-0.5 cursor-pointer"
            >
              <Glyph name="swords" size={18} /> {tr('Provocă un prieten cu scorul tău')}
            </button>
            <button
              type="button"
              onClick={() => shareDailyResult()}
              className="rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
            >
              <Glyph name="sparkle" size={18} /> {tr('Împărtășește rezultatul')}
            </button>
            <button
              type="button"
              onClick={() => setPhase('home')}
              className="rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
            >
              {tr('Gata')}
            </button>
          </div>
        </div>
      )}

      {overlays}
    </div>
  );
}

// ── Piese mici de UI ─────────────────────────────────────────────

function Header({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-2 mb-3.5">
      <button
        type="button"
        onClick={() => {
          sfx.tap();
          onBack();
        }}
        className="w-10 h-10 rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold flex items-center justify-center cursor-pointer"
        aria-label={tr('Înapoi')}
      >
        <Glyph name="backarrow" size={18} />
      </button>
      <h1 className="text-xl font-extrabold text-[var(--h-253358)]">{title}</h1>
    </div>
  );
}

function ScoreRow({
  mine,
  theirs,
}: {
  mine: { label: string; correct: number; timeMs: number };
  theirs: { label: string; correct: number; timeMs: number } | null;
}) {
  const lang = useLang();
  return (
    <div className={`grid gap-2.5 ${theirs ? 'grid-cols-2' : 'grid-cols-1'} mt-2`}>
      {[theirs, mine].filter(Boolean).map((s) => (
        <div
          key={s!.label}
          className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--h-eaf5ff)] p-3 text-center"
        >
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-4a5a82)] truncate">
            {s!.label}
          </div>
          <div className="text-2xl font-extrabold text-[var(--h-253358)]">
            {s!.correct}/{CHALLENGE_SIZE}
          </div>
          <div className="text-xs font-bold text-[var(--h-4a5a82)]">{formatTime(s!.timeMs, lang)}</div>
        </div>
      ))}
    </div>
  );
}

function Toast({ msg }: { msg: string }) {
  // Culori FIXE (nu variabile de temă): mereu contrast bun, în ambele teme.
  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[92%] rounded-2xl text-sm font-extrabold px-4 py-3 shadow-xl anim-fade-up"
      style={{ backgroundColor: 'var(--h-253358)', color: 'var(--h-ffffff)', border: '2px solid rgba(255,255,255,0.3)' }}
    >
      {msg}
    </div>
  );
}

/** Ultima soluție de partajare: text deja selectat, gata de copiat cu sistemul. */
export function CopyDialog({ text, onClose }: { text: string; onClose: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    ref.current?.select();
  }, []);
  return (
    <ModalDialog
      label={tr('Copiază textul de mai jos')}
      onEscape={onClose}
      initialFocus={() => ref.current}
      overlayClassName="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/55"
      panelClassName="bg-card rounded-3xl border-2 border-[var(--h-bfe2f5)] p-5 max-w-[420px] w-full shadow-2xl"
    >
      <h3 className="text-lg font-extrabold text-[var(--h-253358)] mb-2">{tr('Copiază textul de mai jos')}</h3>
      <textarea
        ref={ref}
        readOnly
        value={text}
        onFocus={(e) => e.currentTarget.select()}
        className="w-full h-36 rounded-2xl border-2 border-[var(--input-border)] bg-[var(--h-eaf5ff)] text-[var(--h-253358)] p-3 text-sm font-bold leading-snug resize-none"
      />
      <p className="text-xs font-bold text-[var(--h-4a5a82)] mt-2">
        {tr('Apasă lung pe text și alege Copiază, apoi trimite-l unde vrei.')}
      </p>
      <div className="flex gap-2 mt-3">
        <button
          type="button"
          onClick={() => ref.current?.select()}
          className="flex-1 rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold py-3 shadow-[0_4px_0_var(--h-b32733)] active:translate-y-0.5 cursor-pointer"
        >
          {tr('Selectează tot')}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-2xl bg-transparent border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] font-extrabold py-3 cursor-pointer"
        >
          {tr('Gata')}
        </button>
      </div>
    </ModalDialog>
  );
}
