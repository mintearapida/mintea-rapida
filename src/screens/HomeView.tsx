import { FooterLinks } from '../components/LegalPages';
import { BrainMascot, FestiveLights } from '../components/Mascot';
import { ChallengeCard } from '../components/ChallengeCard';
import { applyTheme, isDarkTheme } from '../components/ThemeToggle';
import { GAMES } from '../lib/constants';
import { setLang, tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { ChevronRight, Flame, LogOut, Menu, Moon, Sparkles, Sun, Trophy, Volume2, VolumeX } from 'lucide-react';

import type { AppApi } from '../useApp';

export function HomeView({ api }: { api: AppApi }) {
  const {
    dailyMissions,
    dailyMissionsDone,
    darkTheme,
    earnedStars,
    freeLevelsDone,
    handleSignOut,
    lang,
    maxStars,
    me,
    menuOpen,
    openLeaderboard,
    openLogin,
    setDarkTheme,
    setMenuOpen,
    setView,
    soundOn,
    streak,
    toggleSound,
    weeklyPoints,
  } = api;
  return (
          <div className="anim-fade-up max-w-[920px] mx-auto">
            {/* Header Bar */}
            <header className="flex items-center justify-between gap-2 mb-3.5">
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('prog');
                }}
                className="toy-btn flex items-center gap-2 bg-card/95 rounded-2xl px-3 py-1.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] min-w-0"
                title={tr('Vezi progresul și insignele')}
              >
                <span className="relative text-xl leading-none shrink-0">
                  {me ? me.e : '👤'}
                  {dailyMissionsDone < dailyMissions.length && (
                    <span
                      className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--h-26cc6b)] ring-2 ring-card"
                      role="img"
                      aria-label={tr('Misiuni rămase azi')}
                    />
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                  <span className="font-extrabold text-[var(--h-253358)] text-sm sm:text-base leading-tight break-words">
                    {me ? me.name : tr('Oaspete')}
                  </span>
                  {streak.current > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold bg-[var(--h-ffedd5)] text-[var(--h-c2410c)] px-1.5 py-0.5 rounded-full shrink-0">
                      <Flame className="w-3 h-3 fill-[var(--h-f97316)] text-[var(--h-ea580c)]" />
                      {streak.current}
                    </span>
                  )}
                </span>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {!me && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      openLogin('');
                    }}
                    className="toy-btn rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold px-3.5 h-11 shadow-[0_3px_0_var(--h-b32733)] text-sm"
                  >
                    {tr('Intră')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setMenuOpen((v) => !v);
                  }}
                  className="toy-btn toy-icon-btn"
                  aria-label={tr('Meniu')}
                  aria-expanded={menuOpen}
                >
                  <Menu className="w-5 h-5 text-[var(--h-253358)]" />
                </button>
              </div>
            </header>

            {/* Meniu compact (☰): utilitare mutate din bara de sus */}
            {menuOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label={tr('Închide')}
                  onClick={() => setMenuOpen(false)}
                />
                <div className="relative z-50 -mt-1 mb-3.5 flex justify-end anim-fade-up">
                  <div className="w-[262px] bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-2.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setMenuOpen(false);
                        openLeaderboard();
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      <Trophy className="w-4 h-4 shrink-0 text-[var(--h-e69500)]" />
                      {tr('Clasament')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        toggleSound();
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      {soundOn ? (
                        <Volume2 className="w-4 h-4 shrink-0 text-[var(--h-19a352)]" />
                      ) : (
                        <VolumeX className="w-4 h-4 shrink-0 text-[var(--h-93a3c4)]" />
                      )}
                      <span className="flex-1">{tr('Sunet')}</span>
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${soundOn ? 'bg-[var(--h-26cc6b)] text-white' : 'bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]'}`}>
                        {soundOn ? tr('Pornit') : tr('Oprit')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setLang(lang === 'ro' ? 'ru' : 'ro');
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      <span className="w-4 text-center shrink-0">🌐</span>
                      <span className="flex-1">{tr('Limba')}</span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--h-e0e7ff)] text-[var(--h-253358)]">
                        {lang === 'ro' ? 'RO' : 'RU'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        const next = !isDarkTheme();
                        applyTheme(next);
                        setDarkTheme(next);
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      {darkTheme ? (
                        <Moon className="w-4 h-4 shrink-0 text-[var(--h-8397bb)]" />
                      ) : (
                        <Sun className="w-4 h-4 shrink-0 text-[var(--h-e69500)]" />
                      )}
                      <span className="flex-1">{tr('Tema')}</span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]">
                        {darkTheme ? '🌙' : '☀️'}
                      </span>
                    </button>
                    {me && (
                      <button
                        type="button"
                        onClick={() => {
                          sfx.tap();
                          setMenuOpen(false);
                          handleSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-c22e3f)]"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        {tr('Ieși din cont')}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Cheerful Hero Banner */}
            <section className="relative bg-card/95 rounded-[26px] p-4 pt-9 border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mb-3.5 overflow-hidden">
              <FestiveLights className="absolute top-0 left-3 right-3 h-5" />
              <div className="flex items-center gap-3.5">
                <BrainMascot size={62} className="shrink-0 anim-float" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="grad-title text-[26px] font-extrabold leading-tight text-[var(--h-e23b48)] m-0">
                      {tr('Mintea Rapidă')}
                    </h1>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide bg-[var(--h-e23b48)] text-white px-2 py-0.5 rounded-full">
                      {tr('❄️ Sărbători fericite!')}
                    </span>
                  </div>
                  {me ? (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[var(--h-fff4c2)] text-[var(--h-7a5200)] border border-[var(--h-f5cf5b)] px-2.5 py-0.5 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" />
                        {weeklyPoints} {tr('pct săpt. asta')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[var(--h-fef9c3)] text-[var(--h-854d0e)] px-2.5 py-0.5 rounded-full">
                        ⭐ {earnedStars}/{maxStars}
                      </span>
                    </div>
                  ) : (
                    <p className="font-body text-[13px] text-[var(--h-4a5a82)] leading-snug mt-0.5 mb-0">
                      {tr('Primele')} <b>{tr('4 jocuri')}</b> {tr('sunt libere. Celelalte')} <b>{GAMES.length - 4}</b> {tr('se\n                      deschid cu un cont.')}
                    </p>
                  )}
                </div>
              </div>

              {!me && (
                <div className="mt-3 pt-3 border-t border-[var(--h-d9edfb)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--h-5b6a91)]">
                    <span>{tr('Progres jocuri libere')}</span>
                    <span className="text-[var(--h-253358)] font-extrabold inline-flex items-center gap-2">
                      <span>{freeLevelsDone}/16 {tr('niveluri')}</span>
                      <span className="text-[var(--h-a16207)]">⭐ {earnedStars}/48</span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--h-eaf4fd)] overflow-hidden border border-[var(--h-cfe8f8)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${Math.max(earnedStars > 0 ? 6 : 0, (earnedStars / 48) * 100)}%`,
                        background: 'linear-gradient(90deg,var(--h-26cc6b),var(--h-ffd43b),var(--h-e23b48))',
                      }}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Provocarea zilei — întrebări fulger identice pentru toți */}
            <ChallengeCard api={api} />

            {/* Categorii principale: Jocuri / Teste / Cursuri */}
            <div className="grid gap-3.5 mb-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('games');
                }}
                className="toy-btn w-full flex items-center gap-3 text-left bg-card/95 rounded-[22px] p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] lg:flex-col lg:items-center lg:text-center lg:h-full lg:justify-center lg:gap-2.5"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--h-ffe6f0)] flex items-center justify-center text-[30px] leading-none shrink-0">
                  🎮
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px] font-extrabold text-[var(--h-253358)] leading-tight">
                    {tr('Jocuri')}
                  </b>
                  <small className="block font-body text-[12px] text-[var(--h-4a5a82)] leading-snug">
                    {GAMES.length} {tr('de jocuri de logică, memorie și atenție · clasamente și insigne')}
                  </small>
                </span>
                <ChevronRight className="w-5 h-5 text-[var(--h-8397bb)] shrink-0 lg:hidden" />
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('tests');
                }}
                className="toy-btn w-full flex items-center gap-3 text-left bg-card/95 rounded-[22px] p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] lg:flex-col lg:items-center lg:text-center lg:h-full lg:justify-center lg:gap-2.5"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--h-eaf5ff)] flex items-center justify-center text-[30px] leading-none shrink-0">
                  📖
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px] font-extrabold text-[var(--h-253358)] leading-tight">
                    {tr('Teste')}
                  </b>
                  <small className="block font-body text-[12px] text-[var(--h-4a5a82)] leading-snug">
                    {tr('Teste viteză de citire și alte surprize · răsfoiește gratuit')}
                  </small>
                </span>
                {me ? (
                  <span className="text-[11px] font-extrabold bg-[var(--h-e23b48)] text-white px-2.5 py-1 rounded-full shrink-0">
                    {tr('Nou')}
                  </span>
                ) : (
                  <span className="text-[11px] font-extrabold bg-[var(--h-fff0d6)] text-[var(--h-7a5200)] px-2.5 py-1 rounded-full border border-[var(--h-f0b653)] shrink-0">
                    {tr('👀 Previzualizare')}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('cursuri');
                }}
                className="toy-btn w-full flex items-center gap-3 text-left bg-card/95 rounded-[22px] p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] lg:flex-col lg:items-center lg:text-center lg:h-full lg:justify-center lg:gap-2.5"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--h-fff4c2)] flex items-center justify-center text-[30px] leading-none shrink-0">
                  🎓
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px] font-extrabold text-[var(--h-253358)] leading-tight">
                    {tr('Cursuri')}
                  </b>
                  <small className="block font-body text-[12px] text-[var(--h-4a5a82)] leading-snug">
                    {tr('Lecții și exerciții captivante pentru copii')}
                  </small>
                </span>
                <span className="text-[11px] font-extrabold bg-[var(--h-fff0d6)] text-[var(--h-7a5200)] px-2.5 py-1 rounded-full border border-[var(--h-f0b653)] shrink-0">
                  {tr('NOU')}
                </span>
              </button>
            </div>

            <FooterLinks
              onTerms={() => setView('terms')}
              onPrivacy={() => setView('privacy')}
              onReport={() => setView('report')}
            />
          </div>
  );
}
