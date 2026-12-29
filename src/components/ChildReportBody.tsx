/**
 * Corpul raportului copilului (P0-5/P1-1/P1-2) — folosit atât în Zona
 * Părintelui (din cont), cât și la accesul cu cod de vizualizare (P1-4).
 * DOAR-CITIRE, descriptiv: frecvență, timp (măsurat/estimat), evoluție,
 * puncte tari și „de exersat”, recorduri, istoric. Fără cadru de inteligență.
 */
import React, { useMemo } from 'react';
import { StatusMessage } from './StatusMessage';
import { GAME_MAP, LV } from '../lib/constants';
import { relDay } from '../lib/format';
import { printReportArea } from '../lib/print';
import { gameBestSeries, lastVsRecord, sparkPoints, type DayPoint } from '../lib/charts';
import { deriveHighlights, emptyProgress, gameSummary, getStreakInfo, mergeProgress, serverProgressToData, type ProgressData } from '../lib/progress';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { Glyph } from './Glyph';

/** Minute per rundă pentru estimarea timpului — aproximare descriptivă. */
export const ESTIMATED_MIN_PER_ROUND = 2;

export interface RecentRow {
  at: number;
  gameId: string;
  level: number;
  score: number;
  isRecord: boolean;
}

export interface ReportData {
  name: string;
  /** Nota despre sursa datelor, deja tradusă. */
  sourceLabel: string;
  progress: ProgressData;
  best: Record<string, number>;
  recentRows: RecentRow[];
}

/**
 * Construiește ReportData din răspunsul server al lui mr_report_for /
 * mr_resolve_view_code / mr_child_report (aceeași formă jsonb).
 */
export function reportDataFromServer(
  j: {
    name?: unknown;
    best?: unknown;
    recent20?: unknown;
    [key: string]: unknown;
  },
  sourceLabel: string,
): ReportData {
  const progress = mergeProgress(emptyProgress(), serverProgressToData(j));
  progress.badgeDates = (j.badgeDates as Record<string, string>) ?? {};
  const best: Record<string, number> = {};
  for (const [k, v] of Object.entries((j.best ?? {}) as Record<string, unknown>)) {
    const n = Number(v);
    if (Number.isFinite(n)) best[k] = n;
  }
  const recentRows: RecentRow[] = (
    Array.isArray(j.recent20) && j.recent20.length > 0
      ? (j.recent20 as Array<Record<string, unknown>>)
      : progress.recent
  )
    .map((r) => ({
      at: Number(r.at),
      gameId: String(r.gameId),
      level: Number(r.level),
      score: Number(r.score),
      isRecord: Boolean(r.isRecord),
    }))
    .slice(0, 20);
  return {
    name: typeof j.name === 'string' && j.name ? j.name : tr('copilul'),
    sourceLabel,
    progress,
    best,
    recentRows,
  };
}

