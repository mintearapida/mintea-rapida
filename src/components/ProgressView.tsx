/* eslint-disable @next/next/no-img-element -- P12: ilustrații misiuni/insigne cu lazy loading */
import React from 'react';
import { StatusMessage } from './StatusMessage';
import { tr, countWord, useLang, setLang } from '../lib/i18n';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Play,
  SlidersHorizontal,
  Smartphone,
  Star,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import ThemeToggle, { applyTheme, isDarkTheme } from './ThemeToggle';
import { GAMES, GAME_MAP, LV } from '../lib/constants';
import { Art } from './Art';
import {
  BADGES,
  bestLevelOf,
  countAllStars,
  gameSummary,
  getDailyMissions,
  lastExerciseOf,
  getStreakInfo,
  suggestGames,
  type AppPrefs,
  type ProgressData,
} from '../lib/progress';
import { sfx } from '../lib/sound';
import { relDay } from '../lib/format';
import { starsPerDay, starsSummary } from '../lib/charts';
import { Emoji, GameIcon, Glyph } from "./Glyph";

interface ProgressViewProps {
  playerName: string;
  playerEmoji: string;
  hasAccount: boolean;
  best: Record<string, number>;
  progress: ProgressData;
  soundOn: boolean;
  vibrateOn: boolean;
  prefs: AppPrefs;
  onToggleSound: () => void;
  onToggleVibrate: () => void;
  onToggleCountdown: () => void;
  onToggleLargeText: () => void;
  onToggleHighContrast: () => void;
  onToggleReducedMotion: () => void;
  onPlayGame: (gameId: string, level: number) => void;
  onGames: () => void;
  onBack: () => void;
  onParentReport: () => void;
}

/** Data unui rezultat salvat, pe scurt: „Astăzi” / „Ieri” / zz.ll. — vezi lib/format. */

