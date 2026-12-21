/**
 * Zona Părintelui (P0-4) + Raportul copilului (P0-5) + Cod de vizualizare (P1-4).
 *
 * Raport DESCRIVITIV, DOAR-CITIRE (corpul e în ChildReportBody, comun cu
 * accesul cu cod). Accesul trece prin poarta de adult (ParentGate); codul de
 * vizualizare permite părintelui să vadă raportul fără parola copilului.
 */
import React, { useEffect, useMemo, useState } from 'react';
import type { AppApi } from '../useApp';
import { isGateUnlocked, ParentGate } from '../components/ParentGate';
import { ChildReportBody, type RecentRow, type ReportData } from '../components/ChildReportBody';
import { Glyph } from '../components/Glyph';
import { relDay } from '../lib/format';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { sb } from '../lib/supabase';
import {
  generateViewCode,
  loadViewCodeState,
  revokeViewCode,
  saveViewCode,
  VIEW_CODE_TTL_DAYS,
  type ViewCodeState,
} from '../lib/viewCode';

export function ParentReportView({ api }: { api: AppApi }) {
  const { me, best, progress, setView } = api;
  const [unlocked, setUnlocked] = useState(isGateUnlocked);
  // Istoricul ultimelor activități: rândurile locale (mereu disponibile) și, când
  // există cont, cele din user_recent_plays (până la 20). Fără rețea → locale.
  const localRows = useMemo<RecentRow[]>(
    () =>
      progress.recent
        .map((r) => ({ at: r.at, gameId: r.gameId, level: r.level, score: r.score, isRecord: r.isRecord }))
        .slice(0, 20),
    [progress.recent],
  );
  const [serverRows, setServerRows] = useState<RecentRow[] | null>(null);
  // P1-4: codul de vizualizare (doar cu cont)
  const [codeState, setCodeState] = useState<ViewCodeState | null>(me ? null : { active: false, expiresAt: null });
  const [codeShown, setCodeShown] = useState<string | null>(null);
  const [codeBusy, setCodeBusy] = useState(false);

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

  useEffect(() => {
    if (!unlocked || !me) return;
    let alive = true;
    loadViewCodeState()
      .then((s) => {
        if (alive) setCodeState(s);
      })
      .catch(() => {
        if (alive) setCodeState({ active: false, expiresAt: null });
      });
    return () => {
      alive = false;
    };
  }, [unlocked, me]);

  const recent = me && serverRows ? serverRows : localRows;

  const reportData: ReportData = useMemo(
    () => ({
      name: me ? me.name : tr('copilul'),
      sourceLabel: me
        ? tr('Date din cont și de pe acest dispozitiv.')
        : tr('Date salvate doar pe acest dispozitiv (fără cont conectat).'),
      progress,
      best,
      recentRows: recent,
    }),
    [me, progress, best, recent],
  );

  if (!unlocked) {
    return (
      <div className="min-h-dvh bg-[linear-gradient(180deg,#c3e9ff_0%,#f3f1ff_45%,#fde7f3_100%)] p-3 pb-24">
        <ParentGate onUnlock={() => setUnlocked(true)} />
        <div className="mt-24 text-center">
          <button type="button" className="toy-btn toy-sec" onClick={() => setView('prog')}>
            {tr('Înapoi la progres')}
          </button>
          <div className="mt-3">
            <button
              type="button"
              className="w-full cursor-pointer border-0 bg-transparent text-[14px] font-bold text-[var(--h-e23b48)] underline"
              onClick={() => setView('parentcode')}
            >
              {tr('Am un cod de vizualizare')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const generateCode = async () => {
    setCodeBusy(true);
    try {
      const code = generateViewCode();
      await saveViewCode(code);
      setCodeShown(code);
      setCodeState({ active: true, expiresAt: new Date(Date.now() + VIEW_CODE_TTL_DAYS * 86_400_000).toISOString() });
      sfx.ok();
    } catch {
      sfx.bad();
    } finally {
      setCodeBusy(false);
    }
  };

  const revokeCode = async () => {
    setCodeBusy(true);
    try {
      await revokeViewCode();
      setCodeShown(null);
      setCodeState({ active: false, expiresAt: null });
      sfx.ok();
    } catch {
      sfx.bad();
    } finally {
      setCodeBusy(false);
    }
  };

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

        <ChildReportBody data={reportData} />

        {/* P1-4: cod de vizualizare — părintele vede raportul fără parola copilului */}
        <section aria-labelledby="viewcode-title" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
          <h2 id="viewcode-title" className="text-base font-extrabold text-[var(--h-253358)] mb-1.5">
            🔑 {tr('Cod de vizualizare pentru părinte')}
          </h2>
          {!me ? (
            <p className="m-0 font-body text-xs text-[var(--h-5b6a91)]">
              {tr('Codul de vizualizare este disponibil pentru conturi. Conectează-te pentru a genera unul.')}
            </p>
          ) : (
            <>
              <p className="mt-0 mb-2 font-body text-xs text-[var(--h-5b6a91)]">
                {tr('Părintele introduce codul pe pagina „Cod de vizualizare” — fără parola copilului. Codul expiră în 30 de zile și poate fi revocat oricând.')}
              </p>
              {codeShown ? (
                <div className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-white p-3 text-center">
                  <div className="text-xl font-extrabold tracking-[0.2em] text-[var(--h-253358)]">{codeShown}</div>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      className="toy-btn toy-sec !py-1.5 !px-3 !text-sm"
                      onClick={() => {
                        void navigator.clipboard?.writeText(codeShown);
                        sfx.tap();
                      }}
                    >
                      {tr('Copiază codul')}
                    </button>
                    <button type="button" className="toy-btn toy-sec !py-1.5 !px-3 !text-sm" disabled={codeBusy} onClick={revokeCode}>
                      {tr('Revocă codul')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="toy-btn toy-primary !py-1.5 !px-3 !text-sm" disabled={codeBusy} onClick={generateCode}>
                    {codeState?.active ? tr('Generează cod nou') : tr('Generează cod')}
                  </button>
                  {codeState?.active && (
                    <button type="button" className="toy-btn toy-sec !py-1.5 !px-3 !text-sm" disabled={codeBusy} onClick={revokeCode}>
                      {tr('Revocă codul')}
                    </button>
                  )}
                  {codeState?.active && codeState.expiresAt && (
                    <span className="font-body text-[11px] text-[var(--h-5b6a91)]">
                      {tr('activ până la')} {relDay(new Date(codeState.expiresAt).getTime())}
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
