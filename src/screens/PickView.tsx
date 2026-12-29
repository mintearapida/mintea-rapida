/* eslint-disable @next/next/no-img-element -- P12: ilustrație de nivel cu fallback onError + lazy loading */
import { LV } from '../lib/constants';
import { GameIcon, Glyph, UiIcon } from "../components/Glyph";
import { RulesModal } from '../components/RulesModal';
import { needsRuleCard } from '../lib/gameRules';
import { ScreenHeader } from '../components/ScreenHeader';
import { ActivityCard } from '../components/ActivityCard';
import { tr } from '../lib/i18n';
import { getStars, levelAdvice } from '../lib/progress';
import { sfx } from '../lib/sound';
import { Star } from 'lucide-react';
import React, { useRef, useState } from 'react';

import type { AppApi } from '../useApp';

export function PickView({ api }: { api: AppApi }) {
  const {
    activeGame,
    best,
    progress,
    setActiveGroupId,
    setView,
    startGame,
    toggleFavorite,
  } = api;
  const [rulesOpen, setRulesOpen] = useState(false);
  // P34 — nivelul recomandat (din ultima rundă) este separat de recordul de la fiecare nivel.
  const recommended = levelAdvice(progress, best, activeGame.id);
  const recommendedLevel = recommended.kind === 'none' ? -1 : recommended.level;
  const rulesBtnRef = useRef<HTMLButtonElement>(null);
  return (
          <div className="anim-fade-up">
            <ScreenHeader
              onBack={() => {
                if (activeGame.grp === 'free') {
                  setView('games');
                } else {
                  setActiveGroupId(activeGame.grp);
                  setView('grp');
                }
              }}
              title={
                <>
                  <GameIcon id={activeGame.id} size={32} /> {tr(activeGame.n)}
                </>
              }
              titleClass="text-xl font-extrabold text-[var(--h-253358)] m-0 truncate"
              headerClass="flex items-center justify-between gap-2 mb-4"
              right={
                <button
                  type="button"
                  className="toy-btn toy-icon-btn"
                  onClick={() => toggleFavorite(activeGame.id)}
                  aria-label={tr('Adaugă la favorite')}
                  title={
                    progress.favorites.includes(activeGame.id)
                      ? tr('Scoate din favorite')
                      : tr('Adaugă la favorite')
                  }
                >
                  <UiIcon
                    name="favorite"
                    size={20}
                    filled={progress.favorites.includes(activeGame.id)}
                    className={`w-5 h-5 ${
                      progress.favorites.includes(activeGame.id) ? '' : 'opacity-45'
                    }`}
                  />
                </button>
              }
            />

            <div
              className="rounded-3xl p-4 mb-4 flex items-center gap-3.5 shadow-[0_5px_0_rgba(43,34,80,0.14)]"
              style={{ backgroundColor: activeGame.color }}
            >
              <span className="w-14 h-14 rounded-2xl bg-card/75 flex items-center justify-center text-4xl shrink-0">
                <GameIcon id={activeGame.id} size={48} />
              </span>
              <div>
                <p className="font-extrabold text-base text-[var(--h-253358)] m-0">{tr(activeGame.d)}</p>
                <p className="font-body text-xs text-[var(--h-253358)]/80 mt-0.5 m-0">
                  {tr('Alege nivelul potrivit pentru tine:')}
                </p>
                {/* P34 — diferența dintre niveluri, cu exemplu scurt (multiplicatorii reali din LV) */}
                <p className="font-body text-xs text-[var(--h-253358)]/80 mt-1 m-0">
                  {tr('Nivelul mai greu dă mai multe puncte pentru fiecare răspuns corect. Ex.: Ușor = 1 pct, Greu = 2 pct.')}
                </p>
              </div>
            </div>

            {needsRuleCard(activeGame.id) && (
              <button
                ref={rulesBtnRef}
                type="button"
                className="toy-btn toy-sec w-full flex items-center justify-center gap-2 mb-4"
                onClick={() => {
                  sfx.tap();
                  setRulesOpen(true);
                }}
              >
                <UiIcon name="help" size={16} className="w-4 h-4" />
                {tr('Cum se joacă')}
              </button>
            )}

            {/* P2-4: recomandare de nivel după ultima rundă (anti-frustrare) */}
            {(() => {
              const advice = levelAdvice(progress, best, activeGame.id);
              if (advice.kind === 'none') return null;
              return (
                <div className="mb-4 rounded-2xl border-2 border-[var(--h-ffe28a)] bg-[var(--h-fff4c2)] p-2.5 text-center">
                  <p className="m-0 font-body text-xs font-bold text-[var(--h-6e5200)]">
                    <Glyph name="bulb" size={13} />{' '}
                    {advice.kind === 'easier'
                      ? tr('Ultima rundă a fost grea — încearcă mai ușor:')
                      : tr('Ultima rundă a fost ușoară — poți încerca mai greu:')}{' '}
                    <strong>{tr(LV[advice.level]?.n ?? String(advice.level + 1))}</strong>
                  </p>
                </div>
              );
            })()}

            <div className="grid gap-3 lg:grid-cols-2">
              {LV.map((lv, i) => {
                const rec = best[`${activeGame.id}_${i}`] || 0;
                const st = getStars(activeGame.id, rec, i);
                const isRecommended = i === recommendedLevel;
                return (
                  <ActivityCard
                    key={tr(lv.n)}
                    onClick={() => startGame(activeGame.id, i)}
                    aria-describedby={isRecommended ? `rec-${activeGame.id}-${i}` : undefined}
                    className="toy-btn level-btn"
                    style={{ '--lv-bg': lv.color, '--lv-lip': lv.lip } as React.CSSProperties}
                    art={
                      <img
                        src={`/levels/${['usor', 'mediu', 'greu', 'avansat'][i] ?? 'usor'}.webp`}
                        alt=""
                        aria-hidden="true"
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 object-contain shrink-0"
                      />
                    }
                    title={
                      <>
                        {tr(lv.n)}
                        {isRecommended && (
                          <span
                            id={`rec-${activeGame.id}-${i}`}
                            className="ml-2 align-middle inline-block text-[11px] font-extrabold bg-card/75 text-[var(--h-253358)] px-2 py-0.5 rounded-full"
                          >
                            {tr('Recomandat pentru tine')}
                          </span>
                        )}
                      </>
                    }
                    titleClassName="block text-xl leading-tight"
                    description={tr(lv.sub)}
                    descriptionClassName="font-body text-xs opacity-80"
                    bodyClassName="ml-3 flex-1 text-left"
                    trailing={
                      <span className="flex flex-col items-end gap-1">
                        <span className="inline-flex items-center gap-0.5" aria-label={tr('{n} din 3 stele').replace('{n}', String(st))}>
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-4 h-4 ${
                                n <= st
                                  ? 'fill-amber-400 text-amber-600 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]'
                                  : 'fill-white/45 text-[var(--h-253358)]/20'
                              }`}
                            />
                          ))}
                        </span>
                        <span className="text-xs font-extrabold bg-card/75 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full">
                          {tr('Record:')} {rec}
                        </span>
                      </span>
                    }
                  />
                );
              })}
            </div>

            <p className="hidden sm:block text-center font-body text-xs text-[var(--h-71819f)] mt-4">
              {tr('💡 Sfat pe calculator: poți folosi tastele')} <b>1–6</b> {tr('pentru răspunsuri,')} <b>{tr('Space')}</b>{' '}
              la reflexe și <b>{tr('Esc')}</b> {tr('pentru pauză.')}
            </p>

            {rulesOpen && (
              <RulesModal gameId={activeGame.id} trigger={() => rulesBtnRef.current} onClose={() => setRulesOpen(false)} />
            )}
          </div>
  );
}