const AccessibilitySwitch: React.FC<{
  icon: string;
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}> = ({ icon, label, description, enabled, onToggle }) => (
  <button
    type="button"
    aria-pressed={enabled}
    onClick={onToggle}
    className="w-full flex items-center justify-between gap-3 bg-[var(--h-f6fbff)] rounded-2xl px-3.5 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left"
  >
    <span className="flex items-center gap-2.5 font-bold text-[var(--h-253358)] min-w-0">
      <span className="text-xl shrink-0 flex items-center" aria-hidden="true"><Glyph name={icon} size={18} /></span>
      <span>
        {label}
        <small className="block text-[11px] font-normal text-[var(--h-5b6a91)]">{description}</small>
      </span>
    </span>
    <span
      className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shrink-0 ${
        enabled ? 'bg-[var(--h-26cc6b)] text-[#052e16]' : 'bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]'
      }`}
    >
      {enabled ? tr('Pornit') : tr('Oprit')}
    </span>
  </button>
);

/** P37: grupul sunet / temă / limbă (preferințe de aspect și de limbă) + ce rămâne local. */
function AccountPrefsSection({ soundOn, onToggleSound }: { soundOn: boolean; onToggleSound: () => void }) {
  const lang = useLang();
  const [dark, setDark] = React.useState(isDarkTheme);
  const rowClass =
    'w-full flex items-center justify-between bg-[var(--h-f6fbff)] rounded-2xl px-3.5 py-2.5 min-h-[44px] border border-[var(--h-d3eaf8)] text-left font-body text-sm';
  return (
    <section aria-labelledby="account-prefs-title" className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
      <h2 id="account-prefs-title" className="text-base font-extrabold text-[var(--h-253358)] mb-3 flex items-center gap-1.5">
        <SlidersHorizontal className="w-4 h-4 text-[var(--h-e23b48)]" />
        {tr('Sunet, temă și limbă')}
      </h2>
      <div className="space-y-2.5">
        <button type="button" aria-pressed={soundOn} onClick={onToggleSound} className={`${rowClass} cursor-pointer`}>
          <span className="font-bold text-[var(--h-253358)]">{tr('Efecte sonore')}</span>
          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]">
            {soundOn ? tr('Pornit') : tr('Oprit')}
          </span>
        </button>
        <button
          type="button"
          aria-pressed={dark}
          onClick={() => {
            sfx.tap();
            applyTheme(!dark);
            setDark(!dark);
          }}
          className={`${rowClass} cursor-pointer`}
        >
          <span className="font-bold text-[var(--h-253358)]">{tr('Temă întunecată')}</span>
          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]">
            {dark ? tr('Pornit') : tr('Oprit')}
          </span>
        </button>
        <div role="group" aria-label={tr('Limba')} className={rowClass}>
          <span className="font-bold text-[var(--h-253358)]">{tr('Limba')}</span>
          <span className="flex gap-1.5">
            {(['ro', 'ru'] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => {
                  sfx.tap();
                  setLang(l);
                }}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs font-extrabold px-3 rounded-full ${
                  lang === l ? 'bg-[var(--h-26cc6b)] text-[#052e16]' : 'bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]'
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </span>
        </div>
      </div>
      <div className="font-body text-[11.5px] text-[var(--h-5b6a91)] mt-3 space-y-1">
        <p className="m-0">
          <b>{tr('Rămâne pe acest dispozitiv:')}</b>{' '}
          {tr('sunetul, tema, limba, vibrațiile, numărătoarea și accesibilitatea.')}
        </p>
        <p className="m-0">
          <b>{tr('Se sincronizează după autentificare:')}</b>{' '}
          {tr('numele, avatarul, recordurile și progresul din cont. Progresul de oaspete rămâne separat pe dispozitiv.')}
        </p>
      </div>
    </section>
  );
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  playerName,
  playerEmoji,
  hasAccount,
  best,
  progress,
  soundOn,
  vibrateOn,
  prefs,
  onToggleSound,
  onToggleVibrate,
  onToggleCountdown,
  onToggleLargeText,
  onToggleHighContrast,
  onToggleReducedMotion,
  onPlayGame,
  onGames,
  onBack,
  onParentReport,
}) => {
  const streak = getStreakInfo(progress.activeDays, new Date(), progress.bestStreak);
  const missions = getDailyMissions(progress, hasAccount);
  const missionsDone = missions.filter((m) => m.done).length;
  const totalStars = countAllStars(best, !hasAccount);
  const maxStars = (hasAccount ? GAMES.filter((g) => g.grp !== 'online').length : 4) * 12;
  const unlockedSet = new Set(progress.unlockedBadges);
  const maxStreakForBadges = Math.max(streak.current, streak.best);

  const unlockedCount = BADGES.filter(
    (b) => unlockedSet.has(b.id) || b.check(progress, best, maxStreakForBadges)
  ).length;

  // Jocurile cu activitate salvată (rundă jucată sau record) — „Rezultatele tale”.
  const myGames = GAMES.filter(
    (g) =>
      g.grp !== 'online' &&
      (progress.gamesPlayed.includes(g.id) || gameSummary(best, g.id).maxRecord > 0)
  );

  return (
    <div className="anim-fade-up max-w-[920px] mx-auto pb-6">
      <header className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          className="toy-btn toy-icon-btn"
          onClick={() => {
            sfx.tap();
            onBack();
          }}
          aria-label={tr('Înapoi')}
          title={tr('Înapoi')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">
          <Emoji code={playerEmoji} size={22} /> {tr('Progres & Insigne')}
        </h1>
        <ThemeToggle />
      </header>

      {/* Progres general (seria, statisticile, viteza) — separat de rezultatele individuale */}
      <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 mb-2.5">{tr('📈 Progresul tău')}</h2>

      {/* BL-7: onest despre unde stă progresul de invitat (fără promisiuni false). */}
      {!hasAccount && (
        <StatusMessage
          tone="info"
          compact
          className="mb-2.5"
          message={tr('Progresul de invitat stă pe acest dispozitiv. Cu un cont, nu se pierde când schimbi dispozitivul.')}
        />
      )}

      {/* Streak + 7-day strip */}
      <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-12 h-12 rounded-2xl bg-[var(--h-ffe4b5)] border-2 border-[var(--h-f5a623)] flex items-center justify-center shadow-[0_3px_0_var(--h-d98b16)]">
              <Flame
                className={`w-7 h-7 ${
                  streak.current > 0
                    ? 'fill-[var(--h-ff6b2b)] text-[var(--h-e04800)]'
                    : 'text-[var(--h-b59c7a)]'
                }`}
              />
            </span>
            <div>
              <div className="text-xl font-extrabold text-[var(--h-253358)] leading-tight">
                {streak.current} {countWord(streak.current, ['zi', 'zile'], ['день', 'дня', 'дней'])} {tr('la rând')}
              </div>
              <StatusMessage
                tone={streak.playedToday ? 'success' : 'info'}
                compact
                icon={null}
                className="mt-1"
                message={
                  streak.playedToday
                    ? tr('Bravo, {n}! Te-ai antrenat azi!').replace('{n}', playerName)
                    : tr('Joacă o rundă azi ca să continui seria!')
                }
              />
            </div>
          </div>
          {streak.best > 0 && (
            <span className="text-[11px] font-extrabold bg-[var(--h-fff4d6)] text-[var(--h-7a5200)] px-2.5 py-1 rounded-full border border-[var(--h-ffe099)]">
              {tr('Max:')} {streak.best}
            </span>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {streak.week.map((day) => (
            <div key={day.key} className="flex flex-col items-center gap-1">
              <span
                className={`text-[10px] font-extrabold ${
                  day.isToday ? 'text-[var(--h-e23b48)]' : 'text-[var(--h-8397bb)]'
                }`}
              >
                {day.label}
              </span>
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold border-2 ${
                  day.active
                    ? 'bg-[var(--h-26cc6b)] border-[var(--h-19a352)] text-white shadow-[0_2px_0_var(--h-19a352)]'
                    : day.isToday
                    ? 'bg-[var(--h-fff0f6)] border-dashed border-[var(--h-e23b48)] text-[var(--h-e23b48)]'
                    : 'bg-[var(--h-f2f7fc)] border-[var(--h-d6e2ee)] text-[var(--h-b8c2d2)]'
                }`}
              >
                {day.active ? '✓' : day.isToday ? '•' : ''}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Quick stats grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        <div className="bg-[var(--h-fff4c2)] rounded-2xl p-3 text-center border-2 border-[var(--h-f5d056)] shadow-[0_4px_0_var(--h-dfb930)]">
          <div className="text-2xl font-extrabold text-[var(--h-253358)] leading-tight">
            <Glyph name="star" size={18} /> {totalStars}
          </div>
          <div className="font-body text-[11px] font-bold text-[var(--h-6e5200)]">
            {tr('din')} {maxStars} {tr('stele')}
          </div>
        </div>
        <div className="bg-[var(--h-e3f4ff)] rounded-2xl p-3 text-center border-2 border-[var(--h-a8d8fc)] shadow-[0_4px_0_var(--h-6aaee3)]">
          <div className="text-2xl font-extrabold text-[var(--h-253358)] leading-tight">
            <Glyph name="dice" size={18} /> {progress.plays}
          </div>
          <div className="font-body text-[11px] font-bold text-[var(--h-2b547e)]">{tr('runde jucate')}</div>
        </div>
        <div className="bg-[var(--h-ffe4f0)] rounded-2xl p-3 text-center border-2 border-[var(--h-ffb8d7)] shadow-[0_4px_0_var(--h-e173a1)]">
          <div className="text-2xl font-extrabold text-[var(--h-253358)] leading-tight">
            <Glyph name="trophy" size={18} /> {progress.recordsBroken}
          </div>
          <div className="font-body text-[11px] font-bold text-[var(--h-7c274c)]">{tr('recorduri noi')}</div>
        </div>
        <div className="bg-[var(--h-dcfce7)] rounded-2xl p-3 text-center border-2 border-[var(--h-90e8b0)] shadow-[0_4px_0_var(--h-46bc70)]">
          <div className="text-2xl font-extrabold text-[var(--h-253358)] leading-tight">
            <Glyph name="bolt" size={18} /> {progress.bestCombo}
          </div>
          <div className="font-body text-[11px] font-bold text-[var(--h-155930)]">{tr('serie maximă')}</div>
        </div>
      </section>

      {/* P1-7: mini-grafic — stele câștigate pe zile (ultimele 14 zile) */}
      {(() => {
        const days = starsPerDay(progress.daily, 14);
        const maxDay = Math.max(1, ...days.map((d) => d.value));
        const anyStars = days.some((d) => d.value > 0);
        return (
          <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-ffe28a)] mb-4">
            <h2 className="text-base font-extrabold text-[var(--h-253358)] m-0 mb-2">
              <Glyph name="star" size={13} /> {tr('Stele pe zile')}
            </h2>
            {anyStars ? (
              <>
                <div
                  className="flex items-end gap-[3px] h-16"
                  role="img"
                  aria-label={tr('Stele pe zile')}
                  aria-describedby="stars-chart-summary"
                >
                  {days.map((d) => (
                    <div
                      key={d.day}
                      title={`${d.day}: ${d.value}`}
                      className="flex-1 rounded-t-[4px] bg-[var(--star-bar)] transition-[height]"
                      style={{ height: Math.max(3, Math.round((d.value / maxDay) * 60)) }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-1 font-body text-[9px] font-bold text-[var(--h-5b6a91)]">
                  <span>{tr('acum 14 zile')}</span>
                  <span>{tr('Astăzi')}</span>
                </div>
                {(() => {
                  const sum = starsSummary(days);
                  return (
                    <p id="stars-chart-summary" className="font-body text-xs text-[var(--h-5b6a91)] mt-2 mb-0">
                      {`${tr('Total în 14 zile')}: ${sum.total} ${tr('stele')}, ${tr('în')} ${sum.activeDays} ${tr('zile cu activitate')}.`}
                      {sum.bestDay
                        ? ` ${tr('Cea mai bună zi')}: ${sum.bestDay.day} (${sum.bestDay.value} ${tr('stele')}).`
                        : ''}
                    </p>
                  );
                })()}
              </>
            ) : (
              <StatusMessage
                tone="empty"
                compact
                art={<Art index={16} size={56} />}
                message={tr('Stelele câștigate vor apărea aici după primele runde.')}
                action={{ label: tr('Vezi jocurile'), onClick: onGames }}
              />
            )}
          </section>
        );
      })()}

      {/* P1-5: „Încearcă și asta” — sugestii ghidate din progres */}
      {(() => {
        const sugestii = suggestGames(progress.gamesPlayed, best, hasAccount);
        if (sugestii.length === 0) return null;
        return (
          <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-9be3b2)] shadow-[0_5px_0_var(--h-63c991)] mb-4">
            <h2 className="text-base font-extrabold text-[var(--h-253358)] m-0 mb-2">
              <Glyph name="bulb" size={13} /> {tr('Încearcă și asta')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {sugestii.map((sug) => (
                <button
                  key={sug.id}
                  type="button"
                  className="toy-btn toy-sec !py-1.5 !px-3 !text-sm flex items-center gap-1.5"
                  onClick={() => {
                    sfx.tap();
                    onPlayGame(sug.id, bestLevelOf(best, sug.id));
                  }}
                >
                  <GameIcon id={sug.id} size={16} />
                  {tr(GAME_MAP[sug.id]?.n ?? sug.id)}
                  {sug.isNew && (
                    <span className="ml-0.5 rounded-full border-2 border-[var(--h-f5c951)] bg-[var(--badge-gold-bg)] px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--h-253358)]">
                      {tr('Nou')}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Viteza medie de citire */}
      <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-12 h-12 rounded-2xl bg-[var(--h-dceeff)] border-2 border-[var(--h-78b5f0)] flex items-center justify-center shadow-[0_3px_0_var(--h-5c9bd6)] text-2xl leading-none">
              <Glyph name="book" size={18} />
            </span>
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold text-[var(--h-253358)] leading-tight">
                {tr('Viteza medie de citire')}
              </div>
              <p className="font-body text-xs text-[var(--h-5b6a91)] m-0">
                {progress.readTests > 0
                  ? tr('calculată din') + ` ${progress.readTests} ` + countWord(progress.readTests, ['test finalizat', 'teste finalizate'], ['тест завершён', 'теста завершено', 'тестов завершено'])
                  : tr('termină un test de citire ca să-ți afli viteza')}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl font-extrabold text-[var(--h-253358)] leading-tight tabular-nums">
              {progress.readTests > 0 ? Math.round(progress.readSpeedSum / progress.readTests) : '—'}
            </div>
            <div className="font-body text-[11px] font-bold text-[var(--h-2b547e)]">{tr('cuvinte/min')}</div>
          </div>
        </div>
        {progress.readTests > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            <span className="text-[11px] font-extrabold bg-[var(--h-fff4c2)] text-[var(--h-6e5200)] px-2.5 py-1 rounded-full border border-[var(--h-f5d056)]">
              {tr('⚡ Record:')} {progress.readBest} {tr('cuv/min')}
            </span>
            <span className="text-[11px] font-extrabold bg-[var(--h-e3f4ff)] text-[var(--h-2b547e)] px-2.5 py-1 rounded-full border border-[var(--h-a8d8fc)]">
              {tr('🗺️ Nivele încercate:')} {progress.readLevels.length}/6
            </span>
          </div>
        )}
      </section>

      {/* Daily Missions */}
      <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0">{tr('🎯 Misiunile zilei')}</h2>
          <span
            className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
              missionsDone === missions.length
                ? 'bg-[var(--h-dcfce7)] text-[var(--h-145e32)] border border-[var(--h-86efac)]'
                : 'bg-[var(--h-fff4d6)] text-[var(--h-7a5200)]'
            }`}
          >
            {missionsDone}/{missions.length} {tr('gata')}
          </span>
        </div>

        <div className="space-y-2.5">
          {missions.map((m) => {
            const pct = Math.min(100, Math.round((m.cur / Math.max(1, m.target)) * 100));
            return (
              <div
                key={m.id}
                className={`rounded-2xl p-3 border-2 ${
                  m.done
                    ? 'bg-[var(--h-ebfdf2)] border-[var(--h-7ce0a2)]'
                    : 'bg-[var(--h-f6fbff)] border-[var(--h-d3eaf8)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="leading-none shrink-0">
                      <img
                        src={`/missions/${m.id}.webp`}
                        alt=""
                        aria-hidden="true"
                        width={36}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        className="w-9 h-9 object-contain"
                      />
                    </span>
                    <span className="text-sm font-extrabold text-[var(--h-253358)] min-w-0 break-words">
                      {tr(m.title)}
                    </span>
                  </div>
                  {m.done ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--h-19a352)] shrink-0" />
                  ) : m.gameId !== undefined ? (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        onPlayGame(m.gameId!, m.level ?? 0);
                      }}
                      className="toy-btn inline-flex items-center gap-1 bg-[var(--h-e23b48)] text-white text-xs font-extrabold px-3 py-1 rounded-xl shadow-[0_2px_0_var(--h-c9386b)] shrink-0"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      {tr('Joacă')}
                    </button>
                  ) : (
                    <span className="text-xs font-extrabold text-[var(--h-5b6a91)] shrink-0">
                      {m.cur}/{m.target}
                    </span>
                  )}
                </div>
                <div className="h-2 rounded-full bg-card overflow-hidden border border-[var(--h-f0dfc6)]">
                  <div
                    className="h-full w-full rounded-full transition-[clip-path] duration-300"
                    style={{
                      clipPath: `inset(0 ${100 - (pct)}% 0 0)`,
                      background: m.done
                        ? 'var(--h-26cc6b)'
                        : 'linear-gradient(90deg,var(--h-ffd43b),var(--h-e23b48))',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rezultate individuale: recorduri personale + ultimele rezultate (acces direct la joc) */}
      <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 mb-2.5">{tr('🏆 Rezultatele tale')}</h2>

      <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-4">
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-2.5">{tr('🏆 Recordurile mele')}</h2>
        {myGames.length === 0 ? (
          <div className="text-center py-1.5">
            <p className="font-body text-sm text-[var(--h-5b6a91)] m-0 mb-3">
              {tr('Joacă o rundă și recordurile tale vor apărea aici.')}
            </p>
            <button
              type="button"
              className="toy-btn toy-pri inline-flex items-center gap-1.5"
              onClick={() => {
                sfx.tap();
                onGames();
              }}
            >
              <Play className="w-4 h-4 fill-current" />
              {tr('Vezi jocurile')}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {myGames.map((g) => {
              const s = gameSummary(best, g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onPlayGame(g.id, bestLevelOf(best, g.id));
                  }}
                  className="w-full flex items-center justify-between gap-2 bg-[var(--h-f6fbff)] rounded-xl px-3 py-2 border border-[var(--h-d3eaf8)] cursor-pointer text-left hover:border-[var(--h-78b5f0)]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <GameIcon id={g.id} size={18} />
                    <span className="text-sm font-extrabold text-[var(--h-253358)] min-w-0 break-words">{tr(g.n)}</span>
                    {s.stars > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[var(--h-7a5200)]">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        {s.stars}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-extrabold bg-card px-2.5 py-0.5 rounded-full border border-[var(--h-bfe2f5)] text-[var(--h-253358)]">
                      {tr('Record:')} {s.maxRecord}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-[var(--h-83eba6)] text-[var(--h-124a28)] px-2.5 py-1 rounded-full">
                      <Play className="w-3 h-3 fill-current" />
                      {tr('Joacă')}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* P38 — ultimul exercițiu: reușita, scorul (inclusiv zero real) și următorul pas. */}
      {(() => {
        const last = lastExerciseOf(progress);
        const g = last.kind === 'played' ? GAME_MAP[last.gameId] : undefined;
        return (
          <section aria-labelledby="ultimul-exercitiu" className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-4">
            <h2 id="ultimul-exercitiu" className="text-base font-extrabold text-[var(--h-253358)] m-0 mb-2">
              {tr('Ultimul exercițiu')}
            </h2>
            {last.kind === 'none' || !g ? (
              <p className="font-body text-sm text-[var(--h-5b6a91)] m-0">
                {tr('Încă nu ai jucat. Prima rundă apare aici, cu rezultatul ei.')}
              </p>
            ) : (
              <>
                <p className="font-body text-sm font-extrabold text-[var(--h-253358)] m-0">
                  {tr(g.n)} · {tr(LV[last.level]?.n ?? '')} · {last.score} {tr('pct')}
                </p>
                <p className="font-body text-xs text-[var(--h-5b6a91)] mt-1 mb-2">
                  {last.zero
                    ? tr('Rezultat: 0 pct. Ai jucat această rundă, dar nu ai punctat încă.')
                    : last.isRecord
                      ? tr('Reușită: record nou la acest nivel!')
                      : last.stars > 0
                        ? `${tr('Reușită:')} ${last.stars}/3 ${tr('stele')}`
                        : tr('Rezultatul e salvat. Poți încerca din nou pentru stele.')}
                </p>
                <button
                  type="button"
                  className="toy-btn toy-sec px-3 py-1.5 rounded-xl text-sm font-extrabold"
                  onClick={() => {
                    sfx.tap();
                    onPlayGame(last.gameId, last.level);
                  }}
                >
                  {tr('Joacă din nou')}
                </button>
              </>
            )}
          </section>
        );
      })()}

      {progress.recent.length > 0 && (
        <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] mb-4">
          <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-2.5">{tr('🕒 Ultimele rezultate')}</h2>
          <div className="space-y-2">
            {progress.recent.slice(0, 6).map((item, idx) => {
              const g = GAME_MAP[item.gameId];
              if (!g) return null;
              return (
                <button
                  key={`${item.at}-${idx}`}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    onPlayGame(item.gameId, item.level);
                  }}
                  className="w-full flex items-center justify-between gap-2 bg-[var(--h-f6fbff)] rounded-xl px-3 py-2 border border-[var(--h-d3eaf8)] cursor-pointer text-left hover:border-[var(--h-78b5f0)]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center"><GameIcon id={g.id} size={18} /></span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold text-[var(--h-253358)] break-words leading-tight">
                        {tr(g.n)}{' '}
                        <span className="inline-block w-2.5 h-2.5 rounded-full border-2 border-[rgba(43,34,80,0.25)] align-middle" style={{ background: LV[item.level]?.color }} />
                        <span className="ml-1.5 text-[10px] font-bold text-[var(--h-5b6a91)]">{relDay(item.at)}</span>
                      </span>
                      <span className="flex items-center gap-0.5 mt-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= item.stars
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-[var(--h-ddd2c0)]'
                            }`}
                          />
                        ))}
                        {item.isRecord && (
                          <span className="ml-1 text-[10px] font-extrabold text-[var(--h-e23b48)]">
                            {tr('Record!')}
                          </span>
                        )}
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[var(--h-124a28)]">
                          <Play className="w-2.5 h-2.5 fill-current" />
                          {tr('Joacă')}
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="font-extrabold text-base text-[var(--h-253358)] bg-card px-2.5 py-0.5 rounded-lg border border-[var(--h-bfe2f5)]">
                    {item.score}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Badge collection */}
      <section className="mb-4">
        <div className="flex items-center justify-between px-1 mb-2">
          <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0">{tr('🏅 Album de insigne')}</h2>
          <span className="text-xs font-extrabold text-[var(--h-5b6a91)]">
            {unlockedCount} / {BADGES.length}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {BADGES.map((b) => {
            const unlocked = unlockedSet.has(b.id) || b.check(progress, best, maxStreakForBadges);
            const prog = !unlocked && b.progress ? b.progress(progress, best, maxStreakForBadges) : '';
            return (
              <div
                key={b.id}
                className={`rounded-2xl p-2.5 text-center border-2 flex flex-col items-center justify-between min-h-[118px] transition-transform ${
                  unlocked ? '' : 'bg-card/65 border-[var(--h-cfdce9)] opacity-70 grayscale'
                }`}
                style={
                  unlocked
                    ? {
                        backgroundColor: b.color,
                        borderColor: b.lip,
                        boxShadow: `0 4px 0 ${b.lip}`,
                      }
                    : undefined
                }
              >
                <span className="leading-none mt-0.5">
                  {/* P12: fiecare insignă are propria ilustrație colorată (stilul toy) */}
                  <img
                    src={`/badges/${b.id}.webp`}
                    alt=""
                    aria-hidden="true"
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    className="w-12 h-12 object-contain"
                  />
                </span>
                <b className="text-xs font-extrabold text-[var(--h-253358)] leading-tight mt-1">{tr(b.n)}</b>
                <small className="font-body text-[10px] leading-tight text-[var(--h-3d3161)]/85 mt-0.5">
                  {tr(b.d)}
                </small>
                <span className="mt-1.5 text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-card/75 text-[var(--h-253358)]">
                  {unlocked
                    ? progress.badgeDates?.[b.id]
                      ? `${tr('✨ Deblocat')} · ${progress.badgeDates[b.id].slice(8, 10)}.${progress.badgeDates[b.id].slice(5, 7)}`
                      : tr('✨ Deblocat')
                    : prog || tr('Blocat')}
                </span>
              </div>
            );
          })}
        </div>
      </section>


      {/* Quick preferences — P37: sunet, temă și limbă în același grup */}
      <AccountPrefsSection soundOn={soundOn} onToggleSound={onToggleSound} />

      <section className="bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-3 flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4 text-[var(--h-e23b48)]" />
          {tr('Setări de joc')}
        </h2>

        <div className="space-y-2.5 font-body text-sm">
          <button
            type="button"
            onClick={onToggleVibrate}
            className="w-full flex items-center justify-between bg-[var(--h-f6fbff)] rounded-2xl px-3.5 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left"
          >
            <span className="flex items-center gap-2.5 font-bold text-[var(--h-253358)]">
              <Smartphone className="w-4 h-4 text-[var(--h-f0a12c)]" />
              {tr('Vibrații discrete pe telefon')}
            </span>
            <span
              className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                vibrateOn ? 'bg-[var(--h-26cc6b)] text-[#052e16]' : 'bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]'
              }`}
            >
              {vibrateOn ? tr('Pornit') : tr('Oprit')}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleCountdown}
            className="w-full flex items-center justify-between bg-[var(--h-f6fbff)] rounded-2xl px-3.5 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left"
          >
            <span className="flex items-center gap-2.5 font-bold text-[var(--h-253358)]">
              <Timer className="w-4 h-4 text-[var(--h-3b82f6)]" />
              <span>
                {tr('Numărătoare')} <b>3-2-1</b> {tr('la start')}
                <small className="block text-[11px] font-normal text-[var(--h-5b6a91)]">
                  {tr('Pentru jocurile pe timp de 30 s')}
                </small>
              </span>
            </span>
            <span
              className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full shrink-0 ${
                prefs.countdown ? 'bg-[var(--h-26cc6b)] text-[#052e16]' : 'bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]'
              }`}
            >
              {prefs.countdown ? tr('Pornit') : tr('Oprit')}
            </span>
          </button>
        </div>

        <p className="font-body text-[11.5px] text-[var(--h-8397bb)] mt-3 mb-0 text-center">
          {tr('Setările de joc se păstrează pe acest dispozitiv.')}
        </p>
      </section>

      <section aria-labelledby="accessibility-settings" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
        <h2 id="accessibility-settings" className="text-base font-extrabold text-[var(--h-253358)] mb-3 flex items-center gap-1.5">
          <span aria-hidden="true"><Glyph name="question" size={16} /></span> {tr('Setări de accesibilitate')}
        </h2>
        <div className="space-y-2.5 font-body text-sm">
          <AccessibilitySwitch
            icon="letters"
            label={tr('Text mai mare')}
            description={tr('Mărește elementele de text ale interfeței')}
            enabled={prefs.largeText}
            onToggle={onToggleLargeText}
          />
          <AccessibilitySwitch
            icon="moonB"
            label={tr('Contrast accentuat')}
            description={tr('Întărește diferențele vizuale dintre elemente')}
            enabled={prefs.highContrast}
            onToggle={onToggleHighContrast}
          />
          <AccessibilitySwitch
            icon="wave"
            label={tr('Redu animațiile')}
            description={tr('Limitează mișcarea și tranzițiile decorative')}
            enabled={prefs.reducedMotion}
            onToggle={onToggleReducedMotion}
          />
        </div>
        <p className="font-body text-[11.5px] text-[var(--h-5b6a91)] mt-3 mb-0 text-center">
          {tr('Setările se salvează pe acest dispozitiv. Preferința de mișcare redusă a sistemului este respectată automat.')}
        </p>
      </section>

      {/* P0-4: Zona Părintelui — intrare protejată de o întrebare de adult */}
      <section aria-labelledby="parent-zone" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
        <h2 id="parent-zone" className="text-base font-extrabold text-[var(--h-253358)] mb-1.5 flex items-center gap-1.5">
          <Glyph name="user" size={14} /> {tr('Pentru părinți')}
        </h2>
        <p className="font-body text-xs text-[var(--h-5b6a91)] mb-3 m-0">
          {tr('Raport cu activitatea și progresul copilului — doar vizualizare, fără modificarea rezultatelor.')}
        </p>
        <button
          type="button"
          className="toy-btn toy-sec w-full flex items-center justify-center gap-2"
          onClick={() => {
            sfx.tap();
            onParentReport();
          }}
        >
          {tr('Zona părintelui')}
        </button>
      </section>
    </div>
  );
};
