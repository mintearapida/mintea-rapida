import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { tr, getLang } from '../lib/i18n';
import {
  READING_LEVELS,
  computeReadingSpeed,
  countWords,
  formatClock,
  formatDuration,
  formatK,
  formatMinutes,
  loadReadRecords,
  pickRandomText,
  saveReadRecords,
  speedMessage,
  type ReadingLevelDef,
  type ReadingResult,
  type ReadingText,
} from '../lib/reading';
import { sfx } from '../lib/sound';
import { ArrowLeft, Check, Clock, RefreshCw, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { Glyph } from "./Glyph";

type Stage = 'nivel' | 'pregatire' | 'citire' | 'intrebari' | 'rezultat';

interface Props {
  userId: string;
  onBack: () => void;
  onResult: (result: ReadingResult, level: number) => void;
}

const TIP_1 = 'Sfat: repetă testul de 3–5 ori pe săptămână pentru a-ți urmări progresul.';
const TIP_2 = 'Ține minte: viteza este un indicator, nu un scop — înțelegerea textului contează cel mai mult.';

export function ReadingTest({ userId, onBack, onResult }: Props) {
  const [stage, setStage] = useState<Stage>('nivel');
  const [level, setLevel] = useState<ReadingLevelDef | null>(null);
  const [text, setText] = useState<ReadingText | null>(null);
  const [startMs, setStartMs] = useState<number>(0);
  const [nowMs, setNowMs] = useState<number>(0);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [qIndex, setQIndex] = useState<number>(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [isRecord, setIsRecord] = useState<boolean>(false);
  const [records, setRecords] = useState<Record<string, number>>(() => loadReadRecords(userId));
  const timerRef = useRef<number | null>(null);

  /* Ceasul rulează doar în etapa de citire. */
  useEffect(() => {
    if (stage !== 'citire') {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [stage]);

  const liveMs = stage === 'citire' ? Math.max(0, nowMs - startMs) : elapsedMs;

  const pickLevel = useCallback(async (lvl: ReadingLevelDef) => {
    sfx.tap();
    setLevel(lvl);
    const t = await pickRandomText(lvl);
    setText(t);
    setStage('pregatire');
  }, []);

  const startReading = useCallback(() => {
    sfx.tap();
    setStartMs(Date.now());
    setNowMs(Date.now());
    setQIndex(0);
    setChosen(null);
    setCorrectCount(0);
    setStage('citire');
  }, []);

  const finishReading = useCallback(() => {
    sfx.ok();
    setElapsedMs(Math.max(0, Date.now() - startMs));
    setQIndex(0);
    setChosen(null);
    setCorrectCount(0);
    setStage('intrebari');
  }, [startMs]);

  const answerQuestion = useCallback(
    (idx: number) => {
      if (chosen !== null || !text) return;
      setChosen(idx);
      if (idx === text.questions[qIndex].answer) {
        sfx.ok();
        setCorrectCount((c) => c + 1);
      } else {
        sfx.bad();
      }
    },
    [chosen, qIndex, text],
  );

  const advanceQuestion = useCallback(() => {
    if (!text || !level) return;
    sfx.tap();
    if (qIndex + 1 < text.questions.length) {
      setQIndex((i) => i + 1);
      setChosen(null);
      return;
    }
    // Ultima întrebare — calculează rezultatul.
    const correctFinal =
      correctCount; // corecte deja numărate incremental (ultimul răspuns inclus)
    const words = countWords(text.text);
    const res = computeReadingSpeed(words, elapsedMs, correctFinal);
    setResult(res);
    const key = `L${level.n}`;
    const old = records[key] || 0;
    if (res.speed > old) {
      setIsRecord(true);
      const next = { ...records, [key]: res.speed };
      setRecords(next);
      saveReadRecords(userId, next);
      sfx.streak();
    } else {
      setIsRecord(false);
      sfx.match();
    }
    onResult(res, level.n);
    setStage('rezultat');
  }, [correctCount, elapsedMs, level, onResult, qIndex, records, text, userId]);

  const anotherText = useCallback(async () => {
    if (!level) return;
    sfx.tap();
    const t = await pickRandomText(level, text?.id);
    setText(t);
    setStage('pregatire');
  }, [level, text]);

  const changeLevel = useCallback(() => {
    sfx.tap();
    setLevel(null);
    setText(null);
    setResult(null);
    setStage('nivel');
  }, []);

  const words = useMemo(() => (text ? countWords(text.text) : 0), [text]);
  const question = text ? text.questions[qIndex] : null;

  return (
    <div className="anim-fade-up max-w-[880px] mx-auto">
      {/* Bară de navigare */}
      <header className="flex items-center justify-between gap-2 mb-3.5">
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onBack();
          }}
          className="toy-btn flex items-center gap-2 bg-card/95 rounded-2xl px-3 py-1.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[var(--h-253358)] font-extrabold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          {tr('Teste')}
        </button>
        <div className="flex items-center gap-2 text-[var(--h-253358)]">
          <span className="inline-block align-middle"><Glyph name="book" size={20} /></span>
          <b className="text-sm sm:text-base font-extrabold">{tr('Test de viteză de citire')}</b>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={changeLevel}
            className="toy-btn flex items-center gap-1.5 bg-card/95 rounded-2xl px-3 py-1.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[var(--h-253358)] font-extrabold text-sm"
            title={tr('Alege alt nivel')}
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">{tr('Nivel')}</span>
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* ————— ALEGEREA NIVELULUI ————— */}
      {stage === 'nivel' && (
        <section>
          <div className="bg-card/95 rounded-[22px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-3.5">
            <h2 className="text-[19px] font-extrabold text-[var(--h-253358)] m-0 mb-1">
              {tr('Alege nivelul de dificultate')}
            </h2>
            <p className="font-body text-[13px] text-[var(--h-4a5a82)] leading-snug m-0">
              {getLang() === 'ru' && (
                <span className="block mt-2 text-[11px] font-bold text-[var(--h-b45309)] bg-[var(--h-fff7ed)] rounded-[8px] px-2 py-1">
                  {tr('Textele în rusă se traduc treptat. Deocamdată se afișează originalul în română.')}
                </span>
              )}
              {tr('Vei citi un text contracronometru, apoi vei răspunde la 10 întrebări. Formula\n              este')} <b>{tr('v = (Q / T) × K')}</b>{tr(', iar rezultatul se exprimă în ')}<b>{tr('cuvinte pe minut')}</b>.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {READING_LEVELS.map((lvl) => {
              const rec = records[`L${lvl.n}`];
              return (
                <button
                  key={lvl.n}
                  type="button"
                  onClick={() => pickLevel(lvl)}
                  className="toy-btn game-card group min-h-[128px]"
                  style={
                    { '--card-bg': lvl.color, '--card-lip': lvl.lip } as React.CSSProperties
                  }
                >
                  <span
                    className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <div className="flex items-start justify-between w-full mb-1 relative">
                    <span className="text-[30px] leading-none">{lvl.emoji}</span>
                    <span className="text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2 py-0.5 rounded-full">
                      {tr('Nivelul')} {lvl.n}
                    </span>
                  </div>
                  <b className="text-[16px] font-extrabold leading-tight text-[var(--h-253358)] relative">
                    {tr(lvl.name)}
                  </b>
                  <small className="font-body text-[12px] text-[var(--h-253358)]/80 relative mb-1">
                    {tr(lvl.wordsLabel)}
                  </small>
                  <span className="mt-auto inline-block self-start text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full relative">
                    {rec ? `${tr('Record:')} ${rec} ${tr('cuv/min')}` : tr('15 texte')}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ————— PREGĂTIRE ————— */}
      {stage === 'pregatire' && level && text && (
        <section className="bg-card/95 rounded-[22px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="text-[13px] font-extrabold bg-card border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] px-2.5 py-1 rounded-full">
              {level.emoji} {tr('Nivelul')} {level.n} · {tr(level.name)}
            </span>
            <span className="text-[13px] font-extrabold bg-[var(--h-e4f3ff)] text-[var(--h-253358)] px-2.5 py-1 rounded-full">
              {words} {tr('cuvinte')}
            </span>
          </div>
          <h2 className="text-[20px] font-extrabold text-[var(--h-253358)] m-0 mb-2">{tr(text.title)}</h2>
          <ul className="font-body text-[13.5px] text-[var(--h-4a5a82)] leading-relaxed m-0 mb-3 pl-5 space-y-1">
            <li>
              {tr('Citește textul')} <b>{tr('atent și în ritmul tău')}</b> {tr('— cronometrul pornește când apeși\n              butonul verde.')}
            </li>
            <li>{tr('Când ai terminat de citit, apasă „Am terminat!” — timpul se oprește.')}</li>
            <li>
              {tr('Urmează')} <b>{tr('10 întrebări')}</b> {tr('care verifică dacă ai înțeles textul. Fiecare\n              răspuns corect adaugă 0,1 la coeficientul K.')}
            </li>
          </ul>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={startReading}
              className="toy-btn rounded-2xl bg-[var(--h-26cc6b)] text-white font-extrabold px-5 h-12 shadow-[0_4px_0_var(--h-1d9c53)] text-[15px] flex items-center gap-2"
            >
              <Clock className="w-5 h-5" />
              {tr('Pornește cronometrul')}
            </button>
            <button
              type="button"
              onClick={anotherText}
              className="toy-btn rounded-2xl bg-card text-[var(--h-253358)] font-extrabold px-4 h-12 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[14px] flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              {tr('Alt text')}
            </button>
            <button
              type="button"
              onClick={changeLevel}
              className="toy-btn rounded-2xl bg-card text-[var(--h-253358)] font-extrabold px-4 h-12 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[14px] flex items-center gap-2"
            >
              {tr('Schimbă nivelul')}
            </button>
          </div>
        </section>
      )}

      {/* ————— CITIRE ————— */}
      {stage === 'citire' && level && text && (
        <section>
          {/* P47: titlul textului e separat de cronometru; textul e în <article>, cu dimensiuni în rem (se mărește odată cu „text mare”). */}
          <div className="flex items-center gap-2 bg-deep text-white rounded-2xl px-4 py-2.5 mb-3 shadow-[0_4px_0_var(--deep-lip)]">
            <span className="text-[0.8125rem] font-extrabold">
              {level.emoji} {tr('Nivelul')} {level.n} · {tr(text.title)}
            </span>
          </div>
          <article
            aria-label={tr(text.title)}
            className="bg-card/95 rounded-[22px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-3"
          >
            <p className="prose-65 font-body text-[1rem] sm:text-[1.0625rem] leading-[1.8] text-[var(--h-253358)] m-0 whitespace-pre-wrap">
              {text.text}
            </p>
          </article>
          <p className="flex items-center justify-between gap-2 font-body text-[0.8125rem] text-[var(--h-4a5a82)] mb-3 m-0">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[var(--h-253358)] tabular-nums">
              <Clock className="w-4 h-4" aria-hidden="true" />
              {tr('Cronometru')}: {formatClock(liveMs)}
            </span>
            <span>{tr('Apasă „Am terminat!” când ai terminat — atunci se oprește.')}</span>
          </p>
          <button
            type="button"
            onClick={finishReading}
            className="toy-btn w-full rounded-2xl bg-[var(--h-26cc6b)] text-white font-extrabold h-14 shadow-[0_4px_0_var(--h-1d9c53)] text-[17px] flex items-center justify-center gap-2"
          >
            <Check className="w-6 h-6" />
            {tr('Am terminat de citit!')}
          </button>
        </section>
      )}

      {/* ————— ÎNTREBĂRI ————— */}
      {stage === 'intrebari' && text && question && (
        <section>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[13px] font-extrabold text-[var(--h-253358)]">
              {tr('Întrebarea')} {qIndex + 1} din {text.questions.length}
            </span>
            <span className="flex items-center gap-1 text-[13px] font-extrabold text-[var(--h-4a5a82)]">
              <Check className="w-4 h-4 text-[var(--h-26cc6b)]" />
              {correctCount} {tr('corecte')}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--h-eaf4fd)] overflow-hidden border border-[var(--h-cfe8f8)] mb-3">
            <div
              className="h-full w-full rounded-full transition-[clip-path] duration-300"
              style={{
                clipPath: `inset(0 ${100 - (((qIndex + (chosen !== null ? 1 : 0)) / text.questions.length) * 100)}% 0 0)`,
                background: 'linear-gradient(90deg,var(--h-26cc6b),var(--h-ffd43b),var(--h-e23b48))',
              }}
            />
          </div>
          <div className="bg-card/95 rounded-[22px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-3">
            <h2 className="text-[17px] font-extrabold text-[var(--h-253358)] m-0 mb-3 leading-snug">
              {question.q}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {question.options.map((opt, idx) => {
                const isCorrect = idx === question.answer;
                const isChosen = idx === chosen;
                let cls =
                  'toy-btn text-left bg-card border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[var(--h-253358)] font-bold text-[14.5px] px-3.5 py-3 rounded-2xl';
                if (chosen !== null) {
                  if (isCorrect) {
                    cls =
                      'text-left bg-[var(--h-e6fced)] border-2 border-[var(--h-26cc6b)] shadow-[0_3px_0_var(--h-1d9c53)] text-[var(--h-166534)] font-bold text-[14.5px] px-3.5 py-3 rounded-2xl';
                  } else if (isChosen) {
                    cls =
                      'text-left bg-[var(--h-ffe3e6)] border-2 border-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-b32733)] text-[var(--h-b32733)] font-bold text-[14.5px] px-3.5 py-3 rounded-2xl';
                  } else {
                    cls =
                      'text-left bg-card border-2 border-[var(--h-e2e8f0)] text-[var(--h-93a3c4)] font-bold text-[14.5px] px-3.5 py-3 rounded-2xl opacity-70';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => answerQuestion(idx)}
                    disabled={chosen !== null}
                    className={cls}
                  >
                    <span className="inline-flex items-start gap-2">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-[var(--h-e4f3ff)] text-[var(--h-253358)] font-extrabold text-[12px] flex items-center justify-center mt-0.5">
                        {'ABCD'[idx]}
                      </span>
                      <span className="min-w-0">{opt}</span>
                      {chosen !== null && isCorrect && (
                        <Check className="w-5 h-5 text-[var(--h-26cc6b)] shrink-0 ml-auto" />
                      )}
                      {chosen !== null && isChosen && !isCorrect && (
                        <X className="w-5 h-5 text-[var(--h-e23b48)] shrink-0 ml-auto" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {chosen !== null && (
            <button
              type="button"
              onClick={advanceQuestion}
              className="toy-btn w-full rounded-2xl bg-deep text-white font-extrabold h-13 py-3 shadow-[0_4px_0_var(--deep-lip)] text-[16px]"
            >
              {qIndex + 1 < text.questions.length ? tr('Mai departe →') : tr('Vezi rezultatul 🏁')}
            </button>
          )}
        </section>
      )}

      {/* ————— REZULTAT ————— */}
      {stage === 'rezultat' && level && text && result && (
        <section>
          <div
            className="rounded-[26px] p-5 mb-3.5 border-2 text-center"
            style={{
              background: `linear-gradient(160deg, ${level.color}, var(--h-ffffff))`,
              borderColor: level.lip,
              boxShadow: `0 6px 0 ${level.lip}`,
            }}
          >
            <div className="text-[13px] font-extrabold text-[var(--h-253358)] mb-1">
              {level.emoji} {tr('Nivelul')} {level.n} · {tr(text.title)}
            </div>
            <div className="text-[52px] leading-none font-extrabold text-[var(--h-253358)] tabular-nums">
              {result.speed}
            </div>
            <div className="text-[16px] font-extrabold text-[var(--h-253358)] mt-1">
              {tr('cuvinte pe minut')}
            </div>
            {isRecord && (
              <div className="mt-2 inline-flex items-center gap-1.5 bg-[var(--h-fff4c2)] border border-[var(--h-f5cf5b)] text-[var(--h-7a5200)] text-[12.5px] font-extrabold px-3 py-1 rounded-full">
                {tr('⭐ Record personal nou!')}
              </div>
            )}
            <p className="font-body text-[13.5px] text-[var(--h-253358)]/85 leading-snug mt-2 mb-0">
              {tr(speedMessage(result.speed))}
            </p>
          </div>

          <div className="bg-card/95 rounded-[22px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-3.5">
            <h3 className="text-[15px] font-extrabold text-[var(--h-253358)] m-0 mb-2.5">
              {tr('Cum am calculat viteza')}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
              <div className="bg-[var(--h-e4f3ff)] rounded-2xl px-3 py-2.5 text-center">
                <div className="text-[11px] font-extrabold text-[var(--h-4a5a82)] uppercase tracking-wide">
                  {tr('Q · cuvinte')}
                </div>
                <div className="text-[22px] font-extrabold text-[var(--h-253358)] tabular-nums">
                  {result.words}
                </div>
              </div>
              <div className="bg-[var(--h-e4f3ff)] rounded-2xl px-3 py-2.5 text-center">
                <div className="text-[11px] font-extrabold text-[var(--h-4a5a82)] uppercase tracking-wide">
                  {tr('T · timp')}
                </div>
                <div className="text-[22px] font-extrabold text-[var(--h-253358)] tabular-nums">
                  {formatMinutes(result.minutes)}
                </div>
                <div className="text-[10.5px] font-bold text-[var(--h-4a5a82)]">
                  {formatDuration(result.elapsedMs)} (min)
                </div>
              </div>
              <div className="bg-[var(--h-e4f3ff)] rounded-2xl px-3 py-2.5 text-center">
                <div className="text-[11px] font-extrabold text-[var(--h-4a5a82)] uppercase tracking-wide">
                  {tr('K · înțelegere')}
                </div>
                <div className="text-[22px] font-extrabold text-[var(--h-253358)] tabular-nums">
                  {formatK(result.k)}
                </div>
                <div className="text-[10.5px] font-bold text-[var(--h-4a5a82)]">
                  {result.correct}/10 {tr('corecte')}
                </div>
              </div>
              <div className="bg-[var(--h-fff4c2)] rounded-2xl px-3 py-2.5 text-center">
                <div className="text-[11px] font-extrabold text-[var(--h-7a5200)] uppercase tracking-wide">
                  {tr('v · viteza')}
                </div>
                <div className="text-[22px] font-extrabold text-[var(--h-7a5200)] tabular-nums">
                  {result.speed}
                </div>
                <div className="text-[10.5px] font-bold text-[var(--h-7a5200)]">{tr('cuv/min')}</div>
              </div>
            </div>
            <p className="m-0 mb-2 font-body text-[12px] text-[var(--h-4a5a82)] text-left">
              {tr('Calcul: T se rotunjește la 2 zecimale (minute); K = răspunsuri corecte ÷ 10.')}
            </p>
            <div className="bg-[var(--h-f3f8ff)] rounded-2xl px-3.5 py-2.5 text-center font-body text-[13px] text-[var(--h-253358)]">
              <b>{tr('v')}</b> = (Q / T) × K = ({result.words} / {formatMinutes(result.minutes)}) ×{' '}
              {formatK(result.k)} = <b>{result.speed} {tr('cuvinte/min')}</b>
              <div className="text-[11.5px] text-[var(--h-4a5a82)] mt-0.5">
                {tr('viteza fără corecție:')} {result.rawSpeed} {tr('cuvinte/min')}
              </div>
            </div>
          </div>

          <div className="bg-[var(--h-e6fced)] rounded-[22px] p-3.5 border-2 border-[var(--h-65d191)] shadow-[0_4px_0_var(--h-46bc70)] mb-3.5">
            <p className="font-body text-[12.5px] text-[var(--h-166534)] leading-snug m-0">
              <Glyph name="bulb" size={18} /> {tr(TIP_1)}
            </p>
            <p className="font-body text-[12.5px] text-[var(--h-166534)] leading-snug m-0 mt-1.5">
              <Glyph name="star" size={18} /> {tr(TIP_2)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={anotherText}
              className="toy-btn flex-1 min-w-[160px] rounded-2xl bg-[var(--h-26cc6b)] text-white font-extrabold h-12 shadow-[0_4px_0_var(--h-1d9c53)] text-[15px] flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              {tr('Alt text, același nivel')}
            </button>
            <button
              type="button"
              onClick={changeLevel}
              className="toy-btn flex-1 min-w-[160px] rounded-2xl bg-card text-[var(--h-253358)] font-extrabold h-12 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[15px] flex items-center justify-center gap-2"
            >
              {tr('Schimbă nivelul')}
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.tap();
                onBack();
              }}
              className="toy-btn flex-1 min-w-[160px] rounded-2xl bg-card text-[var(--h-253358)] font-extrabold h-12 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-[15px] flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              {tr('Teste')}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
