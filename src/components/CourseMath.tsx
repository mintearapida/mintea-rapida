// ─────────────────────────────────────────────────────────────────
// Curs: Matematică pentru clasele 1–4.
// Flux: capitole → teorie → exerciții rezolvate → încearcă tu! → stele.
// Conținutul (RO+RU) vine din courseMath.ts; UI-ul are tr() + dicționar.
// ─────────────────────────────────────────────────────────────────
import { useCallback, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Lightbulb,
  PencilLine,
  RotateCcw,
  Star,
  Target,
} from 'lucide-react';
import { tr, useLang } from '../lib/i18n';
import { sfx } from '../lib/sound';
import {
  MATH_COURSE,
  PRACTICE_ROUND,
  loadCourseProgress,
  pickPracticeRound,
  rezultat,
  saveCourseProgress,
  starsFor,
  type LangText,
} from '../lib/courseMath';
import { Emoji, Glyph } from "./Glyph";
import { StatusMessage } from "./StatusMessage";
import { ToyButton } from './ToyButton';

interface CourseMathProps {
  onHome?: () => void;
}

type Screen = 'home' | 'chapter' | 'theory' | 'solved' | 'practice' | 'done';

const BTN =
  'toy-btn bg-card/95 rounded-2xl border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] font-extrabold text-[var(--h-253358)]';

/** Stare onestă pentru o listă de lecții goală (capitol în pregătire) — fără rușine, fără crash. */
function EmptyLessons({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <>
      <div className="flex items-center gap-2 mb-3">
        <button type="button" className="toy-btn toy-icon-btn" onClick={onBack} aria-label={tr('Înapoi')}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-extrabold text-[var(--h-253358)]">{label}</span>
      </div>
      <div className="bg-card/95 rounded-3xl p-6 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] text-center">
        <p className="font-body text-base text-[var(--h-4a5a82)] m-0">
          {tr('Conținutul se pregătește. Revenim curând!')}
        </p>
        <button type="button" className={`${BTN} mt-4 w-full py-3 text-base`} onClick={onBack}>
          {tr('Înapoi la capitol')}
        </button>
      </div>
    </>
  );
}

