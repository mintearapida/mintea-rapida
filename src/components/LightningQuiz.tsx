// LightningQuiz — motorul fulger de 5 întrebări folosit de Provocarea zilei
// și de duelurile cu link. Întrebările se generează determinist din (seed,
// items), deci ambii jucători văd identic. Cronometrul măsoară TIMP ACTIV
// (se oprește când pagina e ascunsă) — corect pentru compararea scorurilor.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tr } from "../lib/i18n";
import { sfx } from "../lib/sound";
import {
  CHALLENGE_SIZE,
  QUESTION_TIME_MS,
  generateChallengeQuestions,
  type ChallengeItem,
} from "../lib/dailyChallenge";
import { Glyph } from "./Glyph";
import { advanceClock, claimOutcome, isExpired, startClock, type QuizClock } from "../lib/quizClock";

export interface LightningResult {
  correct: number;
  total: number;
  /** Timp activ cumulat (ms). */
  timeMs: number;
}

export interface LightningQuizProps {
  items: ChallengeItem[];
  seed: number;
  /** Eticheta de sus (ex. „Provocarea zilei”). */
  label: string;
  /** Scorul adversarului de bătut (afișat în timpul jocului). */
  opponent?: { name: string; correct: number; timeMs: number } | null;
  onFinish: (r: LightningResult) => void;
}

type Phase = "question" | "feedback";

