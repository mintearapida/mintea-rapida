/**
 * Zona Părintelui (P0-4) + Raportul copilului (P0-5) + Cod de vizualizare (P1-4).
 *
 * Raport DESCRIVITIV, DOAR-CITIRE (corpul e în ChildReportBody, comun cu
 * accesul cu cod). Accesul trece prin poarta de adult (ParentGate); codul de
 * vizualizare permite părintelui să vadă raportul fără parola copilului.
 */
import { clearAccountLocalData } from '../lib/accountCleanup';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StatusMessage } from '../components/StatusMessage';
import type { AppApi } from '../useApp';
import { isGateUnlocked, ParentGate } from '../components/ParentGate';
import { ChildReportBody, reportDataFromServer, type RecentRow, type ReportData } from '../components/ChildReportBody';
import { Glyph } from '../components/Glyph';
import { relDay } from '../lib/format';
import { childReport, linkChild, listChildren, unlinkChild, type ChildBrief } from '../lib/family';
import { emptyProgress, saveProgress } from '../lib/progress';
import { saveGuest } from '../lib/storage';
import { buildDigest } from '../lib/weeklyDigest';
import { tr } from '../lib/i18n';
import { GAME_MAP } from '../lib/constants';
import { sfx } from '../lib/sound';
import { sb } from '../lib/supabase';
import {
  generateViewCode,
  loadViewCodeState,
  normalizeCode,
  revokeViewCode,
  saveViewCode,
  VIEW_CODE_TTL_DAYS,
  type ViewCodeState,
} from '../lib/viewCode';