export const Section: React.FC<{ id: string; title: React.ReactNode; tone: string; children: React.ReactNode }> = ({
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

const StatChip: React.FC<{ value: React.ReactNode; label: string }> = ({ value, label }) => (
  <div className="flex-1 min-w-[104px] rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] px-2.5 py-2 text-center">
    <div className="text-xl font-extrabold text-[var(--h-253358)]">{value}</div>
    <div className="text-[10.5px] font-bold text-[var(--h-5b6a91)]">{label}</div>
  </div>
);

/** P1-1: sparkline SVG pentru evoluția unui joc (fără dependențe). */
const Sparkline: React.FC<{ series: DayPoint[]; label: string }> = ({ series, label }) => (
  <div className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] px-2.5 py-2">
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

export const ChildReportBody: React.FC<{ data: ReportData }> = ({ data }) => {
  const { progress, best, recentRows } = data;
  // Momentul referință: inițializator pur din perspectiva React (fără apeluri impure la randare).
  const [now] = React.useState(() => Date.now());
  const rootRef = React.useRef<HTMLDivElement>(null);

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

  const totalDoneLevels = progress.gamesPlayed
    .filter((id) => GAME_MAP[id])
    .reduce((acc, id) => acc + gameSummary(best, id).doneLevels.length, 0);

  return (
    <div ref={rootRef} className="mx-auto max-w-[640px]">
      {/* Titlu doar la tipărire (P2-3). */}
      <h1 className="mr-print-only mt-2 text-xl font-extrabold text-[var(--h-253358)]">
        {tr('Raportul copilului')} — {data.name}
      </h1>
      <div className="mt-3 mb-0 flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--h-9be3b2)] bg-[var(--strip-80)] p-2.5 font-body text-xs text-[var(--h-253358)]">
        <span>
          <strong className="mr-1.5">{data.name}</strong>
          {data.sourceLabel}
        </span>
        {/* P2-3: export PDF — dialogul de tipărire al browserului */}
        <button
          type="button"
          className="toy-btn toy-sec shrink-0 !py-1 !px-2.5 !text-xs"
          onClick={() => {
            sfx.tap();
            printReportArea(rootRef.current);
          }}
        >
          <Glyph name="printer" size={15} /> {tr('Tipărește / Salvează PDF')}
        </button>
      </div>

      <Section id="freq-title" title={<><Glyph name="calendar" size={15} /> {tr('Frecvența activității')}</>} tone="border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
        <div className="flex flex-wrap gap-2">
          <StatChip value={progress.plays} label={tr('runde jucate')} />
          <StatChip value={progress.activeDays.length} label={tr('zile active')} />
          <StatChip value={<><Glyph name="bolt" size={13} /> {stats.streak.current}</>} label={tr('serie zile la rând')} />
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

      <Section id="evo-title" title={<><Glyph name="scale" size={15} /> {tr('Evoluție comparativă')}</>} tone="border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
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
          <StatusMessage
            tone="empty"
            compact
            message={tr('Încă nu sunt date suficiente pentru comparație.')}
          />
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
                  <strong>{tr(GAME_MAP[r.gameId]?.n ?? r.gameId)}</strong> — {tr('ultimul scor')} {r.lastScore} · {tr('record')} {r.record}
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
        const gameIds = [...new Set(progress.recent.map((r) => r.gameId)), ...progress.gamesPlayed]
          .filter((id) => GAME_MAP[id])
          .slice(0, 3);
        const hasDays = Object.keys(progress.daily).length > 0;
        return (
          <Section id="chart-title" title={<><Glyph name="chart" size={15} /> {tr('Evoluție în timp')}</>} tone="border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
            {hasDays && gameIds.length > 0 ? (
              <>
                <p className="mt-0 mb-2 font-body text-xs text-[var(--h-5b6a91)]">
                  {tr('Recordul zilnic al jocurilor, din ultimele 30 de zile.')}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {gameIds.map((id) => (
                    <Sparkline key={id} series={gameBestSeries(progress.daily, id, 30)} label={tr(GAME_MAP[id]?.n ?? id)} />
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

      <Section id="hl-title" title={<><Glyph name="star" size={15} /> {tr('Puncte tari și de exersat')}</>} tone="border-[var(--h-ffe28a)]">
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

      <Section id="rec-title" title={<><Glyph name="trophy" size={15} /> {tr('Recorduri pe jocuri')}</>} tone="border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
        {progress.gamesPlayed.length === 0 ? (
          <StatusMessage tone="empty" compact message={tr('Nu există încă activitate înregistrată.')} />
        ) : (
          <ul className="m-0 grid list-none gap-1.5 p-0 sm:grid-cols-2">
            {progress.gamesPlayed
              .filter((id) => GAME_MAP[id])
              .map((id) => {
                const s = gameSummary(best, id);
                return (
                  <li key={id} className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] px-2.5 py-1.5">
                    <span className="truncate font-body text-xs font-bold text-[var(--h-253358)]">{tr(GAME_MAP[id]?.n ?? id)}</span>
                    <span className="shrink-0 text-xs font-extrabold text-[var(--h-253358)]">
                      {tr('max')} {s.maxRecord} ·{' '}
                      {Array.from({ length: Math.min(s.stars, 12) }, (_, i) => (
                        <Glyph key={i} name="star" size={11} />
                      ))}
                    </span>
                  </li>
                );
              })}
          </ul>
        )}
      </Section>

      <Section id="hist-title" title={<><Glyph name="clock" size={15} /> {tr('Ultimele activități')}</>} tone="border-[var(--h-9be3b2)] shadow-[0_5px_0_var(--h-63c991)]">
        {recentRows.length === 0 ? (
          <StatusMessage tone="empty" compact message={tr('Nu există încă activitate înregistrată.')} />
        ) : (
          <ul className="m-0 list-none p-0">
            {recentRows.map((r, i) => (
              <li key={`${r.gameId}-${r.level}-${r.at}-${i}`} className="flex items-center justify-between gap-2 border-b-2 border-dotted border-[var(--h-bfe2f5)] py-1.5 last:border-b-0">
                <span className="truncate font-body text-xs text-[var(--h-253358)]">
                  <strong>{tr(GAME_MAP[r.gameId]?.n ?? r.gameId)}</strong>
                  {' · '}
                  {tr(LV[r.level]?.n ?? `${r.level + 1}`)}
                </span>
                <span className="shrink-0 text-xs font-bold text-[var(--h-5b6a91)]">
                  {r.isRecord && <span className="mr-1.5 rounded-full border-2 border-[var(--h-f5c951)] bg-[var(--badge-gold-bg)] px-1.5 py-0.5 text-[9px] font-extrabold text-[var(--h-253358)]">{tr('Record')}</span>}
                  {r.score} · {relDay(r.at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <p className="mt-4 mb-0 rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--strip-80)] p-3 font-body text-[11px] text-[var(--h-5b6a91)]">
        {tr('Acest raport descrie activitatea din aplicație. Nu este o evaluare a inteligenței și nici o concluzie educațională.')}
      </p>
    </div>
  );
};
