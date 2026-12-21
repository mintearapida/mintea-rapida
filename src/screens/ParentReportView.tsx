/**
 * Zona Părintelui (P0-4) + Raportul copilului (P0-5).
 *
 * Raport DESCRIVITIV, DOAR-CITIRE: frecvență, timp estimat, recorduri,
 * evoluție comparativă (text), puncte tari și „de exersat” (după stele),
 * istoricul ultimelor activități. NU evaluează inteligența, NU dă concluzii
 * educaționale, NU modifică datele. Accesul trece printr-o întrebare de adult
 * (ParentGate), iar datele sunt cele deja sincronizate în starea aplicației
 * (cont + dispozitiv, fără consultări suplimentare când nu e nevoie).
 */
import React, { useEffect, useMemo, useState } from 'react';
import type { AppApi } from '../useApp';
import { isGateUnlocked, ParentGate } from '../components/ParentGate';
import { Glyph } from '../components/Glyph';
import { GAME_MAP, LV } from '../lib/constants';
import { relDay } from '../lib/format';
import { gameBestSeries, lastVsRecord, sparkPoints, type DayPoint } from '../lib/charts';
import { deriveHighlights, gameSummary, getStreakInfo } from '../lib/progress';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { sb } from '../lib/supabase';

/** Minute per rundă pentru estimarea timpului — aproximare descriptivă, nu măsurătoare. */
const ESTIMATED_MIN_PER_ROUND = 2;

interface RecentRow {
  at: number;
  gameId: string;
  level: number;
  score: number;
  isRecord: boolean;
}

/** Secțiune-uniformă a raportului: card cu titlu. */
const Section: React.FC<{ id: string; title: string; tone: string; children: React.ReactNode }> = ({
  id,
  title,
  tone,
  children,
}) => (
  <section aria-labelledby={id} className={`mt-4 bg-card/95 rounded-[26px] p-4 border-2 ${tone}`}>
    <h2 id={id} className="text-base font-extrabold text-[var(--h-253358)] mb-2.5 flex items-center gap-1.5">
      {title}
    </h2>
    {children}
  </section>
);

const StatChip: React.FC<{ value: string | number; label: string }> = ({ value, label }) => (
  <div className="flex-1 min-w-[104px] rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-white px-2.5 py-2 text-center">
    <div className="text-xl font-extrabold text-[var(--h-253358)]">{value}</div>
    <div className="text-[10.5px] font-bold text-[var(--h-5b6a91)]">{label}</div>
  </div>
);

/** P1-1: sparkline SVG pentru evoluția unui joc (fără dependențe). */
const Sparkline: React.FC<{ series: DayPoint[]; label: string }> = ({ series, label }) => (
  <div className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-white px-2.5 py-2">
    <div className="text-xs font-extrabold text-[var(--h-253358)]">{label}</div>
    <svg viewBox="0 0 220 44" width="100%" height="44" role="img" aria-label={label} className="mt-1">
      <polyline points={sparkPoints(series, 220, 44)} fill="none" stroke="#6c3ce0" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
    <div className="flex justify-between font-body text-[9px] font-bold text-[var(--h-5b6a91)]">
      <span>{series[0]?.day.slice(5).replace('-', '.')}</span>
      <span>{series[series.length - 1]?.day.slice(5).replace('-', '.')}</span>
    </div>
  </div>
);

