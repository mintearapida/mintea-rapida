import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  CircleQuestionMark,
  Clock3,
  Gamepad2,
  GraduationCap,
  House,
  ClipboardCheck,
  LogOut,
  Moon,
  Play,
  Sun,
  Trophy,
  UserRound,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { FooterLinks } from "../components/LegalPages";
import { ToyButton } from "../components/ToyButton";
import { ActivityCard } from "../components/ActivityCard";
import { applyTheme, isDarkTheme } from "../components/ThemeToggle";
import { FREE_IDS, GAME_MAP, GAMES, LV, isFreeGame } from "../lib/constants";
import { Art as SharedArt } from "../components/Art";
import { setLang, tr, useBi } from "../lib/i18n";
import { BrandName } from "../components/BrandName";
import { GameIcon, Glyph } from "../components/Glyph";
import {
  CHALLENGE_SIZE,
  QUESTION_TIME_MS,
} from "../lib/dailyChallenge";
import { sfx } from "../lib/sound";
import { gameSummary, suggestGames } from "../lib/progress";
import { useDayKey } from "./useDayKey";
import type { AppApi } from "../useApp";

function Art(props: { index: number; className?: string }) {
  // partajat cu huburile/rezultatele — vezi components/Art (un singur sistem)
  return <SharedArt {...props} radius={16} />;
}

