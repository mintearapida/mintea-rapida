/**
 * P1-4: accesul părintelui cu cod de vizualizare — fără cont și fără parola
 * copilului. Codul (generat din Zona Părintelui) se introduce aici; validarea
 * se face pe server (hash), iar răspunsul e raportul DOAR-CITIRE al copilului.
 */
import React, { useState } from 'react';
import { StatusMessage } from '../components/StatusMessage';
import type { AppApi } from '../useApp';
import { ChildReportBody, reportDataFromServer, type ReportData } from '../components/ChildReportBody';
import { ScreenHeader } from '../components/ScreenHeader';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { normalizeCode, resolveViewCode } from '../lib/viewCode';

/** P39: remediul e spus explicit — codul nu se poate deosebi pe server între „greșit”, „expirat” și „revocat”. */
const INVALID_MSG =
  'Cod invalid, expirat sau revocat. Verifică literele și cifrele. Dacă a expirat, cere copilului un cod nou (Generează cod nou în Cod de vizualizare) și introdu-l din nou.';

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
        setReport(reportDataFromServer(j, tr('Raport deschis cu cod de vizualizare.')));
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
    <div className="min-h-dvh bg-[image:var(--page-gradient)] p-3 pb-24">
      <div className="mx-auto max-w-[640px]">
        <ScreenHeader onBack={() => setView('home')} title={tr('Cod de vizualizare')} />
        {report ? (
          <>
            <p className="mt-2 mb-0 rounded-2xl border-2 border-[var(--h-9be3b2)] bg-[var(--strip-80)] p-2.5 text-center font-body text-xs font-bold text-[var(--h-253358)]">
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
              className="w-full rounded-2xl border-2 border-[var(--control-border)] bg-[var(--control-bg)] px-3 py-2.5 text-center text-xl font-extrabold tracking-[0.15em] text-[var(--h-253358)] outline-none focus:border-[var(--ok-bd)]"
            />
            {error && (
              <StatusMessage tone="error" compact announce className="mt-2" message={error} />
            )}
            <button type="submit" className="toy-btn toy-pri mt-3 w-full" disabled={busy || normalizeCode(code).length < 12}>
              {tr('Deschide raportul')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