export function LightningQuiz({
  items,
  seed,
  label,
  opponent,
  onFinish,
}: LightningQuizProps) {
  const questions = useMemo(
    () => generateChallengeQuestions(items, seed),
    [items, seed],
  );
  const [qIndex, setQIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("question");
  const [picked, setPicked] = useState<number | null>(null);
  // P56: anunț o singură dată, după alegere (nu înainte și nu la fiecare secundă).
  const [announce, setAnnounce] = useState("");
  const [revealTimeout, setRevealTimeout] = useState(false);
  // Afișajul cronometrului: se resetează la randare când se schimbă întrebarea
  // (pattern React de ajustare a stării — fără setState sincron în efect).
  const [display, setDisplay] = useState({ qi: 0, remainMs: QUESTION_TIME_MS });

  const totalRef = useRef(0);
  // P43: ceasul întrebării și poarta rezultatului (vezi lib/quizClock.ts).
  const clockRef = useRef<QuizClock>(startClock(0));
  const gateRef = useRef({ settled: false });
  const visible = useRef(true);
  // Evaluează ceasul; întoarce false dacă întrebarea a expirat (o singură dată).
  const measure = useCallback(() => {
    const prev = clockRef.current.elapsedMs;
    clockRef.current = advanceClock(clockRef.current, performance.now(), visible.current, QUESTION_TIME_MS);
    totalRef.current += clockRef.current.elapsedMs - prev;
    const left = QUESTION_TIME_MS - clockRef.current.elapsedMs;
    setDisplay((d) => ({ qi: d.qi, remainMs: left }));
    if (!isExpired(clockRef.current, QUESTION_TIME_MS)) return true;
    const claim = claimOutcome(gateRef.current);
    gateRef.current = claim.gate;
    if (claim.accepted) {
      setPicked(null);
      setRevealTimeout(true);
      setPhase("feedback");
      sfx.bad();
    }
    return false;
  }, []);
  const doneRef = useRef(false);
  const correctRef = useRef(0);

  const question = questions[Math.min(qIndex, questions.length - 1)];

  // La schimbarea întrebării, afișajul se resetează la randare.
  if (display.qi !== qIndex) {
    setDisplay({ qi: qIndex, remainMs: QUESTION_TIME_MS });
  }

  // ── Cronometru activ pe întrebare (se oprește când tab-ul e ascuns) ──
  useEffect(() => {
    if (phase !== "question") return;
    clockRef.current = startClock(performance.now());
    gateRef.current = { settled: false };

    visible.current = !document.hidden;
    const change = () => {
      if (!gateRef.current.settled) measure();
      visible.current = !document.hidden;
    };
    document.addEventListener("visibilitychange", change);
    const id = window.setInterval(() => {
      if (visible.current && !gateRef.current.settled) measure();
    }, 100);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", change);
    };
  }, [phase, qIndex, measure]);

  // ── Avans spre următoarea întrebare după feedback ──────────────
  useEffect(() => {
    if (phase !== "feedback") return;
    const id = window.setTimeout(() => {
      if (doneRef.current) return;
      if (qIndex + 1 >= questions.length) {
        doneRef.current = true;
        onFinish({
          correct: correctRef.current,
          total: questions.length,
          timeMs: Math.round(totalRef.current),
        });
        return;
      }
      setQIndex((i) => i + 1);
      setPicked(null);
      setRevealTimeout(false);
      setPhase("question");
    }, 850);
    return () => window.clearTimeout(id);
  }, [phase, qIndex, questions.length, onFinish]);

  const choose = useCallback(
    (i: number) => {
      if (phase !== "question" || picked !== null) return;
      if (document.hidden || !measure()) return;
      const claim = claimOutcome(gateRef.current);
      gateRef.current = claim.gate;
      if (!claim.accepted) return;
      setPicked(i);
      const ok = i === question.correctIdx;
      if (ok) {
        correctRef.current += 1;
        sfx.ok();
        setAnnounce(tr("Corect"));
      } else {
        sfx.bad();
        setAnnounce(`${tr("Greșit")}. ${tr("Răspunsul corect era")}: ${question.options[question.correctIdx]}`);
      }
      setPhase("feedback");
    },
    [phase, picked, question, measure],
  );

  // Tastatură: 1..4 pentru variante
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== "question" || picked !== null) return;
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < question.options.length) {
        e.preventDefault();
        choose(idx);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, phase, picked, question]);

  const pct = Math.max(0, Math.min(1, display.remainMs / QUESTION_TIME_MS));
  const secsLeft = Math.ceil(display.remainMs / 1000);

  return (
    <div className="anim-fade-up">
      {/* Bara de stare: etapă + cronometru + scor de bătut */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="nums text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)] bg-[var(--h-fff3bf)] border-2 border-[var(--h-f5c542)] rounded-full px-3 py-1">
            {label}
          </span>
          <span className="text-sm font-extrabold text-[var(--h-253358)]">
            {qIndex + 1} / {CHALLENGE_SIZE}
          </span>
        </div>
        {opponent && (
          <span className="text-[11px] font-extrabold text-[var(--h-4a5a82)] bg-[var(--h-eaf5ff)] border-2 border-[var(--h-bfe2f5)] rounded-full px-3 py-1 truncate max-w-[45%]">
            <Glyph name="swords" size={18} /> {tr("De bătut")}: {opponent.correct}/{CHALLENGE_SIZE} ·{" "}
            {opponent.name}
          </span>
        )}
      </div>

      {/* Cronometrul întrebării */}
      <div className="timebar-track mb-4" aria-hidden="true">
        <div
          className={`timebar-fill ${pct > 0.5 ? "" : pct > 0.22 ? "is-mid" : "is-low"}`}
          style={{ clipPath: `inset(0 ${100 - pct * 100}% 0 0)` }}
        />
      </div>

      {/* Întrebarea + variantele (aceeași limbă vizuală cu ChoiceView) */}
      <div
        className={`bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] text-center flex items-center justify-center mb-4 px-4 ${
          question.compactCard ? "py-4 min-h-[190px]" : "py-7 min-h-[130px]"
        }`}
      >
        <div className="w-full text-[var(--h-253358)]">
          <div className="nums text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-4a5a82)] mb-2">
            {secsLeft > 0
              ? tr("{n} secunde").replace("{n}", String(secsLeft))
              : tr("Timpul a expirat!")}
          </div>
          {question.prompt}
        </div>
      </div>

      <div
        className={`grid gap-3 ${question.cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}
      >
        {question.options.map((opt, i) => {
          const isOk = phase === "feedback" && i === question.correctIdx;
          const isBad =
            phase === "feedback" && i === picked && i !== question.correctIdx;
          return (
            <button
              key={i}
              type="button"
              data-answer={i}
              onClick={() => choose(i)}
              disabled={phase === "feedback"}
              className={`toy-btn opt-btn ${isOk ? "is-ok" : isBad ? "is-bad" : ""}`}
            >
              <span className="flex items-center justify-center gap-2">
                {isOk && <Glyph name="check" size={22} />}
                {isBad && <Glyph name="multiply" size={22} />}
                {opt}
              </span>
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </p>
      {phase === "feedback" && revealTimeout && picked === null && (
        <p role="status" className="mt-3 text-center text-sm font-bold text-[var(--h-d96a6a)]">
          {tr("Timpul a expirat! Răspunsul corect era evidențiat.")}
        </p>
      )}
    </div>
  );
}
