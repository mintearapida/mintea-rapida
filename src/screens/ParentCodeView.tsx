/**
 * P1-4: accesul părintelui cu cod de vizualizare — fără cont și fără parola
 * copilului. Codul (generat din Zona Părintelui) se introduce aici; validarea
 * se face pe server (hash), iar răspunsul e raportul DOAR-CITIRE al copilului.
 */
import React, { useState } from 'react';
import type { AppApi } from '../useApp';
import { ChildReportBody, type RecentRow, type ReportData } from '../components/ChildReportBody';
import { ScreenHeader } from '../components/ScreenHeader';
import { emptyProgress, mergeProgress, serverProgressToData } from '../lib/progress';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { normalizeCode, resolveViewCode } from '../lib/viewCode';

const INVALID_MSG = 'Cod invalid, expirat sau revocat. Verifică literele și cifrele.';

export function ParentCodeView({ api }: { api: AppApi }) {
  const { setView } = api;
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ReportData | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const j = await resolveViewCode(code);
      if (!j) {
        setError(tr(INVALID_MSG));
        sfx.bad();
      } else {
        const progress = mergeProgress(emptyProgress(), serverProgressToData(j));
        progress.badgeDates = (j.badgeDates as Record<string, string>) ?? {};
        const best: Record<string, number> = {};
        for (const [k, v] of Object.entries((j.best ?? {}) as Record<string, unknown>)) {
          const n = Number(v);
          if (Number.isFinite(n)) best[k] = n;
        }
        const rows: RecentRow[] = (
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
        setReport({
          name: typeof j.name === 'string' && j.name ? j.name : tr('copilul'),
          sourceLabel: tr('Raport deschis cu cod de vizualizare.'),
          progress,
          best,
          recentRows: rows,
        });
        sfx.ok();
      }
    } catch {
      setError(tr(INVALID_MSG));
      sfx.bad();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[linear-gradient(180deg,#c3e9ff_0%,#f3f1ff_45%,#fde7f3_100%)] p-3 pb-24">
      <div className="mx-auto max-w-[640px]">
        <ScreenHeader onBack={() => setView('home')} title={tr('Cod de vizualizare')} />
        {report ? (
          <>
            <p className="mt-2 mb-0 rounded-2xl border-2 border-[var(--h-9be3b2)] bg-white/80 p-2.5 text-center font-body text-xs font-bold text-[var(--h-253358)]">
              {tr('Mod vizualizare — datele nu pot fi modificate de aici.')}
            </p>
            <ChildReportBody data={report} />
          </>
        ) : (
          <form onSubmit={submit} className="mt-4 rounded-[26px] bg-card/95 p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
            <p className="mt-0 mb-3 font-body text-sm text-[var(--h-253358)]">
              {tr('Introdu codul primit de la copil (de exemplu ABCD-EFGH-JKMN).')}
            </p>
            <label htmlFor="viewcode-input" className="sr-only">
              {tr('Cod de vizualizare')}
            </label>
            <input
              id="viewcode-input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError(null);
              }}
              placeholder="XXXX-XXXX-XXXX"
              className="w-full rounded-2xl border-2 border-[var(--h-253358)] bg-white px-3 py-2.5 text-center text-xl font-extrabold tracking-[0.15em] text-[var(--h-253358)] outline-none focus:border-[#9fe49f]"
            />
            {error && (
              <p role="alert" className="mt-2 mb-0 font-body text-sm font-bold text-red-600">
                {error}
              </p>
            )}
            <button type="submit" className="toy-btn toy-primary mt-3 w-full" disabled={busy || normalizeCode(code).length < 12}>
              {tr('Deschide raportul')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