export function ParentReportView({ api }: { api: AppApi }) {
  const { me, best, progress, setView } = api;
  const [unlocked, setUnlocked] = useState(isGateUnlocked);
  // Momentul referință pentru calcule: o singură dată la montare (inițializator pur din perspectiva React).
  const [now] = useState(() => Date.now());
  // Istoricul ultimelor activități: rândurile locale (mereu disponibile) și, când
  // există cont, cele din user_recent_plays (până la 20). Fără rețea → rândurile locale.
  const localRows = useMemo<RecentRow[]>(
    () =>
      progress.recent
        .map((r) => ({ at: r.at, gameId: r.gameId, level: r.level, score: r.score, isRecord: r.isRecord }))
        .slice(0, 20),
    [progress.recent],
  );
  const [serverRows, setServerRows] = useState<RecentRow[] | null>(null);

  useEffect(() => {
    if (!unlocked || !me || !sb) return;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await sb
          .from('user_recent_plays')
          .select('game_id, level, score, is_record, played_at')
          .order('played_at', { ascending: false })
          .limit(20);
        if (!alive) return;
        setServerRows(
          !error && data && data.length > 0
            ? data.map((r: { game_id: string; level: number; score: number; is_record: boolean; played_at: string }) => ({
                at: new Date(r.played_at).getTime(),
                gameId: r.game_id,
                level: r.level,
                score: r.score,
                isRecord: Boolean(r.is_record),
              }))
            : null,
        );
      } catch {
        if (alive) setServerRows(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [unlocked, me]);

  const recent = me && serverRows ? serverRows : localRows;

  const stats = useMemo(() => {
    const streak = getStreakInfo(progress.activeDays);
    const highlights = deriveHighlights(best, progress.gamesPlayed);
    const estMinutes = progress.plays * ESTIMATED_MIN_PER_ROUND;
    // Comparație: ultimele 7 zile vs. cele 7 de dinainte, din daily-urile sincronizate.
    const dayMs = 86_400_000;
    let thisWeek = 0;
    let lastWeek = 0;
    for (const [key, d] of Object.entries(progress.daily)) {
      const day = new Date(`${key}T00:00:00`).getTime();
      const age = now - day;
      if (age >= 0 && age < 7 * dayMs) thisWeek += d.plays;
      else if (age >= 7 * dayMs && age < 14 * dayMs) lastWeek += d.plays;
    }
    const weekly = { thisWeek, lastWeek, comparable: thisWeek > 0 || lastWeek > 0 };
    return { streak, highlights, estMinutes, weekly };
  }, [progress, best, now]);

  if (!unlocked) {
    return (
      <div className="min-h-dvh bg-[linear-gradient(180deg,#c3e9ff_0%,#f3f1ff_45%,#fde7f3_100%)] p-3 pb-24">
        <ParentGate onUnlock={() => setUnlocked(true)} />
        <div className="mt-24 text-center">
          <button type="button" className="toy-btn toy-sec" onClick={() => setView('prog')}>
            {tr('Înapoi la progres')}
          </button>
        </div>
      </div>
    );
  }

  const name = me ? me.name : tr('copilul');
  const totalDoneLevels = progress.gamesPlayed.filter((id) => GAME_MAP[id]).reduce((acc, id) => acc + gameSummary(best, id).doneLevels.length, 0);

  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#c3e9ff_0%,#f3f1ff_45%,#fde7f3_100%)] p-3 pb-24">
      <div className="mx-auto max-w-[640px]">
        <header className="rounded-[26px] bg-[linear-gradient(180deg,#8e5df7,#6c3ce0)] p-4 text-white shadow-[0_5px_0_var(--h-253358)]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="m-0 text-[22px] font-extrabold">👤 {tr('Raportul copilului')}</h1>
              <p className="mt-1 mb-0 text-[12px] font-bold opacity-90">
                {tr('Mod vizualizare — datele nu pot fi modificate de aici.')}
              </p>
            </div>
            <button
              type="button"
              className="toy-icon-btn !bg-white/20 !border-white/40 !text-white"
              aria-label={tr('Înapoi la progres')}
              onClick={() => {
                sfx.tap();
                setView('prog');
              }}
            >
              <Glyph name="backarrow" size={18} />
            </button>
          </div>
        </header>

        <p className="mt-3 mb-0 rounded-2xl border-2 border-[var(--h-9be3b2)] bg-white/80 p-2.5 font-body text-xs text-[var(--h-253358)]">
          <strong className="mr-1.5">{name}</strong>
          {me ? tr('Date din cont și de pe acest dispozitiv.') : tr('Date salvate doar pe acest dispozitiv (fără cont conectat).')}
        </p>

        <Section id="freq-title" title={`📊 ${tr('Frecvența activității')}`} tone="border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
          <div className="flex flex-wrap gap-2">
            <StatChip value={progress.plays} label={tr('runde jucate')} />
            <StatChip value={progress.activeDays.length} label={tr('zile active')} />
            <StatChip value={`${stats.streak.current} 🔥`} label={tr('serie zile la rând')} />
            <StatChip value={progress.recordsBroken} label={tr('recorduri doborâte')} />
            <StatChip value={totalDoneLevels} label={tr('niveluri jucate')} />
          </div>
          <p className="mt-2.5 mb-0 font-body text-xs text-[var(--h-5b6a91)]">
            {progress.activeTimeMs >= 60_000 ? (
              <>
                <span aria-hidden="true">⏱</span> {tr('Timp real de activitate')}: ~
                {Math.round(progress.activeTimeMs / 60_000)} {tr('minute')}{' '}
                <span className="font-bold text-[var(--h-253358)]">{tr('(măsurat)')}</span>.{' '}
                {tr('Timp estimat din runde')}: ~{stats.estMinutes} {tr('minute')} {tr('(estimat)')}.
              </>
            ) : (
              <>
                <span aria-hidden="true">⏱</span> {tr('Timp de lucru')}: ~{stats.estMinutes} {tr('minute')}{' '}
                <span className="font-bold text-[var(--h-253358)]">{tr('(estimat)')}</span>.{' '}
                {tr('Calculat din numărul de runde (aproximativ 2 minute per rundă), nu măsurat exact.')}
              </>
            )}
          </p>
        </Section>

        <Section id="evo-title" title={`📈 ${tr('Evoluție comparativă')}`} tone="border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
          {stats.weekly.comparable ? (
            <>
              <p className="m-0 font-body text-sm text-[var(--h-253358)]">
                {tr('Săptămâna aceasta')}: {stats.weekly.thisWeek} {tr('runde')} · {tr('săptămâna trecută')}: {stats.weekly.lastWeek} {tr('runde')}.
              </p>
              <p className="mt-1.5 mb-0 font-body text-xs text-[var(--h-5b6a91)]">
                {stats.weekly.thisWeek > stats.weekly.lastWeek
                  ? tr('A jucat mai multe runde decât săptămâna trecută.')
                  : stats.weekly.thisWeek < stats.weekly.lastWeek
                    ? tr('A jucat mai puține runde decât săptămâna trecută.')
                    : tr('La fel ca săptămâna trecută.')}
              </p>
            </>
          ) : (
            <p className="m-0 font-body text-sm text-[var(--h-5b6a91)]">
              {tr('Încă nu sunt date suficiente pentru comparație.')}
            </p>
          )}
          {/* P1-2: ultimul scor vs. recordul personal */}
          {lastVsRecord(progress, best).length > 0 && (
            <>
              <h3 className="mt-3 mb-1 text-[13px] font-extrabold text-[var(--h-253358)]">
                {tr('Ultimul scor față de record')}
              </h3>
              <ul className="m-0 list-none p-0">
                {lastVsRecord(progress, best).map((r) => (
                  <li key={r.gameId} className="mb-1 font-body text-sm text-[var(--h-253358)]">
                    <strong>{GAME_MAP[r.gameId]?.n ?? r.gameId}</strong> — {tr('ultimul scor')} {r.lastScore} · {tr('record')} {r.record}
                    {r.record > 0 && (
                      <span className="ml-1.5 text-xs text-[var(--h-5b6a91)]">
                        ({r.lastScore >= r.record ? tr('la nivelul recordului!') : tr('mai sunt') + ' ' + (r.record - r.lastScore) + ' ' + tr('puncte până la record')})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Section>

        {/* P1-1: evoluție în timp — grafice simple per joc (14–60 zile din daily) */}
        {(() => {
          const gameIds = [
            ...new Set(progress.recent.map((r) => r.gameId)),
            ...progress.gamesPlayed,
          ]
            .filter((id) => GAME_MAP[id])
            .slice(0, 3);
          const hasDays = Object.keys(progress.daily).length > 0;
          return (
            <Section id="chart-title" title={`📉 ${tr('Evoluție în timp')}`} tone="border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
              {hasDays && gameIds.length > 0 ? (
                <>
                  <p className="mt-0 mb-2 font-body text-xs text-[var(--h-5b6a91)]">
                    {tr('Recordul zilnic al jocurilor, din ultimele 30 de zile.')}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {gameIds.map((id) => (
                      <Sparkline key={id} series={gameBestSeries(progress.daily, id, 30)} label={GAME_MAP[id]?.n ?? id} />
                    ))}
                  </div>
                </>
              ) : (
                <p className="m-0 font-body text-sm text-[var(--h-5b6a91)]">
                  {tr('Graficele apar după primele zile cu runde jucate.')}
                </p>
              )}
            </Section>
          );
        })()}

        <Section id="hl-title" title={`⭐ ${tr('Puncte tari și de exersat')}`} tone="border-[var(--h-ffe28a)] shadow-[0_5px_0_var(--h-f5c951)]">
          <h3 className="m-0 mb-1 text-[13px] font-extrabold text-[var(--h-253358)]">{tr('Puncte tari observate')}</h3>
          {stats.highlights.strengths.length === 0 ? (
            <p className="m-0 font-body text-xs text-[var(--h-5b6a91)]">{tr('Apar după primele niveluri jucate.')}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {stats.highlights.strengths.map((id) => (
                <li key={id} className="mb-1 font-body text-sm text-[var(--h-253358)]">
                  <strong>{GAME_MAP[id]?.n ?? id}</strong> — {tr('niveluri cu 2 stele sau mai mult')}
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-3 mb-1 text-[13px] font-extrabold text-[var(--h-253358)]">{tr('De exersat')}</h3>
          {stats.highlights.practice.length === 0 ? (
            <p className="m-0 font-body text-xs text-[var(--h-5b6a91)]">{tr('Nimic de semnalat momentan.')}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {stats.highlights.practice.map((id) => (
                <li key={id} className="mb-1 font-body text-sm text-[var(--h-253358)]">
                  <strong>{GAME_MAP[id]?.n ?? id}</strong> — {tr('A fost jucat, dar fără niveluri cu 2 stele sau mai mult până acum.')}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2.5 mb-0 font-body text-[11px] text-[var(--h-5b6a91)]">
            {tr('Se bazează doar pe stelele din jocuri, nu pe o evaluare a copilului.')}
          </p>
        </Section>

        <Section id="rec-title" title={`🏆 ${tr('Recorduri pe jocuri')}`} tone="border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
          {progress.gamesPlayed.length === 0 ? (
            <p className="m-0 font-body text-sm text-[var(--h-5b6a91)]">{tr('Nu există încă activitate înregistrată.')}</p>
          ) : (
            <ul className="m-0 grid list-none gap-1.5 p-0 sm:grid-cols-2">
              {progress.gamesPlayed
                .filter((id) => GAME_MAP[id])
                .map((id) => {
                  const s = gameSummary(best, id);
                  return (
                    <li key={id} className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-white px-2.5 py-1.5">
                      <span className="truncate font-body text-xs font-bold text-[var(--h-253358)]">{GAME_MAP[id]?.n ?? id}</span>
                      <span className="shrink-0 text-xs font-extrabold text-[var(--h-253358)]">
                        {tr('max')} {s.maxRecord} · {'⭐'.repeat(Math.min(s.stars, 12))}
                      </span>
                    </li>
                  );
                })}
            </ul>
          )}
        </Section>

        <Section id="hist-title" title={`🕘 ${tr('Ultimele activități')}`} tone="border-[var(--h-9be3b2)] shadow-[0_5px_0_var(--h-63c991)]">
          {recent === null ? (
            <p className="m-0 font-body text-sm text-[var(--h-5b6a91)]">…</p>
          ) : recent.length === 0 ? (
            <p className="m-0 font-body text-sm text-[var(--h-5b6a91)]">{tr('Nu există încă activitate înregistrată.')}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {recent.map((r, i) => (
                <li key={`${r.gameId}-${r.level}-${r.at}-${i}`} className="flex items-center justify-between gap-2 border-b-2 border-dotted border-[var(--h-bfe2f5)] py-1.5 last:border-b-0">
                  <span className="truncate font-body text-xs text-[var(--h-253358)]">
                    <strong>{GAME_MAP[r.gameId]?.n ?? r.gameId}</strong>
                    {' · '}
                    {LV[r.level]?.n ?? `${r.level + 1}`}
                  </span>
                  <span className="shrink-0 text-xs font-bold text-[var(--h-5b6a91)]">
                    {r.isRecord && <span className="mr-1.5 rounded-full border-2 border-[var(--h-f5c951)] bg-[var(--h-ffe28a)] px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--h-253358)]">{tr('Record')}</span>}
                    {r.score} · {relDay(r.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <p className="mt-4 mb-0 rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-white/80 p-3 font-body text-[11px] text-[var(--h-5b6a91)]">
          {tr('Acest raport descrie activitatea din aplicație. Nu este o evaluare a inteligenței și nici o concluzie educațională.')}
        </p>
      </div>
    </div>
  );
}