export function HomeView({ api }: { api: AppApi }) {
  const {
    me,
    lang,
    soundOn,
    toggleSound,
    setView,
    challengeData,
    openLogin,
    openPick,
    openLeaderboard,
    handleSignOut,
    best,
    progress: progressData,
  } = api;
  const [dark, setDark] = useState(isDarkTheme);
  const [menu, show] = useState("");
  const tools = useRef<HTMLDivElement>(null);
  const day = useDayKey();
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!tools.current?.contains(e.target as Node)) show("");
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") show("");
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const result = challengeData.history[day];
  const txt = useBi();
  const go = (screen: Parameters<typeof setView>[0]) => {
    sfx.tap();
    setView(screen);
  };
  const sections = [
    [
      "games",
      Gamepad2,
      tr("Jocuri"),
      txt(
        `${GAMES.length} de jocuri de logică, atenție și memorie`,
        "Логика, внимание и память",
      ),
    ],
    [
      "tests",
      ClipboardCheck,
      tr("Teste"),
      txt(
        "Măsoară cât de repede citești și ce înțelegi",
        "Проверь скорость и понимание чтения",
      ),
    ],
    [
      "cursuri",
      GraduationCap,
      tr("Cursuri"),
      txt("Învață matematica pas cu pas", "Изучай математику шаг за шагом"),
    ],
  ] as const;
  const progress = txt("Progres", "Прогресс");
  const freeLabels = [
    txt("Matematică", "Математика"),
    txt("Calcul mintal", "Устный счёт"),
    txt("Citire", "Чтение"),
    txt("Memorie", "Память"),
  ];
  return (
    <>
      <header className="topbar">
        <div className="wrap bar-inner">
          <button className="brand" onClick={() => window.scrollTo(0, 0)}>
            {/* toy3 e singura ilustrație nefolosită de carduri (free: 4–7, secțiuni: 0–2,
                sugestii: artIndexForGame → 4–12) */}
            <Art index={3} />
            <span>
              <BrandName />
            </span>
          </button>
          <nav aria-label={txt("Navigare", "Навигация")}>
            <button
              className="current"
              aria-current="page"
              onClick={() => window.scrollTo(0, 0)}
            >
              <House />
              {txt("Acasă", "Главная")}
            </button>
            {sections.map(([route, Icon, title]) => (
              <button key={route} onClick={() => go(route)}>
                <Icon />
                {title}
              </button>
            ))}
            <button onClick={() => go("prog")}>
              <ChartNoAxesColumn />
              {progress}
            </button>
          </nav>
          <div className="utilities" ref={tools}>
            <button
              aria-pressed={soundOn}
              aria-label={tr("Sunet")}
              title={tr("Sunet")}
              onClick={toggleSound}
            >
              {soundOn ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              aria-pressed={dark}
              aria-label={tr("Tema")}
              title={tr("Tema")}
              onClick={() => {
                applyTheme(!dark);
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="lang"
              aria-label={tr("Limba")}
              aria-expanded={menu === "lang"}
              onClick={() => show(menu === "lang" ? "" : "lang")}
            >
              {lang.toUpperCase()} <ChevronDown size={15} />
            </button>
            <button
              className="account"
              aria-label={me?.name || txt("Intră în cont", "Войти")}
              onClick={() =>
                me ? show(menu === "user" ? "" : "user") : openLogin("")
              }
            >
              <UserRound />
              <span>{me?.name || txt("Intră în cont", "Войти")}</span>
              {me && <ChevronDown size={14} />}
            </button>
            {menu && (
              <div className="options">
                {menu === "lang" ? (
                  (["ro", "ru"] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        setLang(l);
                        show("");
                      }}
                    >
                      {l === "ro" ? "Română" : "Русский"}
                    </button>
                  ))
                ) : (
                  <>
                    <button onClick={() => go("prog")}>{progress}</button>
                    <button onClick={handleSignOut}>
                      <LogOut />
                      {tr("Ieși din cont")}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="wrap content">
        <section className="orbit">
          <div className="sky" aria-hidden />
          <div className="hero-copy">
            <span className="quiz-label">
              <Zap size={17} fill="currentColor" />
              {txt("Quiz fulger", "Блиц-викторина")}
            </span>
            <h1 className="mt-4">{tr("Provocarea zilei")}</h1>
            <div className="quiz-info">
              <span>
                <CircleQuestionMark />
                {CHALLENGE_SIZE} {txt("întrebări", "вопросов")}
              </span>
              <i />
              <span>
                <Clock3 />
                {QUESTION_TIME_MS / 1000}{" "}
                {txt("secunde pe întrebare", "секунд на вопрос")}
              </span>
            </div>
            <div className="hero-actions">
              <ToyButton
                classes="launch"
                oneShot
                icon={<Play size={20} fill="currentColor" />}
                onClick={() => {
                  api.clearIncoming();
                  api.setLaunchDaily(!result);
                  go("challenge");
                }}
              >
                {result
                  ? txt(
                      `Rezultatul tău: ${result.correct}/${result.total}`,
                      `Результат: ${result.correct}/${result.total}`,
                    )
                  : txt("Începe provocarea", "Начать испытание")}
              </ToyButton>
              <a
                className="secondary"
                href="#free-games"
                onClick={() => document.getElementById("free-games")?.focus()}
              >
                {txt("Alege un joc gratuit", "Выбрать бесплатную игру")}
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </section>
        <div className="section-title">
          <h2 id="free-games" tabIndex={-1}>
            {txt("Jocuri gratuite", "Бесплатные игры")}
          </h2>
          <button onClick={() => go("games")}>
            {txt("Toate jocurile", "Все игры")} <ArrowRight />
          </button>
        </div>
        <div className="free-games">
          {FREE_IDS.map((id, i) => {
            const s = gameSummary(best, id);
            const played = progressData.gamesPlayed.includes(id) || s.maxRecord > 0;
            return (
              <ActivityCard
                key={id}
                onClick={() => openPick(id)}
                artClassName="game-art"
                art={<GameIcon id={id} fillPercent={82} />}
                title={tr(GAME_MAP[id].n)}
                description={freeLabels[i]}
                meta={
                  played ? (
                    <small className="free-status">
                      {s.stars > 0 ? (
                        <>
                          <Glyph name="star" size={11} /> {s.stars} · {tr('Record:')} {s.maxRecord}
                        </>
                      ) : (
                        <>
                          <Glyph name="check" size={11} /> {tr('Jucat')}
                        </>
                      )}
                      {' · '}
                      {tr('Joacă din nou')}
                    </small>
                  ) : undefined
                }
                trailing={<ChevronRight aria-hidden="true" />}
              />
            );
          })}
        </div>
        {/* P1-5: „Încearcă și asta” — sugestii din progresul real (jocuri noi sau de exersat).
            Ilustrația vine din artIndexForGame (stabilă pe joc, nu pe poziție). */}
        {suggestGames(progressData.gamesPlayed, best, Boolean(me)).filter((s) => !isFreeGame(s.id)).length > 0 && (
          <>
            <div className="section-title">
              <h2>{txt("Încearcă și asta", "Попробуй и это")}</h2>
            </div>
            <div className="free-games">
              {suggestGames(progressData.gamesPlayed, best, Boolean(me)).filter((s) => !isFreeGame(s.id)).map((sug) => (
                <ActivityCard
                  key={sug.id}
                  onClick={() => openPick(sug.id)}
                  artClassName="game-art"
                  art={<GameIcon id={sug.id} fillPercent={82} />}
                  title={tr(GAME_MAP[sug.id].n)}
                  description={
                    sug.isNew ? (
                      <>
                        <Glyph name="sparkle" size={11} /> {txt("Nou", "Новое")}
                      </>
                    ) : (
                      txt("Mai exersează puțin", "Ещё немного практики")
                    )
                  }
                  trailing={<ChevronRight aria-hidden="true" />}
                />
              ))}
            </div>
          </>
        )}
        <div className="section-title">
          <h2>
            {txt("Explorează", "Разделы")}
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M4 9l2-6m4 10 7-7m-3 13 7-2" />
            </svg>
          </h2>
          <button onClick={() => openLeaderboard()}>
            <Trophy />
            {tr("Clasament")}
            <ChevronRight />
          </button>
        </div>
        <div className="sections">
          {sections.map(([route, , title, desc], i) => (
            <ActivityCard
              key={route}
              className={"category c" + i}
              onClick={() => go(route)}
              artClassName="activity-card-art"
              art={<Art index={i} />}
              title={title}
              description={desc}
              trailing={
                <b>
                  <ArrowRight />
                </b>
              }
            />
          ))}
        </div>
        <button className="progress-row" onClick={() => go("prog")}>
          <ChartNoAxesColumn />
          {txt("Niveluri gratuite finalizate", "Пройдено бесплатных уровней")}
          <span>
            {api.freeLevelsDone} / {FREE_IDS.length * LV.length}
          </span>
          <ChevronRight />
        </button>
        <FooterLinks
          onTerms={() => go("terms")}
          onPrivacy={() => go("privacy")}
          onReport={() => go("report")}
        />
      </div>
    </>
  );
}
