import { BrainMascot } from '../components/Mascot';
import { StatusMessage } from '../components/StatusMessage';
import { GAME_MAP, LV, RESULT_MOMENT_ART, resultMoment } from '../lib/constants';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { ArrowRight, Star } from 'lucide-react';

import type { AppApi } from '../useApp';
import { Art } from '../components/Art';
import { Emoji, GameIcon, Glyph } from "../components/Glyph";

export function ResultView({ api }: { api: AppApi }) {
  const {
    continueQuickWorkout,
    me,
    nextStarHint,
    quickWorkout,
    resLocked,
    result,
    setQuickWorkout,
    setView,
    startGame,
  } = api;
  if (!result) return null;
  // P29 — reușită reală: record, 3 stele sau insignă nouă. Rundele grele nu primesc
  // animație punitivă; rămân cu sfatul calm din mesaj.
  const isRealSuccess = !!(result.isRecord || result.stars === 3 || result.newBadges.length > 0);
  // P50 — un singur pas recomandat, în ordinea: nivel următor > revizuire > alt joc.
  const nextLevelUp = result.stars >= 2 && result.level < 3;
  const nextStepText = nextLevelUp
    ? `${tr('Încearcă nivelul')} ${tr(LV[result.level + 1].n)}.`
    : result.meta.missed && result.meta.missed.length > 0
    ? tr('Joacă din nou acest joc și nivel, ca să scazi greșelile.')
    : tr('Alege alt joc sau alt nivel și continuă seria.');
  return (
          <div className="anim-fade-up relative pt-3 pb-6">

            <div className="bg-card/95 rounded-[28px] p-6 sm:p-7 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_7px_0_var(--h-8ec5e8)] relative overflow-hidden">
              <div className="anim-big-pop inline-block mb-1.5">
                {/* O singură ilustrație principală pe stare (prioritate: record >
                    excelent > deblocare > finalizat > modest); coroana apare DOAR
                    la record real. Decorativă — mesajele rămân textuale. */}
                <Art index={RESULT_MOMENT_ART[resultMoment(result)]} size={100} radius={20} />
              </div>

              {/* Staggered 1-3 Stars Row */}
              <div className="flex items-center justify-center gap-2 my-2">
                {[1, 2, 3].map((s) => {
                  const lit = s <= result.stars;
                  return (
                    <Star
                      key={s}
                      aria-hidden="true"
                      className={`w-10 h-10 ${
                        lit
                          ? 'fill-amber-400 text-amber-500 drop-shadow-sm'
                          : 'fill-[var(--h-e8f0f9)] text-[var(--h-c4d2e4)]'
                      } ${s === 2 ? '-mt-2 w-12 h-12' : ''} ${
                        // P29 — o singură animație: steaua centrală, doar la reușită reală.
                        s === 2 && lit && isRealSuccess ? 'anim-celebrate-star' : ''
                      }`}
                    />
                  );
                })}
              </div>

              {/* P26 — mascota: bucurie la reușită, încurajare la rezultate mai mici. Decorativă. */}
              <div className="flex justify-center my-1">
                <BrainMascot
                  size={64}
                  mood={isRealSuccess ? 'success' : 'encourage'}
                />
              </div>

              <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[var(--h-5b6a91)] uppercase tracking-wide mt-1">
                <span>
                  <GameIcon id={result.game.id} size={18} /> {tr(result.game.n)}
                </span>
                <span>·</span>
                <span>
                  <span className="inline-block w-3 h-3 rounded-full border-2 border-[rgba(43,34,80,0.25)] align-middle" style={{ background: LV[result.level].color }} /> {tr(LV[result.level].n)}
                </span>
              </div>

              <h2 className="text-6xl font-extrabold text-[var(--h-253358)] my-1 leading-none">
                {result.score}
              </h2>

              <div className="flex items-center justify-center flex-wrap gap-1.5 mt-1.5 mb-2">
                {result.meta.correct > 0 && result.meta.mistakes === 0 && (
                  <span className="inline-flex items-center gap-1 bg-[var(--ok-soft)] text-[var(--ok-ink)] border border-[var(--ok-bd)] text-xs font-extrabold px-3 py-1 rounded-full">
                    <Glyph name="check" size={14} />
                    {tr('🎯 Fără greșeală!')}
                  </span>
                )}
                {result.meta.maxCombo >= 3 && (
                  <span className="inline-flex items-center gap-1 bg-[var(--h-ffedd5)] text-[var(--h-9a3412)] text-xs font-extrabold px-2.5 py-1 rounded-full">
                    {tr('🔥 Serie max:')} {result.meta.maxCombo}
                  </span>
                )}
              </div>

              <StatusMessage
                tone={result.isRecord ? 'success' : 'info'}
                title={
                  result.isRecord
                    ? result.oldBest > 0
                      ? `${tr('Record nou!')} (+${result.score - result.oldBest})`
                      : tr('Record nou!')
                    : undefined
                }
                message={result.message}
                className="mt-2 mb-3 text-left"
              />

              <div className="bg-[var(--h-f2f9ff)] rounded-2xl py-2.5 px-4 border border-[var(--h-cfe8f8)] inline-flex flex-col items-center gap-0.5 text-sm font-bold text-[var(--h-4a5a82)]">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  {tr('Recordul tău la acest nivel:')} <b className="text-[var(--h-253358)]">{result.newBest}</b>
                </span>
                {nextStarHint && (
                  <span className="font-body text-xs text-[var(--h-8397bb)]">
                    {tr('Încă')} <b>{nextStarHint.diff} pct</b> {tr('până la')}{' '}
                    {Array.from({ length: nextStarHint.nextCount }, (_, i) => (
            <Glyph key={i} name="star" size={16} />
          ))}!
                  </span>
                )}
              </div>

              {/* P50 — recapitulare: cum s-a calculat scorul, un lucru de exersat, pasul următor */}
              <section
                aria-label={tr('Recapitulare')}
                className="mt-3 text-left rounded-2xl border-2 border-[var(--h-cfe8f8)] bg-[var(--h-f2f9ff)] p-3.5 text-[var(--h-4a5a82)] flex flex-col gap-2.5"
              >
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--h-8397bb)]">
                    {tr('Cum s-a calculat scorul')}
                  </div>
                  <p className="font-body text-sm m-0 mt-0.5">
                    {tr('{c} răspunsuri corecte · {m} greșeli · serie maximă {x}')
                      .replace('{c}', String(result.meta.correct))
                      .replace('{m}', String(result.meta.mistakes))
                      .replace('{x}', String(result.meta.maxCombo))}
                  </p>
                  <p className="font-body text-xs m-0 mt-0.5">
                    {tr('Nivel {l} ({d}): fiecare punct de bază contează de {x} ori.')
                      .replace('{l}', tr(LV[result.level].n))
                      .replace('{d}', tr(LV[result.level].sub))
                      .replace('{x}', String(LV[result.level].m))}
                  </p>
                </div>

                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--h-8397bb)]">
                    {tr('De exersat')}
                  </div>
                  <p className="font-body text-sm font-bold m-0 mt-0.5">
                    {result.meta.missed && result.meta.missed.length > 0
                      ? `${tr('Revezi:')} ${result.meta.missed[0]}`
                      : tr('Fără greșeli în runda asta. Exersează ritmul.')}
                  </p>
                </div>

                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--h-8397bb)]">
                    {tr('Pasul următor')}
                  </div>
                  <p className="font-body text-sm m-0 mt-0.5">{nextStepText}</p>
                </div>

                <p className="font-body text-xs m-0">
                  {me
                    ? tr('Scorul tău e salvat în clasamentul acestui joc și nivel.')
                    : tr('Ca oaspete: scorul rămâne doar pe acest telefon și nu intră în clasament.')}
                </p>
              </section>
            </div>

            {/* Newly unlocked badges celebration */}
            {result.newBadges.length > 0 && (
              <div className="mt-3 space-y-2">
                {result.newBadges.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setView('prog');
                    }}
                    className="toy-btn w-full rounded-2xl p-3 border-2 flex items-center gap-3 text-left"
                    style={{
                      backgroundColor: b.color,
                      borderColor: b.lip,
                      boxShadow: `0 4px 0 ${b.lip}`,
                    }}
                  >
                    <span className="leading-none"><Emoji code={b.e} size={28} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)]">
                        {tr('🏅 Insignă nouă deblocată!')}
                      </div>
                      <div className="text-base font-extrabold text-[var(--h-253358)] leading-tight">
                        {tr(b.n)}
                      </div>
                      <div className="font-body text-xs text-[var(--h-1f3a66)]/85">{tr(b.d)}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Newly completed daily missions */}
            {result.completedMissions.length > 0 && (
              <StatusMessage
                tone="success"
                compact
                className="mt-3"
                message={`${tr('Misiune zilnică îndeplinită:')} ${result.completedMissions.map((m) => m.title).join(' · ')}`}
              />
            )}

            {quickWorkout ? (
              <div className="mt-4 space-y-2.5">
                <section className="rounded-2xl bg-[var(--h-eaf5ff)] border-2 border-[var(--h-a8d8fc)] p-3 text-center">
                  <p className="text-sm font-extrabold text-[var(--h-253358)] m-0">
                    {tr('Antrenament · jocul')} {quickWorkout.index + 1} {tr('din')} {quickWorkout.gameIds.length}
                  </p>
                  <p className="font-body text-xs text-[var(--h-3c4c73)] m-0 mt-1">
                    {quickWorkout.index + 1 < quickWorkout.gameIds.length
                      ? `${tr('Urmează:')} ${tr(GAME_MAP[quickWorkout.gameIds[quickWorkout.index + 1]].n)}`
                      : tr('Ultimul joc! După acesta, antrenamentul este gata.')}
                  </p>
                  <div className="timebar-track mt-2">
                    <div
                      className="timebar-fill is-progress"
                      style={{ clipPath: `inset(0 ${100 - ((quickWorkout.index + 1) / quickWorkout.gameIds.length) * 100}% 0 0)` }}
                    />
                  </div>
                </section>
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={continueQuickWorkout}
                  className={`toy-btn w-full ${
                    quickWorkout.index + 1 < quickWorkout.gameIds.length ? 'toy-start' : 'toy-pri'
                  } ${resLocked ? 'opacity-50' : ''}`}
                >
                  {quickWorkout.index + 1 < quickWorkout.gameIds.length
                    ? tr('➡️ Următorul joc')
                    : tr('🎉 Încheie antrenamentul')}
                </button>
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => startGame(result.game.id, result.level)}
                  className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {tr('🔄 Repetă acest joc')}
                </button>
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => {
                    setQuickWorkout(null);
                    setView('games');
                  }}
                  className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {tr('Oprește antrenamentul')}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => startGame(result.game.id, result.level)}
                  className={`toy-btn toy-start w-full relative overflow-hidden ${
                    resLocked ? 'opacity-65' : ''
                  }`}
                >
                  {resLocked && (
                    <span
                      className="pointer-events-none absolute inset-0 bg-card/25 anim-unlock-fill"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative">{tr('🔄 Joacă din nou')}</span>
                </button>

                {result.stars >= 2 && result.level < 3 && (
                  <button
                    type="button"
                    disabled={resLocked}
                    onClick={() => startGame(result.game.id, result.level + 1)}
                    className={`toy-btn w-full min-h-[50px] rounded-[18px] font-extrabold text-base flex items-center justify-center gap-2 bg-[var(--h-83eba6)] text-[var(--h-124a28)] border-0 shadow-[0_4px_0_var(--h-46bc70)] ${
                      resLocked ? 'opacity-50' : ''
                    }`}
                  >
                    <span>
                      {tr('Încearcă')} <span className="inline-block w-3 h-3 rounded-full border-2 border-[rgba(43,34,80,0.25)] align-middle" style={{ background: LV[result.level + 1].color }} /> {LV[result.level + 1].n}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => {
                    sfx.tap();
                    setView('prog');
                  }}
                  className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {tr('Vezi progresul')}
                </button>

                {/* P50 — „Repetă” (același joc și nivel) ≠ „Alt joc” (catalogul de jocuri) */}
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => {
                    sfx.tap();
                    setView('games');
                  }}
                  className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {tr('🎮 Alt joc')}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={resLocked}
                    onClick={() => {
                      sfx.tap();
                      setView('pick');
                    }}
                    className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                  >
                    {tr('Alt nivel')}
                  </button>
                  <button
                    type="button"
                    disabled={resLocked}
                    onClick={() => {
                      sfx.tap();
                      setView('home');
                    }}
                    className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                  >
                    {tr('🏠 Acasă')}
                  </button>
                </div>
              </div>
            )}
          </div>
  );
}
