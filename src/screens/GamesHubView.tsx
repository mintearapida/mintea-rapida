import { FREE_IDS, GAMES, GROUPS, WA_ACCESS_URL, isFreeGame } from '../lib/constants';
import { plural, tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { ArrowLeft, CheckCircle2, Heart, Lock, MessageCircle, Play, Search, Unlock, X } from 'lucide-react';
import React from 'react';

import type { AppApi } from '../useApp';
import { GameCard } from '../components/GameCard';
import { Emoji, GameIcon, Glyph } from "../components/Glyph";

export function GamesHubView({ api }: { api: AppApi }) {
  const {
    best,
    dailyMissions,
    dailyMissionsDone,
    favoriteGames,
    featuredMission,
    me,
    openGroup,
    openPick,
    progress,
    search,
    searchResults,
    setSearch,
    setView,
    startGame,
    startQuickWorkout,
  } = api;
  return (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('🎮 Jocuri')}</h1>
              <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                {GAMES.length}
              </span>
            </header>

            {/* Compact Daily Challenge Card */}
            {featuredMission && (
              <section
                className={`rounded-3xl p-3.5 mb-4 border-2 flex items-center justify-between gap-3 ${
                  dailyMissionsDone === dailyMissions.length
                    ? 'bg-[var(--h-e6fced)] border-[var(--h-65d191)] shadow-[0_4px_0_var(--h-46bc70)]'
                    : 'bg-gradient-to-r from-[var(--h-fff3c4)] via-[var(--h-ffe6f0)] to-[var(--h-e4f3ff)] border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setView('prog');
                  }}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer bg-transparent border-0 p-0"
                >
                  <span className="w-11 h-11 rounded-2xl bg-card/85 flex items-center justify-center text-2xl shrink-0 shadow-sm">
                    {dailyMissionsDone === dailyMissions.length ? <Glyph name="sparkle" size={22} /> : <Emoji code={featuredMission.e} size={22} />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-e23b48)]">
                        {tr('🎯 Misiunile zilei')}
                      </span>
                      <span className="text-[10.5px] font-extrabold bg-card/80 text-[var(--h-253358)] px-2 py-0.5 rounded-full">
                        {dailyMissionsDone}/{dailyMissions.length} {tr('misiuni')}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[var(--h-253358)] truncate m-0 mt-0.5">
                      {dailyMissionsDone === dailyMissions.length
                        ? (api.lang === 'ro' ? 'Ai îndeplinit toate misiunile de azi!' : 'Все задания на сегодня выполнены!')
                        : featuredMission.done
                        ? tr('🎯 Misiunile zilei')
                        : tr(featuredMission.title)}
                    </p>
                  </div>
                </button>

                {!featuredMission.done && featuredMission.gameId ? (
                  <button
                    type="button"
                    onClick={() => startGame(featuredMission.gameId!, featuredMission.level ?? 0)}
                    className="toy-btn shrink-0 inline-flex items-center gap-1 bg-[var(--h-e23b48)] text-white font-extrabold text-xs px-3.5 py-2.5 rounded-2xl shadow-[0_3px_0_var(--h-b32733)]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {tr('Joacă')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setView('prog');
                    }}
                    className="toy-btn shrink-0 inline-flex items-center gap-1 bg-card text-[var(--h-253358)] font-extrabold text-xs px-3 py-2 rounded-2xl border-2 border-[var(--h-bfe2f5)] shadow-[0_2px_0_var(--h-8ec5e8)]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--h-19a352)]" />
                    {tr('Trofee')}
                  </button>
                )}
              </section>
            )}

            {/* Short, guided practice session */}
            <section className="bg-[var(--h-eaf5ff)] rounded-3xl p-4 mb-4 border-2 border-[var(--h-a8d8fc)] shadow-[0_4px_0_var(--h-6aaee3)] flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-card flex items-center justify-center shrink-0 shadow-sm">
                <Glyph name="puzzle" size={26} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-extrabold text-[var(--h-253358)] m-0">{tr('Antrenament rapid')}</h2>
                <p className="font-body text-xs text-[var(--h-3c4c73)] m-0 leading-snug">
                  {tr('3 jocuri, câte un nivel. Obiectivul: termină toate rundele — nu ai nevoie de record!')}
                </p>
              </div>
              <button
                type="button"
                onClick={startQuickWorkout}
                className="toy-btn shrink-0 rounded-2xl bg-[var(--h-3478c9)] text-white font-extrabold text-xs px-3.5 py-2.5 shadow-[0_3px_0_var(--h-245a9b)]"
              >
                {tr('Începe')}
              </button>
            </section>

            {/* WhatsApp Access CTA for guests */}
            {!me && (
              <a
                href={WA_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="toy-wa flex items-center justify-center gap-2 py-3.5 px-4 text-[15px] mb-5"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{tr('Vrei acces la toate jocurile? Scrie-mi pe WhatsApp')}</span>
              </a>
            )}

            {/* Quick Search for logged-in accounts (43 games!) */}
            {me && (
              <div className="relative mb-4">
                <Search className="w-4 h-4 text-[var(--h-8397bb)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={tr('Caută un joc')}
                  placeholder={tr('Caută un joc (ex: șah, ceas, zaruri)…')}
                  className="w-full rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-card/95 pl-10 pr-10 py-2.5 text-sm font-bold text-[var(--h-253358)] placeholder:text-[var(--h-94a4c2)] focus:outline-none focus:border-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-8ec5e8)]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-8397bb)] hover:text-[var(--h-253358)] cursor-pointer"
                    aria-label={tr('Șterge căutarea')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Search results mode */}
            {me && search.trim() ? (
              <div>
                <p className="font-body text-xs font-bold text-[var(--h-5b6a91)] mb-2.5 px-1">
                  {tr('Jocuri găsite:')} {searchResults.length}
                </p>
                {searchResults.length ? (
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {searchResults.map((g) => (
                      <GameCard
                        key={g.id}
                        game={g}
                        best={best}
                        isFav={progress.favorites.includes(g.id)}
                        onClick={() => openPick(g.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-card/90 rounded-3xl p-6 text-center border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                    <div className="text-3xl mb-1"><Glyph name="search" size={30} /></div>
                    <p className="font-bold">{tr('Nu am găsit niciun joc cu „')}{search}”.</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Favorite pinned games (when user has pinned any) */}
                {favoriteGames.length > 0 && (
                  <div className="mb-5">
                    <div className="flex items-center justify-between px-1 mb-2">
                      <h2 className="text-base font-extrabold text-[var(--h-253358)] m-0 flex items-center gap-1.5">
                        <Heart className="w-4 h-4 fill-[var(--h-e2485c)] text-[var(--h-e2485c)]" />
                        {tr('Preferatele mele')}
                      </h2>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
                      {favoriteGames.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => openPick(g.id)}
                          className="toy-btn shrink-0 flex items-center gap-2 rounded-2xl px-3.5 py-2 border-0 font-extrabold text-sm text-[var(--h-253358)]"
                          style={{
                            backgroundColor: g.color,
                            boxShadow: `0 4px 0 ${g.lip}`,
                          }}
                        >
                          <span className="inline-flex items-center justify-center"><GameIcon id={g.id} size={20} /></span>
                          <span>{tr(g.n)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4 Free Games */}
                <div className="flex items-center justify-between px-1 mb-2">
                  <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 flex items-center gap-1.5">
                    <span><Glyph name="star" size={18} /></span> {tr('Jocuri libere')}
                  </h2>
                  <span className="text-xs font-extrabold bg-card/80 text-[var(--h-19a352)] border border-[var(--h-b4f0ca)] px-2.5 py-0.5 rounded-full">
                    {tr('4 gratuite')}
                  </span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-6">
                  {GAMES.filter((g) => isFreeGame(g.id)).map((g) => (
                    <GameCard
                      key={g.id}
                      game={g}
                      best={best}
                      isFav={progress.favorites.includes(g.id)}
                      onClick={() => openPick(g.id)}
                    />
                  ))}
                </div>

                {/* 6 Account Game Categories */}
                <div className="flex items-center justify-between px-1 mb-2">
                  <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 flex items-center gap-1.5">
                    {me ? (
                      <Unlock className="w-4 h-4 text-[var(--h-19a352)]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[var(--h-8397bb)]" />
                    )}
                    {tr('Jocuri cu cont')}
                  </h2>
                  <span className="text-xs font-bold text-[var(--h-5b6a91)]">
                    {GAMES.length - FREE_IDS.length} {tr('jocuri · 6 categorii')}
                  </span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {GROUPS.map((grp) => {
                    const count = GAMES.filter((g) => g.grp === grp.id).length;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => openGroup(grp.id)}
                        className={`toy-btn game-card group min-h-[138px] ${
                          me ? '' : 'game-card-locked'
                        }`}
                        style={
                          { '--card-bg': grp.color, '--card-lip': grp.lip } as React.CSSProperties
                        }
                      >
                        <span
                          className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
                          aria-hidden="true"
                        />
                        <div className="flex items-start justify-between w-full mb-1 relative">
                          <span className="inline-flex items-center justify-center"><GameIcon id={grp.id} size={32} /></span>
                          {!me && (
                            <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <b className="text-[17px] font-extrabold leading-tight text-[var(--h-253358)] relative">
                          {tr(grp.n)}
                        </b>
                        <small className="font-body text-[12px] text-[var(--h-253358)]/80 relative mb-2">
                          {tr(grp.desc)}
                        </small>
                        <span className="mt-auto inline-block self-start text-[11.5px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full relative">
                          {count} {plural(count, ['joc', 'jocuri'], ['игра', 'игры', 'игр'])} {!me ? tr('· vezi lista') : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
  );
}