export function CourseMath({ onHome }: CourseMathProps) {
  const lang = useLang();
  const pick = useCallback((v: LangText): string => (lang === 'ru' ? v.ru : v.ro), [lang]);

  const [screen, setScreen] = useState<Screen>('home');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [chIdx, setChIdx] = useState(0);
  const [thIdx, setThIdx] = useState(0);
  const [svIdx, setSvIdx] = useState(0);
  const [prIdx, setPrIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [attempted, setAttempted] = useState(false);
  /** Încercările pe întrebarea curentă (prima contează pentru scor). */
  const [attempts, setAttempts] = useState<boolean[]>([]);
  /** Răspunsul corect se arată abia la final (după indiciu/reîncercări). */
  const [revealed, setRevealed] = useState(false);
  /** Încercările fiecărei întrebări din rundă — pentru „din prima” vs „cu ajutor”. */
  const [outcomes, setOutcomes] = useState<boolean[][]>([]);
  const [summary, setSummary] = useState({ direct: 0, asistat: 0 });
  const [score, setScore] = useState(0);
  const [round, setRound] = useState<number[]>([]);
  const [progress, setProgress] = useState(() => loadCourseProgress());

  const course = MATH_COURSE;
  const ch = course.chapters[chIdx];
  const practice = ch.practice;
  const total = Math.min(PRACTICE_ROUND, practice.length);
  const cur = practice[round[prIdx]] ?? practice[0];

  const openChapter = (i: number) => {
    sfx.tap();
    setChIdx(i);
    setScreen('chapter');
  };

  const goTheory = () => {
    sfx.tap();
    setThIdx(0);
    setScreen('theory');
  };

  const goSolved = () => {
    sfx.tap();
    setSvIdx(0);
    setScreen('solved');
  };

  const goPractice = () => {
    sfx.tap();
    const r = pickPracticeRound(progress.seen[ch.id], practice.length);
    setRound(r);
    setPrIdx(0);
    setPicked(null);
    setAttempted(false);
    setAttempts([]);
    setRevealed(false);
    setOutcomes([]);
    setSummary({ direct: 0, asistat: 0 });
    setScore(0);
    // marchează întrebările trase ca „văzute" — runda următoare aduce altele
    const seen = { ...progress.seen, [ch.id]: [...(progress.seen[ch.id] ?? []), ...r] };
    const wip = { ...progress.wip, [ch.id]: { round: r, idx: 0, score: 0 } };
    saveCourseProgress({ scores: progress.scores, seen, wip });
    setProgress({ scores: progress.scores, seen, wip });
    setScreen('practice');
  };

  /** Reiau rundă întreruptă: aceleași întrebări, de la poziția salvată. */
  const resumePractice = () => {
    sfx.tap();
    const w = progress.wip[ch.id];
    if (!w) {
      goPractice();
      return;
    }
    setRound(w.round);
    setPrIdx(Math.min(w.idx, w.round.length - 1));
    setPicked(null);
    setAttempted(false);
    setAttempts([]);
    setRevealed(false);
    setScore(w.score);
    setScreen('practice');
  };

  const retryQuestion = () => {
    sfx.tap();
    setPicked(null);
    setRevealed(false);
    // `attempted` rămâne adevărat: răspunsul corect a doua oară nu mai adaugă puncte
  };

  const nextTheory = () => {
    sfx.tap();
    if (thIdx < ch.theory.length - 1) setThIdx(thIdx + 1);
    else goSolved();
  };

  const nextSolved = () => {
    sfx.tap();
    if (svIdx < ch.solved.length - 1) setSvIdx(svIdx + 1);
    else goPractice();
  };

  const pickOption = (i: number) => {
    if (picked !== null) return;
    const ok = i === cur.correctIdx;
    setPicked(i);
    setAttempts([...attempts, ok]);
    if (ok) {
      sfx.ok();
      // punctul se acordă numai la prima încercare a întrebării
      if (!attempted) setScore(score + 1);
    } else {
      sfx.bad();
      if (!attempted) setAttempted(true);
      // Prima greșeală arată indiciul (dacă există); a doua arată răspunsul.
      if (cur.hint && attempts.length >= 1) setRevealed(true);
    }
  };

  const finishPractice = (all: boolean[][] = [...outcomes, attempts]) => {
    const stars = starsFor(score, total);
    if (stars >= 3) sfx.record();
    else if (stars >= 1) sfx.finish();
    const scores = { ...progress.scores };
    scores[ch.id] = Math.max(scores[ch.id] ?? 0, score);
    // runda s-a terminat: nu mai e nimic de reluat
    const wip = { ...progress.wip };
    delete wip[ch.id];
    saveCourseProgress({ scores, seen: progress.seen, wip });
    setProgress({ scores, seen: progress.seen, wip });
    // recapitulare: corecte din prima vs. rezolvate cu ajutor (fără puncte competitive)
    const kinds = all.map(rezultat);
    setSummary({
      direct: kinds.filter((k) => k === 'direct').length,
      asistat: kinds.filter((k) => k === 'asistat').length,
    });
    setScreen('done');
  };

  const nextPractice = () => {
    sfx.tap();
    const all = [...outcomes, attempts];
    setOutcomes(all);
    if (prIdx < total - 1) {
      const next = prIdx + 1;
      setPrIdx(next);
      setPicked(null);
      setAttempted(false);
      setAttempts([]);
      setRevealed(false);
      // salvez poziția: la revenire — „Continuă de la întrebarea N"
      const wip = { ...progress.wip, [ch.id]: { round, idx: next, score } };
      saveCourseProgress({ scores: progress.scores, seen: progress.seen, wip });
      setProgress({ scores: progress.scores, seen: progress.seen, wip });
    } else {
      finishPractice(all);
    }
  };

  const backToChapter = () => {
    sfx.tap();
    setScreen('chapter');
  };

  const backToHome = () => {
    sfx.tap();
    setScreen('home');
  };

  const best = progress.scores[ch.id];
  const doneStars = starsFor(score, total);
  // Gard: liste goale (capitol fără lecții) — stare onestă, nu crash pe indexul 0.
  if (screen === 'theory' && ch.theory.length === 0) {
    return (
      <div className="anim-fade-up max-w-[880px] mx-auto">
        <EmptyLessons label={`${pick(ch.title)} · ${tr('Teorie')}`} onBack={backToChapter} />
      </div>
    );
  }
  if (screen === 'solved' && ch.solved.length === 0) {
    return (
      <div className="anim-fade-up max-w-[880px] mx-auto">
        <EmptyLessons label={`${pick(ch.title)} · ${tr('Exerciții rezolvate')}`} onBack={backToChapter} />
      </div>
    );
  }
  if (screen === 'practice' && !cur) {
    return (
      <div className="anim-fade-up max-w-[880px] mx-auto">
        <EmptyLessons label={`${pick(ch.title)} · ${tr('Încearcă tu!')}`} onBack={backToChapter} />
      </div>
    );
  }
  // Pilot de feedback (ghid V2.0, pasul 6): la greșeală — indiciul, nu direct
  // răspunsul; răspunsul corect se arată când întrebarea se închide.
  const solved = picked !== null && !!cur && picked === cur.correctIdx;
  const showAnswer = picked !== null && (solved || revealed || !cur?.hint);
  const showHint = picked !== null && !solved && !revealed && !!cur?.hint;

  return (
    <div className="anim-fade-up max-w-[880px] mx-auto">
      {/* ==================== HOME: copertă + capitole ==================== */}
      {screen === 'home' && (
        <>
          <div
            className="bg-card/95 rounded-3xl overflow-hidden border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]"
          >
            <Image
              src={course.img}
              alt=""
              width={1080}
              height={432}
              className="w-full h-44 sm:h-52 object-cover"
            />
            <div className="p-6 text-center">
              <h2 className="hub-title m-0">
                <Emoji code={course.icon} size={22} /> {pick(course.title)}
              </h2>
              <p className="font-body hub-instr mt-4 mb-0">
                {pick(course.desc)}
              </p>
            </div>
          </div>

          <h3 className="hub-sub mt-6 mb-4">
            {tr('Toate capitolele')}
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {course.chapters.map((c, i) => {
              const st = starsFor(progress.scores[c.id] ?? 0, total);
              const hasScore = progress.scores[c.id] !== undefined;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => openChapter(i)}
                  className="text-left rounded-3xl p-4 flex items-center gap-3 border-2 transition-transform active:scale-[0.98]"
                  style={{
                    background: c.color,
                    borderColor: c.lip,
                    boxShadow: `0 5px 0 ${c.lip}`,
                  }}
                >
                  <span className="leading-none shrink-0"><Emoji code={c.icon} size={36} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block hub-sub">
                      {pick(c.title)}
                    </span>
                    <span className="inline-block mt-1 text-[11px] font-extrabold bg-card/70 text-[var(--h-4a5a82)] px-2.5 py-0.5 rounded-full">
                      <Glyph name="book" size={18} /> {pick(c.grade)}
                    </span>
                    {hasScore && (
                      <span className="ml-1.5 inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[var(--h-253358)]">
                        {Array.from({ length: 3 }, (_, k) => (
                          <Star
                            key={k}
                            className={`w-3.5 h-3.5 ${k < st ? 'fill-[var(--h-ffe470)] text-[var(--h-ffc882)]' : 'text-[var(--h-4a5a82)]/40'}`}
                          />
                        ))}
                      </span>
                    )}
                  </span>
                  <ChevronRight className="w-5 h-5 shrink-0 text-[var(--h-4a5a82)]" />
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* ==================== CHAPTER: meniul capitolului ==================== */}
      {screen === 'chapter' && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <button type="button" className="toy-btn toy-icon-btn" onClick={backToHome} aria-label={tr('Înapoi')}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-[var(--h-253358)]">{tr('Toate capitolele')}</span>
          </div>

          <div
            className="rounded-3xl overflow-hidden border-2"
            style={{ borderColor: ch.lip, boxShadow: `0 5px 0 ${ch.lip}` }}
          >
            <Image src={ch.img} alt="" width={1080} height={388} className="w-full h-36 object-cover" />
            <div className="p-4" style={{ background: ch.color }}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center"><Emoji code={ch.icon} size={28} /></span>
                <h2 className="hub-title m-0">{pick(ch.title)}</h2>
                <span className="text-[11px] font-extrabold bg-card/70 text-[var(--h-4a5a82)] px-2.5 py-0.5 rounded-full">
                  <Glyph name="book" size={18} /> {pick(ch.grade)}
                </span>
              </div>
              <p className="font-body text-base font-bold text-[var(--h-253358)] leading-relaxed mt-2 mb-0">
                {pick(ch.intro)}
              </p>
              {best !== undefined && (
                <p className="text-xs font-extrabold text-[var(--h-253358)] mt-2 mb-0 flex items-center gap-1">
                  {tr('Cel mai bun scor:')} {best}/{total}
                  <span className="inline-flex items-center gap-0.5 ml-1">
                    {Array.from({ length: 3 }, (_, k) => (
                      <Star
                        key={k}
                        className={`w-3.5 h-3.5 ${k < starsFor(best, total) ? 'fill-[var(--h-ffe470)] text-[var(--h-ffc882)]' : 'text-[var(--h-4a5a82)]/40'}`}
                      />
                    ))}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
            <ToyButton
              oneShot
              onClick={goTheory}
              disabled={ch.theory.length === 0}
              classes={`bg-card/95 rounded-3xl p-4 flex items-center gap-3 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] transition-transform ${ch.theory.length === 0 ? 'opacity-60' : 'active:scale-[0.98]'}`}
            >
              <span className="w-11 h-11 rounded-2xl bg-[var(--h-a3d2f7)] flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-[var(--h-253358)]" />
              </span>
              <span className="flex-1 text-left">
                <span className="block hub-sub">{tr('Teorie')}</span>
                <span className="block text-base font-bold font-body text-[var(--h-4a5a82)]">
                  {ch.theory.length === 0 ? tr('în pregătire') : <>{ch.theory.length} × <Glyph name="book" size={18} /> {tr('lecții scurte')}</>}
                </span>
              </span>
              {ch.theory.length > 0 && <ChevronRight className="w-5 h-5 text-[var(--h-4a5a82)]" />}
            </ToyButton>

            <ToyButton
              oneShot
              onClick={goSolved}
              disabled={ch.solved.length === 0}
              classes={`bg-card/95 rounded-3xl p-4 flex items-center gap-3 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] transition-transform ${ch.solved.length === 0 ? 'opacity-60' : 'active:scale-[0.98]'}`}
            >
              <span className="w-11 h-11 rounded-2xl bg-[var(--h-83eba6)] flex items-center justify-center shrink-0">
                <PencilLine className="w-6 h-6 text-[var(--h-253358)]" />
              </span>
              <span className="flex-1 text-left">
                <span className="block hub-sub">
                  {tr('Exerciții rezolvate')}
                </span>
                <span className="block text-base font-bold font-body text-[var(--h-4a5a82)]">
                  {ch.solved.length === 0 ? tr('în pregătire') : <>{ch.solved.length} × <Glyph name="pen" size={18} /> {tr('cu pași explicați')}</>}
                </span>
              </span>
              {ch.solved.length > 0 && <ChevronRight className="w-5 h-5 text-[var(--h-4a5a82)]" />}
            </ToyButton>

            <div className="bg-card/95 rounded-3xl p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
              {ch.practice.length === 0 ? (
                <div className="w-full flex items-center gap-3 opacity-60">
                  <span className="w-11 h-11 rounded-2xl bg-[var(--h-ffe470)] flex items-center justify-center shrink-0">
                    <Target className="w-6 h-6 text-[var(--h-253358)]" />
                  </span>
                  <span className="flex-1 text-left">
                    <span className="block hub-sub">{tr('Încearcă tu!')}</span>
                    <span className="block text-base font-bold font-body text-[var(--h-4a5a82)]">
                      {tr('în pregătire')}
                    </span>
                  </span>
                </div>
              ) : progress.wip[ch.id] && progress.wip[ch.id].idx > 0 ? (
                <>
                  <ToyButton
                    oneShot
                    onClick={resumePractice}
                    classes="w-full flex items-center gap-3 transition-transform active:scale-[0.98]"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-[var(--h-ffe470)] flex items-center justify-center shrink-0">
                      <Target className="w-6 h-6 text-[var(--h-253358)]" />
                    </span>
                    <span className="flex-1 text-left">
                      <span className="block hub-sub">
                        {tr('Continuă de la întrebarea {n}').replace('{n}', String(progress.wip[ch.id].idx + 1))}
                      </span>
                      <span className="block text-base font-bold font-body text-[var(--h-4a5a82)]">
                        {tr('rundă întreruptă')} · <Glyph name="star" size={16} /> {progress.wip[ch.id].score}/{total}
                      </span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-[var(--h-4a5a82)]" />
                  </ToyButton>
                  {/* P35 — înlocuirea rundei întrerupte cere confirmare explicită */}
                  {confirmReplace ? (
                    <div role="alertdialog" aria-labelledby="replace-round-title" className="mt-2 rounded-2xl border-2 border-[var(--h-ffe28a)] bg-[var(--h-fff4c2)] p-3">
                      <p id="replace-round-title" className="m-0 font-body text-sm font-bold text-[var(--h-6e5200)]">
                        {tr('Runda întreruptă se pierde dacă începi una nouă. Continui?')}
                      </p>
                      <div className="mt-2 flex gap-2 flex-wrap">
                        <ToyButton oneShot onClick={goPractice} classes="px-3 py-1.5 rounded-xl text-sm font-extrabold">
                          {tr('Da, rundă nouă')}
                        </ToyButton>
                        <ToyButton oneShot onClick={() => setConfirmReplace(false)} classes="px-3 py-1.5 rounded-xl text-sm font-extrabold">
                          {tr('Nu, reiau runda')}
                        </ToyButton>
                      </div>
                    </div>
                  ) : (
                    <ToyButton
                      oneShot
                      onClick={() => setConfirmReplace(true)}
                      classes="mt-2 w-full text-left text-base font-extrabold text-[var(--h-5b6a91)] underline underline-offset-2 py-1"
                    >
                      {tr('Începe o rundă nouă')}
                    </ToyButton>
                  )}
                </>
              ) : (
                <ToyButton
                  oneShot
                  onClick={goPractice}
                  classes="w-full flex items-center gap-3 transition-transform active:scale-[0.98]"
                >
                  <span className="w-11 h-11 rounded-2xl bg-[var(--h-ffe470)] flex items-center justify-center shrink-0">
                    <Target className="w-6 h-6 text-[var(--h-253358)]" />
                  </span>
                  <span className="flex-1 text-left">
                    <span className="block hub-sub">{tr('Încearcă tu!')}</span>
                    <span className="block text-base font-bold font-body text-[var(--h-4a5a82)]">
                      <Glyph name="target" size={18} /> {ch.practice.length} {tr('întrebări')} · {total} {tr('per rundă')}
                    </span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-[var(--h-4a5a82)]" />
                </ToyButton>
              )}
            </div>
          </div>
        </>
      )}

      {/* ==================== THEORY ==================== */}
      {screen === 'theory' && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <button type="button" className="toy-btn toy-icon-btn" onClick={backToChapter} aria-label={tr('Înapoi')}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-[var(--h-253358)] flex-1">
              <Emoji code={ch.icon} size={20} /> {pick(ch.title)} · {tr('Teorie')}
            </span>
            <span className="text-xs font-extrabold text-[var(--h-4a5a82)]">
              {thIdx + 1}/{ch.theory.length}
            </span>
          </div>

          <div className="h-2 rounded-full bg-[var(--h-bfe2f5)] overflow-hidden mb-4">
            <div
              className="h-full w-full rounded-full transition-[clip-path] duration-300"
              style={{ clipPath: `inset(0 ${100 - (((thIdx + 1) / ch.theory.length) * 100)}% 0 0)`, background: ch.color }}
            />
          </div>

          <div className="bg-card/95 rounded-3xl p-6 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
            <div className="flex items-start gap-3">
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-[var(--h-253358)] shrink-0"
                style={{ background: ch.color }}
              >
                {thIdx + 1}
              </span>
              <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 leading-snug">
                {pick(ch.theory[thIdx].title)}
              </h2>
            </div>
            <p className="prose-65 font-body text-base text-[var(--h-253358)] leading-relaxed mt-3 mb-0 whitespace-pre-line">
              {pick(ch.theory[thIdx].body)}
            </p>
            {ch.theory[thIdx].example && (
              <div className="mt-4 rounded-2xl border-2 border-dashed border-[var(--h-8ec5e8)] p-3.5 bg-[var(--h-bfe2f5)]/30">
                <div className="text-base font-extrabold text-[var(--h-4a5a82)] mb-1">
                  <Glyph name="clipboard" size={18} /> {tr('Exemplu')}
                </div>
                <div className="prose-65 font-body text-base text-[var(--h-253358)] leading-relaxed whitespace-pre-line">
                  {pick(ch.theory[thIdx].example!)}
                </div>
              </div>
            )}
          </div>

          {thIdx === ch.theory.length - 1 && (
            <div className="rounded-3xl p-5 mt-3 border-2 border-[var(--h-ffc882)] bg-[var(--h-ffe470)]/40">
              <div className="font-extrabold text-[var(--h-253358)] mb-1.5"><Glyph name="star" size={18} /> {tr('Știai că?')}</div>
              <p className="font-body text-base text-[var(--h-253358)] leading-relaxed m-0">{pick(ch.fact)}</p>
            </div>
          )}

          <div className="flex gap-2.5 mt-4">
            <button
              type="button"
              className={`${BTN} flex-1 py-3 text-base`}
              onClick={backToChapter}
            >
              {tr('Înapoi la capitol')}
            </button>
            <button
              type="button"
              className={`${BTN} flex-[2] py-3 text-base flex items-center justify-center gap-1.5`}
              onClick={nextTheory}
            >
              {thIdx < ch.theory.length - 1 ? tr('Următorul') : tr('Continuă')}{' '}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}

      {/* ==================== SOLVED ==================== */}
      {screen === 'solved' && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <button type="button" className="toy-btn toy-icon-btn" onClick={backToChapter} aria-label={tr('Înapoi')}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-[var(--h-253358)] flex-1">
              <Emoji code={ch.icon} size={20} /> {pick(ch.title)} · {tr('Exerciții rezolvate')}
            </span>
            <span className="text-xs font-extrabold text-[var(--h-4a5a82)]">
              {svIdx + 1}/{ch.solved.length}
            </span>
          </div>

          <div className="h-2 rounded-full bg-[var(--h-bfe2f5)] overflow-hidden mb-4">
            <div
              className="h-full w-full rounded-full transition-[clip-path] duration-300"
              style={{ clipPath: `inset(0 ${100 - (((svIdx + 1) / ch.solved.length) * 100)}% 0 0)`, background: ch.color }}
            />
          </div>

          <div className="bg-card/95 rounded-3xl p-6 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
            <div className="text-base font-extrabold text-[var(--h-4a5a82)] mb-1.5">
              <Glyph name="pen" size={18} /> {tr('Exercițiul')} {svIdx + 1}
            </div>
            <p className="font-extrabold text-[17px] text-[var(--h-253358)] leading-snug m-0">
              {pick(ch.solved[svIdx].problem)}
            </p>
            <ul className="list-none p-0 m-0 mt-4 space-y-2.5">
              {ch.solved[svIdx].steps.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold text-[var(--h-253358)] shrink-0"
                    style={{ background: ch.color }}
                  >
                    {i + 1}
                  </span>
                  <span className="font-body text-base text-[var(--h-253358)] leading-relaxed pt-0.5">
                    {pick(s)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-2xl border-2 border-[var(--h-83eba6)] p-3.5 flex items-center gap-2.5">
              <span className="inline-block align-middle"><Glyph name="check" size={24} /></span>
              <span>
                <span className="block text-xs font-extrabold text-[var(--h-4a5a82)]">{tr('Răspuns')}</span>
                <span className="block font-extrabold text-[17px] text-[var(--h-253358)]">
                  {pick(ch.solved[svIdx].answer)}
                </span>
              </span>
            </div>
          </div>

          <div className="flex gap-2.5 mt-4">
            <button
              type="button"
              className={`${BTN} flex-1 py-3 text-base`}
              onClick={backToChapter}
            >
              {tr('Înapoi la capitol')}
            </button>
            <button
              type="button"
              className={`${BTN} flex-[2] py-3 text-base flex items-center justify-center gap-1.5`}
              onClick={nextSolved}
            >
              {svIdx < ch.solved.length - 1 ? tr('Următorul') : tr('Încearcă tu!')}{' '}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}

      {/* ==================== PRACTICE ==================== */}
      {screen === 'practice' && (
        <>
          <div className="flex items-center gap-2 mb-3">
            <button type="button" className="toy-btn toy-icon-btn" onClick={backToChapter} aria-label={tr('Înapoi')}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-[var(--h-253358)] flex-1">
              <Emoji code={ch.icon} size={20} /> {pick(ch.title)} · {tr('Încearcă tu!')}
            </span>
            <span className="text-xs font-extrabold text-[var(--h-4a5a82)]">
              <Glyph name="star" size={18} /> {score}/{total}
            </span>
          </div>

          <div className="h-2 rounded-full bg-[var(--h-bfe2f5)] overflow-hidden mb-4">
            <div
              className="h-full w-full rounded-full transition-[clip-path] duration-300"
              style={{ clipPath: `inset(0 ${100 - (((prIdx + 1) / total) * 100)}% 0 0)`, background: ch.color }}
            />
          </div>

          <div className="bg-card/95 rounded-3xl p-6 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
            <div className="text-base font-extrabold text-[var(--h-4a5a82)] mb-1.5">
              <Glyph name="target" size={18} /> {tr('Întrebarea')} {prIdx + 1}/{total}
            </div>
            <p className="font-extrabold text-[17px] text-[var(--h-253358)] leading-snug m-0">
              {pick(cur.q)}
            </p>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              {cur.options.map((o, i) => {
                const isCorrect = i === cur.correctIdx;
                const isPicked = i === picked;
                let cls = 'border-[var(--h-bfe2f5)] bg-card/60';
                if (picked !== null) {
                  if (showAnswer && isCorrect) cls = 'border-[var(--h-83eba6)] bg-[var(--h-83eba6)]/30';
                  else if (isPicked && !isCorrect) cls = 'border-[var(--h-ffa4a4)] bg-[var(--h-ffa4a4)]/25';
                  else cls = 'border-[var(--h-bfe2f5)] bg-card/60 opacity-50';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => pickOption(i)}
                    className={`rounded-2xl border-2 px-3 py-3.5 font-extrabold text-[16px] text-[var(--h-253358)] transition-[background-color,border-color,box-shadow,transform] ${cls} ${picked === null ? 'active:scale-[0.97]' : ''}`}
                  >
                    {showAnswer && isCorrect && <Glyph name="check" size={16} />}{' '}
                    {picked !== null && isPicked && !isCorrect && <Glyph name="multiply" size={16} />}{' '}
                    {pick(o)}
                  </button>
                );
              })}
            </div>

            {showHint && (
              <div className="mt-4 rounded-2xl border-2 border-[var(--h-ffc882)] p-3.5 bg-[var(--h-ffe470)]/25 font-body text-base text-[var(--h-253358)] leading-relaxed">
                <Lightbulb className="w-4 h-4 inline-block mr-1 -mt-0.5 text-[var(--h-ffc882)]" />
                <b>{tr('Indiciu')}:</b> {pick(cur.hint!)}
              </div>
            )}
            {showAnswer && (
              <div className="mt-4">
                {solved ? (
                  <div className="font-extrabold text-[var(--h-253358)] text-base"><Glyph name="check" size={18} /> {tr('Corect!')}</div>
                ) : (
                  <div className="font-extrabold text-[var(--h-253358)] text-base">
                    <Glyph name="multiply" size={18} /> {tr('Răspunsul corect este:')} {pick(cur.options[cur.correctIdx])}
                  </div>
                )}
                <div className="mt-2 rounded-2xl border-2 border-dashed border-[var(--h-8ec5e8)] p-3.5 bg-[var(--h-bfe2f5)]/30 font-body text-base text-[var(--h-253358)] leading-relaxed">
                  <Lightbulb className="w-4 h-4 inline-block mr-1 -mt-0.5 text-[var(--h-ffc882)]" />
                  {pick(cur.expl)}
                </div>
              </div>
            )}
          </div>

          {picked !== null && (
            <div className="flex gap-2.5 mt-4">
              {showHint && (
                <>
                  <button
                    type="button"
                    className={`${BTN} flex-1 py-3.5 text-base flex items-center justify-center gap-1.5`}
                    onClick={retryQuestion}
                  >
                    <RotateCcw className="w-4 h-4" /> {tr('Încearcă din nou')}
                  </button>
                  <button
                    type="button"
                    className="flex-1 bg-card/95 border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] shadow-[0_3px_0_var(--h-8ec5e8)] py-3.5 text-base flex items-center justify-center gap-1.5 rounded-2xl font-extrabold transition-transform active:translate-y-0.5"
                    onClick={() => {
                      sfx.tap();
                      setRevealed(true);
                    }}
                  >
                    {tr('Vezi răspunsul')}
                  </button>
                </>
              )}
              {showAnswer && (
                <>
                  {!solved && (
                    <button
                      type="button"
                      className={`${BTN} flex-1 py-3.5 text-base flex items-center justify-center gap-1.5`}
                      onClick={retryQuestion}
                    >
                      <RotateCcw className="w-4 h-4" /> {tr('Încearcă din nou')}
                    </button>
                  )}
                  <button
                    type="button"
                    className={`${!solved ? 'flex-1 bg-card/95 border-2 border-[var(--h-bfe2f5)] text-[var(--h-253358)] shadow-[0_3px_0_var(--h-8ec5e8)]' : BTN} py-3.5 text-base flex items-center justify-center gap-1.5 rounded-2xl font-extrabold transition-transform active:translate-y-0.5`}
                    onClick={nextPractice}
                  >
                    {prIdx < total - 1 ? tr('Următorul') : tr('Vezi rezultatul')}{' '}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}

      {/* ==================== DONE: stele ==================== */}
      {screen === 'done' && (
        <>
          <div className="bg-card/95 rounded-3xl p-7 pt-9 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
            <div className="flex justify-center gap-2 mb-4">
              {Array.from({ length: 3 }, (_, k) => (
                <Star
                  key={k}
                  className={`w-12 h-12 anim-float ${k < doneStars ? 'fill-[var(--h-ffe470)] text-[var(--h-ffc882)]' : 'text-[var(--h-4a5a82)]/30'}`}
                  style={{ animationDelay: `${k * 0.15}s` }}
                />
              ))}
            </div>
            <StatusMessage
              tone={doneStars >= 2 ? 'success' : 'info'}
              announce
              title={tr('Rundă încheiată')}
              message={
                doneStars >= 3
                  ? tr('Felicitări! Ești campion la capitolul acesta! 🏆')
                  : doneStars === 2
                    ? tr('Bravo! Mai exersează puțin și vei lua 3 stele! 🌟')
                    : doneStars === 1
                      ? tr('Bun început! Rezolvă din nou și vei progresa! 💪')
                      : tr('Nu-i nimic! Încearcă din nou — vei reuși! 🤗')
              }
              className="text-left"
            />
            <p className="font-body text-lg text-[var(--h-4a5a82)] mt-2.5 mb-0">
              {tr('Scorul tău:')} {score} {tr('din')} {total}
            </p>
            <div className="flex items-center justify-center flex-wrap gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 bg-[var(--h-83eba6)]/30 text-[var(--h-253358)] text-xs font-extrabold px-3 py-1.5 rounded-full">
                <Glyph name="check" size={15} /> {tr('Răspunsuri corecte din prima:')} {summary.direct}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[var(--h-bfe2f5)] text-[var(--h-253358)] text-xs font-extrabold px-3 py-1.5 rounded-full">
                <Lightbulb className="w-3.5 h-3.5" /> {tr('Rezolvate cu ajutor:')} {summary.asistat}
              </span>
            </div>
          </div>

          <div className="flex gap-2.5 mt-4">
            <ToyButton
              oneShot
              classes={`${BTN} flex-1 py-3 text-base flex items-center justify-center gap-1.5`}
              onClick={goPractice}
            >
              <RotateCcw className="w-4 h-4" /> {tr('Rezolvă din nou')}
            </ToyButton>
            <button
              type="button"
              className={`${BTN} flex-1 py-3 text-base`}
              onClick={backToChapter}
            >
              {tr('Înapoi la capitol')}
            </button>
          </div>
          <button
            type="button"
            className={`${BTN} w-full py-3 text-base mt-2.5`}
            onClick={backToHome}
          >
            <Glyph name="count" size={18} /> {tr('Toate capitolele')}
          </button>
          {onHome && (
            <button
              type="button"
              className={`${BTN} w-full py-3 text-base mt-2.5`}
              onClick={() => {
                sfx.tap();
                onHome();
              }}
            >
              <Glyph name="house" size={18} /> {tr('Înapoi acasă')}
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default CourseMath;