export function ParentReportView({ api }: { api: AppApi }) {
  const { me, best, progress, setView, handleSignOut } = api;
  const [unlocked, setUnlocked] = useState(isGateUnlocked);
  // P17: poarta poate fi închisă fără deblocare (butonul „Anulează” / „Escape”);
  // anularea NU acordă acces — zona rămâne încuiată.
  const [gateOpen, setGateOpen] = useState(true);
  const backRef = useRef<HTMLButtonElement>(null);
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
  // P1-8: setări parentale — parolă, GDPR, ștergere cont
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [pwMsg, setPwMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [delText, setDelText] = useState('');
  // P2-2: digest săptămânal + opțiunea de email (dezactivată implicit)
  const [optIn, setOptIn] = useState<boolean | null>(null);
  const [optMsg, setOptMsg] = useState('');
  // P2-1: familia — copiii asociați contului de părinte (1-N)
  const [children, setChildren] = useState<ChildBrief[]>([]);
  const [linkCode, setLinkCode] = useState('');
  const [linkMsg, setLinkMsg] = useState<{ text: string; ok: boolean } | null>(null);
  // P39: eliminarea legăturii cere confirmare (nu se șterge din prima apăsare).
  const [pendingUnlink, setPendingUnlink] = useState<ChildBrief | null>(null);
  const [activeChild, setActiveChild] = useState<{ id: string; name: string; report: ReportData } | null>(null);

  useEffect(() => {
    if (!unlocked) return;
    listChildren()
      .then(setChildren)
      .catch(() => setChildren([]));
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked || !me || !sb) return;
    let alive = true;
    (async () => {
      try {
        const r = (await sb.rpc('mr_parent_settings')) as {
          data?: { weekly_email_opt_in?: boolean } | null;
        };
        if (alive) setOptIn(Boolean(r.data?.weekly_email_opt_in));
      } catch {
        if (alive) setOptIn(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [unlocked, me]);

  const toggleOptIn = async (next: boolean) => {
    if (!sb) return;
    setOptIn(next);
    try {
      const r = await sb.rpc('mr_set_parent_settings', { p_opt_in: next });
      if (r.error) {
        setOptIn(!next);
        setOptMsg(tr('Setarea nu a putut fi salvată.'));
      } else {
        setOptMsg('');
      }
    } catch {
      setOptIn(!next);
      setOptMsg(tr('Setarea nu a putut fi salvată.'));
    }
  };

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

  const openChild = async (child: ChildBrief) => {
    const j = await childReport(child.id).catch(() => null);
    if (!j) {
      setLinkMsg({ text: tr('Raport indisponibil — verifică legătura.'), ok: false });
      sfx.bad();
      return;
    }
    const name = typeof j.name === 'string' && j.name ? j.name : child.name || tr('copilul');
    setActiveChild({
      id: child.id,
      name,
      report: reportDataFromServer(j, tr('Raportul copilului asociat.')),
    });
    sfx.ok();
  };

  const handleLink = async () => {
    const linked = await linkChild(linkCode).catch(() => null);
    if (!linked) {
      setLinkMsg({
        text: tr('Cod invalid sau expirat. Cere copilului un cod nou (Generează cod nou) și încearcă din nou.'),
        ok: false,
      });
      sfx.bad();
      return;
    }
    setChildren((prev) => (prev.some((c) => c.id === linked.id) ? prev : [...prev, linked]));
    setLinkCode('');
    setLinkMsg({ text: tr('Legătura a fost creată.'), ok: true });
    sfx.ok();
  };

  const handleUnlink = async (child: ChildBrief) => {
    await unlinkChild(child.id).catch(() => {});
    setChildren((prev) => prev.filter((c) => c.id !== child.id));
    if (activeChild && activeChild.id === child.id) setActiveChild(null);
    sfx.tap();
  };

  if (!unlocked) {
    return (
      <div className="min-h-dvh bg-[image:var(--page-gradient)] p-3 pb-24">
        {gateOpen && (
          <ParentGate
            onUnlock={() => setUnlocked(true)}
            onCancel={() => setGateOpen(false)}
            fallbackFocus={() => backRef.current}
          />
        )}
        <div className="mt-24 text-center">
          <button ref={backRef} type="button" className="toy-btn toy-sec" onClick={() => setView('prog')}>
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

  // P1-8: schimbarea parolei (contul copilului, cerută de adult din Zona Părintelui).
  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw1.length < 6) {
      setPwMsg({ text: tr('Parola trebuie să aibă minim 6 caractere.'), ok: false });
      return;
    }
    if (pw1 !== pw2) {
      setPwMsg({ text: tr('Parolele nu coincid.'), ok: false });
      return;
    }
    setPwBusy(true);
    setPwMsg(null);
    try {
      if (!sb) throw new Error('offline');
      const { error } = await sb.auth.updateUser({ password: pw1 });
      if (error) throw new Error(error.message);
      setPw1('');
      setPw2('');
      setPwMsg({ text: tr('Parola a fost schimbată.'), ok: true });
      sfx.ok();
    } catch {
      setPwMsg({ text: tr('Nu am putut schimba parola. Încearcă din nou.'), ok: false });
      sfx.bad();
    } finally {
      setPwBusy(false);
    }
  };

  // P1-8: ștergerea contului — dublă confirmare, apoi ștergere definitivă.
  const deleteAccount = async () => {
    const word = delText.trim().toUpperCase();
    if (word !== 'ȘTERGE' && word !== 'STERGE' && word !== 'УДАЛИ') return;
    setPwBusy(true);
    try {
      if (!sb) throw new Error('offline');
      const { error } = await sb.rpc('mr_delete_account');
      if (error) throw new Error(error.message);
      // Ștergerea e cerută explicit de adult: curățăm și datele locale ale dispozitivului.
      saveGuest({});
      saveProgress(null, emptyProgress());
      if (me) saveProgress(me.id, emptyProgress());
      clearAccountLocalData(); // P85: coada offline, cursul, duelul și cache-urile contului
      await handleSignOut();
    } catch {
      sfx.bad();
      setPwBusy(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[image:var(--page-gradient)] p-3 pb-24">
      <div className="mx-auto max-w-[640px]">
        <header className="rounded-[26px] bg-[linear-gradient(180deg,#8e5df7,#6c3ce0)] p-4 text-white shadow-[0_5px_0_var(--header-lip)]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="m-0 text-[22px] font-extrabold"><Glyph name="user" size={20} /> {tr('Raportul copilului')}</h1>
              <p className="mt-1 mb-0 text-[12px] font-bold opacity-90">
                {tr('Mod vizualizare — datele nu pot fi modificate de aici.')}
              </p>
              {/* BL-1: nota cerută de testul de închidere — părintele joacă doar „în numele” copilului. */}
              <p className="mt-1 mb-0 text-[12px] font-bold opacity-90">
                {tr('Rundele jucate de tine apar în istoricul copilului — folosește această zonă doar pentru a privi.')}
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

        {activeChild ? (
          <>
            <div className="mb-2 rounded-[18px] p-3 border-2 border-[var(--h-b9aaf0)] bg-[#EEF2FF]">
              <p className="m-0 mb-2 font-body text-xs text-[var(--h-253358)]">
                {tr('Raportul copilului asociat:')} <strong>{activeChild.name}</strong>
              </p>
              <button className="btn ghost sm" onClick={() => setActiveChild(null)}>
                {tr('Revino la raportul dispozitivului')}
              </button>
            </div>
            <ChildReportBody data={activeChild.report} />
          </>
        ) : (
          <ChildReportBody data={reportData} />
        )}

        {/* P2-2: sumarul săptămânii — declarativ, fără interpretare */}
        <section aria-labelledby="digest-title" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
          <h2 id="digest-title" className="text-base font-extrabold text-[var(--h-253358)] mb-1.5">
            <Glyph name="calendar" size={15} /> {tr('Sumarul săptămânii')}
          </h2>
          {(() => {
            const shown = activeChild ? activeChild.report : reportData;
            const summary = buildDigest({ daily: shown.progress.daily, recent: shown.recentRows }, tr);
            return (
              <>
                <p className="m-0 mb-1 font-body text-xs text-[var(--h-5b6a91)]">{summary.periodLabel}</p>
                {summary.lines.map((line) => (
                  <p key={line} className="m-0 mb-0.5 font-body text-sm text-[var(--h-253358)]">{line}</p>
                ))}
                {summary.topGame && (
                  <p className="m-0 mb-0.5 font-body text-sm text-[var(--h-253358)]">
                    {tr('Cel mai jucat joc:')} {GAME_MAP[summary.topGame]?.n ?? summary.topGame}
                  </p>
                )}
                <p className="m-0 mt-1.5 font-body text-[11px] text-[var(--h-5b6a91)]">
                  {tr('Date, fără interpretare.')}
                </p>
              </>
            );
          })()}
        </section>

        {/* P2-1: familia — copiii asociați (1-N), legătură persistentă pe cod */}
        {me && (
          <section aria-labelledby="family-title" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
            <h2 id="family-title" className="text-base font-extrabold text-[var(--h-253358)] mb-1.5">
              <Glyph name="handshake" size={15} /> {tr('Familie — copiii asociați')}
            </h2>
            <p className="m-0 mb-2 font-body text-xs text-[var(--h-5b6a91)]">
              {tr('Asociază un copil cu codul lui de vizualizare (legătura rămâne până o elimini).')}
            </p>
            <ol className="m-0 mb-2 pl-4 font-body text-xs text-[var(--h-5b6a91)] space-y-0.5">
              <li>{tr('Copilul generează codul în contul lui, la secțiunea „Cod de vizualizare pentru părinte”.')}</li>
              <li>{tr('Îl introduci mai jos și apeși „Asociază”.')}</li>
              <li>{tr('Codul e valabil 30 de zile. Dacă a expirat, cere un cod nou și reia pasul 2.')}</li>
            </ol>
            {children.length === 0 && (
              <StatusMessage
                tone="empty"
                compact
                className="mb-2"
                message={tr('Niciun copil asociat momentan.')}
              />
            )}
            <div className="flex flex-wrap gap-2 mb-2">
              {children.map((c) => (
                <div key={c.id} className="flex items-center gap-2 rounded-[14px] border-2 border-[var(--h-b9aaf0)] px-2.5 py-1.5">
                  <button className="btn ghost sm" onClick={() => void openChild(c)}>
                    {tr('Vezi raportul')}
                    {c.name ? `: ${c.name}` : ''}
                  </button>
                  <button
                    className="btn ghost sm"
                    onClick={() => setPendingUnlink(c)}
                    aria-label={tr('Elimină legătura')}
                    title={tr('Elimină legătura')}
                  >
                    <Glyph name="close" size={14} />
                  </button>
                </div>
              ))}
            </div>
            {pendingUnlink && (
              <StatusMessage
                tone="warning"
                compact
                announce
                className="mb-2"
                title={tr('Elimini legătura?')}
                message={`${tr('Nu mai vezi raportul copilului')}${pendingUnlink.name ? ` ${pendingUnlink.name}` : ''}. ${tr('Poți reface legătura cu codul copilului, oricând.')}`}
              >
                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    type="button"
                    className="btn primary sm"
                    onClick={() => {
                      const target = pendingUnlink;
                      setPendingUnlink(null);
                      void handleUnlink(target);
                    }}
                  >
                    {tr('Da, elimină legătura')}
                  </button>
                  <button type="button" className="btn ghost sm" onClick={() => setPendingUnlink(null)}>
                    {tr('Anulează')}
                  </button>
                </div>
              </StatusMessage>
            )}
            <label className="block font-body text-xs text-[var(--h-5b6a91)] mb-1">
              {tr('Codul copilului')} <span className="font-normal">({tr('12 caractere, de ex. ABCD-EFGH-JKMN')})</span>
              <input
                className="input w-full mt-1"
                value={linkCode}
                onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <button
              className="btn primary sm"
              disabled={normalizeCode(linkCode).length < 12}
              onClick={() => void handleLink()}
            >
              {tr('Asociază')}
            </button>
            {linkMsg && (
              <StatusMessage
                tone={linkMsg.ok ? 'success' : 'error'}
                compact
                announce
                className="mt-1.5"
                message={linkMsg.text}
              />
            )}
          </section>
        )}

        {/* P1-4: cod de vizualizare — părintele vede raportul fără parola copilului */}
        <section aria-labelledby="viewcode-title" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-b9aaf0)] shadow-[0_5px_0_var(--h-9282dc)]">
          <h2 id="viewcode-title" className="text-base font-extrabold text-[var(--h-253358)] mb-1.5">
            <Glyph name="key" size={15} /> {tr('Cod de vizualizare pentru părinte')}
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
                <div className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] p-3 text-center">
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
                  <button type="button" className="toy-btn toy-pri !py-1.5 !px-3 !text-sm" disabled={codeBusy} onClick={generateCode}>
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

        {/* P1-8: setări parentale — parolă, GDPR, ștergere cont (doar cu cont) */}
        {me && (
          <section aria-labelledby="parent-settings" className="mt-4 bg-card/95 rounded-[26px] p-4 border-2 border-[var(--h-9be3b2)] shadow-[0_5px_0_var(--h-63c991)]">
            <h2 id="parent-settings" className="text-base font-extrabold text-[var(--h-253358)] mb-2">
              <Glyph name="gear" size={15} /> {tr('Setări parentale')}
            </h2>

            {/* P2-2: emailul săptămânal — opțional, dezactivat implicit */}
            <div className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] p-3 mb-3">
              <label className="flex items-start gap-2 text-sm text-[var(--h-253358)]">
                <input
                  type="checkbox"
                  className="mt-0.5"
                  checked={optIn === true}
                  onChange={(e) => void toggleOptIn(e.target.checked)}
                />
                <span>
                  {tr('Trimite-mi sumarul săptămânal pe email (opțional, poți opri oricând).')}
                  <span className="block text-[11px] text-[var(--h-5b6a91)]">{tr('Emailul săptămânal este dezactivat implicit.')}</span>
                </span>
              </label>
              {optMsg && (
                <StatusMessage tone="error" compact announce className="mt-1.5" message={optMsg} />
              )}
            </div>

            <form onSubmit={changePassword} className="rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] p-3">
              <h3 className="m-0 mb-2 text-[13px] font-extrabold text-[var(--h-253358)]">{tr('Schimbă parola copilului')}</h3>
              {/* BL-4: recomandarea cerută de testul de închidere. */}
              <p className="m-0 mb-2 font-body text-xs text-[var(--h-5b6a91)]">
                {tr('Parola e pentru copil; tu folosește Zona Părintelui. Dacă ați pierdut parola, recuperarea se face prin WhatsApp, la operator.')}
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="password"
                  autoComplete="new-password"
                  aria-label={tr('Parola nouă')}
                  placeholder={tr('Parola nouă')}
                  value={pw1}
                  onChange={(e) => setPw1(e.target.value)}
                  className="min-w-[150px] flex-1 rounded-xl border-2 border-[var(--control-border)] bg-[var(--control-bg)] px-2.5 py-1.5 text-sm outline-none focus:border-[var(--ok-bd)]"
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  aria-label={tr('Confirmă parola')}
                  placeholder={tr('Confirmă parola')}
                  value={pw2}
                  onChange={(e) => setPw2(e.target.value)}
                  className="min-w-[150px] flex-1 rounded-xl border-2 border-[var(--control-border)] bg-[var(--control-bg)] px-2.5 py-1.5 text-sm outline-none focus:border-[var(--ok-bd)]"
                />
                <button type="submit" className="toy-btn toy-pri !py-1.5 !px-3 !text-sm" disabled={pwBusy}>
                  {tr('Schimbă parola')}
                </button>
              </div>
              {pwMsg && (
                <StatusMessage
                  tone={pwMsg.ok ? 'success' : 'error'}
                  compact
                  announce
                  className="mt-2"
                  message={pwMsg.text}
                />
              )}
            </form>

            <div className="mt-3 rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--surface-tile)] p-3">
              <h3 className="m-0 mb-1 text-[13px] font-extrabold text-[var(--h-253358)]">{tr('Date și confidențialitate (GDPR)')}</h3>
              <p className="m-0 font-body text-xs text-[var(--h-5b6a91)]">
                {tr('Datele copilului sunt stocate în cont. Poți șterge oricând contul împreună cu toate datele — mai jos. Detalii în Politica de confidențialitate.')}
              </p>
              <button
                type="button"
                className="mt-1.5 cursor-pointer border-0 bg-transparent p-0 text-xs font-bold text-[var(--h-e23b48)] underline"
                onClick={() => setView('privacy')}
              >
                {tr('Politica de confidențialitate')}
              </button>
            </div>

            <div className="mt-3 rounded-2xl border-2 border-red-300 bg-red-50 p-3">
              <h3 className="m-0 mb-1 text-[13px] font-extrabold text-red-700">{tr('Șterge contul și toate datele')}</h3>
              <p className="m-0 font-body text-xs text-red-700">
                {tr('Această acțiune este permanentă. Scrie ȘTERGE pentru a confirma.')}
              </p>
              {!delOpen ? (
                <button type="button" className="toy-btn toy-sec mt-2 !py-1.5 !px-3 !text-sm" onClick={() => setDelOpen(true)}>
                  {tr('Șterge contul și toate datele')}
                </button>
              ) : (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    autoComplete="off"
                    aria-label={tr('Scrie ȘTERGE pentru a confirma.')}
                    placeholder="ȘTERGE"
                    value={delText}
                    onChange={(e) => setDelText(e.target.value)}
                    className="w-[130px] rounded-xl border-2 border-red-400 bg-[var(--control-bg)] px-2.5 py-1.5 text-sm outline-none"
                  />
                  <button
                    type="button"
                    className="toy-btn !py-1.5 !px-3 !text-sm !bg-red-600 !border-red-800 !text-white"
                    disabled={pwBusy || (delText.trim().toUpperCase() !== 'ȘTERGE' && delText.trim().toUpperCase() !== 'STERGE' && delText.trim().toUpperCase() !== 'УДАЛИ')}
                    onClick={deleteAccount}
                  >
                    {tr('Șterge definitiv')}
                  </button>
                  <button type="button" className="toy-btn toy-sec !py-1.5 !px-3 !text-sm" onClick={() => { setDelOpen(false); setDelText(''); }}>
                    {tr('Anulează')}
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
