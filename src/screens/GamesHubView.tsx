import { FREE_IDS, GAMES, GROUPS, artIndexForGroup, isFreeGame } from '../lib/constants';
import { StatusMessage } from '../components/StatusMessage';
import { Art } from '../components/Art';
import { WaCta } from '../components/WaCta';
import { countWord, tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { CheckCircle2, Heart, Lock, Play, Search, Unlock, X } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';
import { ToyButton } from '../components/ToyButton';
import React from 'react';

import type { AppApi } from '../useApp';
import { GameCard } from '../components/GameCard';
import { ActivityCard } from '../components/ActivityCard';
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
            <ScreenHeader
              onBack={() => setView('home')}
              title={tr('🎮 Jocuri')}
              titleClass="hub-title m-0"
              headerClass="flex items-center justify-between gap-2 mb-6"
              right={
                <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                  {GAMES.length}
                </span>
              }
            />

            {/* Compact Daily Challenge Card */}
            {featuredMission && (
              <section
                className={`rounded-3xl p-4 mb-4 border-2 flex items-center justify-between gap-3 ${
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
                    <p className="hub-sub break-words m-0 mt-0.5">
                      {dailyMissionsDone === dailyMissions.length
                        ? (api.lang === 'ro' ? 'Ai îndeplinit toate misiunile de azi!' : 'Все задания на сегодня выполнены!')
                        : featuredMission.done
                        ? tr('🎯 Misiunile zilei')
                        : tr(featuredMission.title)}
                    </p>
                  </div>
                </button>

                {!featuredMission.done && featuredMission.gameId ? (
                  <ToyButton
                    oneShot
                    onClick={() => startGame(featuredMission.gameId!, featuredMission.level ?? 0)}
                    icon={<Play className="w-3.5 h-3.5 fill-current" />}
                    className="shrink-0 inline-flex items-center gap-1 min-h-[44px] bg-[var(--h-e23b48)] text-white font-extrabold text-xs px-4 py-2 rounded-2xl shadow-[0_3px_0_var(--h-b32733)]"
                    classes="toy-btn"
                  >
                    {tr('Joacă')}
                  </ToyButton>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setView('prog');
                    }}
                    className="toy-btn shrink-0 inline-flex items-center gap-1 bg-card text-[var(--h-253358)] font-extrabold text-xs px-4 py-2 rounded-2xl border-2 border-[var(--h-bfe2f5)] shadow-[0_2px_0_var(--h-8ec5e8)]"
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
                <h2 className="hub-sub m-0">{tr('Antrenament rapid')}</h2>
                <p className="font-body hub-instr m-0">
                  {tr('3 jocuri fără cronometru. Obiectivul: termină toate rundele. Antrenamentul nu schimbă recordurile.')}
                </p>
              </div>
              <ToyButton
                oneShot
                onClick={startQuickWorkout}
                className="shrink-0 inline-flex items-center justify-center min-h-[44px] rounded-2xl bg-[var(--h-3478c9)] text-white font-extrabold text-xs px-4 py-2 shadow-[0_3px_0_var(--h-245a9b)]"
                classes="toy-btn"
              >
                {tr('Începe')}
              </ToyButton>
            </section>

            {/* WhatsApp Access CTA for guests */}
            {!me && (
              <WaCta className="gap-2 text-base mb-6">
                {tr('Vrei acces la toate jocurile? Scrie-mi pe WhatsApp')}
              </WaCta>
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
                  className="w-full rounded-2xl border-2 border-[var(--input-border)] bg-card/95 pl-10 pr-10 py-2.5 text-sm font-bold text-[var(--h-253358)] placeholder:text-[var(--h-94a4c2)] focus:outline-none focus:border-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-8ec5e8)]"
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
                <p className="font-body text-xs font-bold text-[var(--h-5b6a91)] mb-2">
                  {tr('Jocuri găsite:')} {searchResults.length}
                </p>
                {searchResults.length ? (
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
                  <StatusMessage
                    tone="empty"
                    art={<Glyph name="search" size={26} />}
                    message={`${tr('Nu am găsit niciun joc cu „')}${search}”.`}
                    action={{ label: tr('Șterge căutarea'), onClick: () => setSearch('') }}
                  />
                )}
              </div>
            ) : (
              <>
                {/* Favorite pinned games (when user has pinned any) */}
                {favoriteGames.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="hub-title m-0 flex items-center gap-1.5">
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
                          className="toy-btn shrink-0 flex items-center gap-2 rounded-2xl px-4 py-2 border-0 font-extrabold text-sm text-[var(--h-253358)]"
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
                <div className="flex items-center justify-between mb-4">
                  <h2 className="hub-title m-0 flex items-center gap-1.5">
                    <span><Glyph name="star" size={18} /></span> {tr('Jocuri libere')}
                  </h2>
                  <span className="text-xs font-extrabold bg-card/80 text-[var(--h-19a352)] border border-[var(--h-b4f0ca)] px-2 py-0.5 rounded-full">
                    {tr('4 gratuite')}
                  </span>
                </div>
                {/* P33 — disponibilitatea explicată înainte de alegere */}
                <p className="font-body text-xs font-bold text-[var(--h-5b6a91)] -mt-2 mb-3">
                  {tr('Aceste jocuri pornesc direct, fără cont. Celelalte cer cont.')}
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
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
                <div className="flex items-center justify-between mb-4">
                  <h2 className="hub-title m-0 flex items-center gap-1.5">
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
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {GROUPS.map((grp) => {
                    const count = GAMES.filter((g) => g.grp === grp.id).length;
                    return (
                      <ActivityCard
                        key={grp.id}
                        onClick={() => openGroup(grp.id)}
                        className={`toy-btn game-card group min-h-[136px] ${
                          me ? '' : 'game-card-locked'
                        }`}
                        style={
                          { '--card-bg': grp.color, '--card-lip': grp.lip } as React.CSSProperties
                        }
                        art={
                          <>
                            <span
                              className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
                              aria-hidden="true"
                            />
                            <div className="flex items-start justify-between w-full mb-1 relative">
                              <span className="inline-flex items-center justify-center">
                                {/* PR5: categoriile primesc ilustrația familiei (toy8–12/3) */}
                                <Art index={artIndexForGroup(grp.id)} size={52} radius={12} />
                              </span>
                              {!me && (
                                <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
                                  <Lock className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                          </>
                        }
                        title={tr(grp.n)}
                        titleClassName="hub-sub leading-tight relative"
                        description={tr(grp.desc)}
                        descriptionClassName="font-body hub-instr text-[var(--h-253358)]/80 relative mb-2"
                        bodyClassName="flex flex-col gap-[4px]"
                        footer={
                          <span className="mt-auto inline-block self-start text-[11.5px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2 py-0.5 rounded-full relative">
                            {count} {countWord(count, ['joc', 'jocuri'], ['игра', 'игры', 'игр'])} {!me ? tr('· vezi lista') : ''}
                          </span>
                        }
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>
  );
}
