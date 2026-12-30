import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr } from '../lib/i18n';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { GAMES, GROUPS, LV } from '../lib/constants';
import { net, sb } from '../lib/supabase';
import { sfx } from '../lib/sound';
import { Emoji, Glyph } from "./Glyph";
import { Art } from "./Art";
import { StatusMessage } from "./StatusMessage";

export interface UserProfile {
  id: string;
  name: string;
  e: string;
}

interface LeaderboardRow {
  name: string;
  avatar: string;
  score?: number;
  points?: number;
}

interface LeaderboardViewProps {
  me: UserProfile;
  gameId: string;
  level: number;
  onChangeGame: (id: string) => void;
  onChangeLevel: (lv: number) => void;
  onBack: () => void;
  /** P27 — invitația din starea goală: deschide lista de jocuri. */
  onPlay?: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  me,
  gameId,
  level,
  onChangeGame,
  onChangeLevel,
  onBack,
  onPlay,
}) => {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // P19: loading-ul inițial (automat, la intrarea pe ecran) NU se anunță live;
  // doar reîncercarea cerută explicit de utilizator merită un anunț politos, o singură dată.
  const [retried, setRetried] = useState(false);
  const reqId = useRef(0);

  const load = useCallback(async () => {
    if (!sb) {
      setError(true);
      setLoading(false);
      setRetried(false);
      return;
    }
    const id = ++reqId.current;
    setLoading(true);
    setError(false);
    try {
      const res = await net(
        gameId
          ? sb.rpc('leaderboard', { g: gameId, lv: level })
          : sb.rpc('leaderboard_total')
      );
      if (id !== reqId.current) return;
      if (res.error) {
        setError(true);
        setRows([]);
      } else {
        setRows((res.data as LeaderboardRow[]) || []);
      }
    } catch {
      if (id === reqId.current) {
        setError(true);
        setRows([]);
      }
    } finally {
      if (id === reqId.current) {
        setLoading(false);
        setRetried(false);
      }
    }
  }, [gameId, level]);

  useEffect(() => {
    // Lanț asincron (nu corp de efect): load își setează starea din callback-urile
    // promise proprii — sincronizarea nu mai modifică starea direct.
    queueMicrotask(() => {
      load();
    });
  }, [load]);

  const optGroups = [
    { id: 'free', n: 'Jocuri libere' },
    ...GROUPS.filter((x) => x.id !== 'online').map((x) => ({ id: x.id, n: x.n })),
  ];

  const valOf = (r: LeaderboardRow) => r.score ?? r.points ?? 0;
  // Clasament anonim implicit (protecția minorilor): numele propriu rămâne,
  // ceilalți jucători apar ca pseudonim stabil.
  // P83 — serverul trimite pentru ceilalți jucători „#<rang>” (nu numele real).
  // Forma veche (nume real) rămâne acceptată ca fallback, cu pseudonim derivat din nume.
  const shownName = (r: LeaderboardRow, isMe: boolean): string => {
    if (r.name.startsWith('#')) return `${tr('Jucător')} ${r.name.slice(1)}`;
    if (isMe) return r.name;
    let h = 0;
    for (const c of r.name) h = (h * 31 + c.charCodeAt(0)) % 89;
    return `${tr('Jucător')} ${10 + h}`;
  };

  return (
    <div className="anim-fade-up max-w-[880px] mx-auto">
      <header className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          className="toy-btn toy-icon-btn"
          onClick={() => {
            sfx.tap();
            onBack();
          }}
          aria-label={tr('Înapoi')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('🏆 Clasament săptămânal')}</h1>
        <button
          type="button"
          className="toy-btn toy-icon-btn"
          onClick={() => {
            sfx.tap();
            load();
          }}
          aria-label={tr('Reîmprospătează')}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
        <ThemeToggle />
      </header>

      <div className="bg-card/90 rounded-2xl p-3 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] mb-4">
        <select
          value={gameId}
          onChange={(e) => {
            sfx.tap();
            onChangeGame(e.target.value);
          }}
          className="w-full rounded-xl border-2 border-[var(--input-border)] bg-[var(--h-f6fbff)] px-3.5 py-2.5 text-[var(--h-253358)] font-bold text-base focus:outline-none focus:border-[var(--h-e23b48)]"
        >
          <option value="">{tr('✨ Total – toate jocurile')}</option>
          {optGroups.map((og) => (
            <optgroup key={og.id} label={og.n}>
              {GAMES.filter((g) => g.grp === og.id && g.id !== 'chess').map((g) => (
                <option key={g.id} value={g.id}>
                  <Emoji code={g.e} size={18} /> {tr(g.n)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        {gameId && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2.5">
            {LV.map((lv, i) => (
              <button
                key={tr(lv.n)}
                type="button"
                onClick={() => {
                  sfx.tap();
                  onChangeLevel(i);
                }}
                className={`toy-btn rounded-xl py-2 px-2.5 text-sm font-extrabold border-2 ${
                  i === level
                    ? 'bg-[var(--h-e23b48)] text-white border-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-c9386b)]'
                    : 'bg-card text-[var(--h-253358)] border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)]'
                }`}
              >
                <Emoji code={lv.e} size={18} /> {tr(lv.n)}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <StatusMessage
          tone="info"
          announce={retried}
          icon={<Glyph name="trophy" size={22} />}
          message={tr('Se încarcă clasamentul…')}
        />
      ) : error ? (
        <StatusMessage
          tone="error"
          announce
          message={tr('Clasamentul nu s-a încărcat. Verifică internetul și încearcă din nou.')}
          action={{
            label: tr('Încearcă din nou'),
            onClick: () => {
              setRetried(true);
              load();
            },
          }}
        />
      ) : rows.length === 0 ? (
        <StatusMessage
          tone="empty"
          art={<Art index={13} size={56} />}
          title={tr('Încă nimeni nu a jucat.')}
          message={tr('Fii primul pe locul întâi în această săptămână!')}
          action={onPlay ? { label: tr('Vezi jocurile'), onClick: onPlay } : undefined}
        />
      ) : (
        <>
          {/* Mini Podium for top 3 when at least 3 players */}
          {rows.length >= 3 && (
            <div className="grid grid-cols-3 gap-2 items-end mb-4 pt-2">
              {[1, 0, 2].map((idx) => {
                const r = rows[idx];
                const isFirst = idx === 0;
                const isMe = r.name === me.name;
                return (
                  <div
                    key={`${r.name}-${idx}`}
                    className={`rounded-2xl p-2.5 text-center border-2 flex flex-col items-center ${
                      isFirst
                        ? 'bg-[var(--h-fff4c2)] border-[var(--h-f5c542)] shadow-[0_5px_0_var(--h-d9a51e)] -mt-3 pb-4'
                        : idx === 1
                        ? 'bg-[var(--h-f1f5f9)] border-[var(--h-cbd5e1)] shadow-[0_4px_0_var(--h-94a3b8)]'
                        : 'bg-[var(--h-ffedd5)] border-[var(--h-fdba74)] shadow-[0_4px_0_var(--h-e09142)]'
                    } ${isMe ? 'ring-2 ring-[var(--h-e23b48)] ring-offset-1' : ''}`}
                  >
                    <span className="inline-block leading-none mb-1"><Glyph name="trophy" size={20} /></span>
                    <span className="text-2xl leading-none mb-1"><Emoji code={r.avatar} size={24} /></span>
                    <span className="text-xs font-extrabold text-[var(--h-253358)] truncate w-full">
                      {shownName(r, isMe)}
                    </span>
                    <span className="nums mt-1 inline-block bg-card/80 rounded-full px-2 py-0.5 text-xs font-extrabold text-[var(--h-e23b48)]">
                      {valOf(r)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <ol className="space-y-2 list-none p-0 m-0">
            {rows.map((r, i) => {
              const isMe = r.name === me.name;
              return (
                <li
                  key={`${r.name}-${i}`}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 bg-card border-2 transition-transform ${
                    isMe
                      ? 'border-[var(--h-e23b48)] shadow-[0_4px_0_var(--h-f29ab8)] bg-[var(--h-fff5f9)]'
                      : 'border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)]'
                  }`}
                >
                  <span className="w-8 text-center font-extrabold text-lg">
                    {i < 3 ? <Glyph name="trophy" size={18} /> : <span className="text-sm text-[var(--h-5b6a91)]">{i + 1}</span>}
                  </span>
                  <span className="text-2xl leading-none"><Emoji code={r.avatar} size={22} /></span>
                  <span className="flex-1 font-extrabold text-[var(--h-253358)] truncate">
                    {shownName(r, isMe)}
                    {isMe && (
                      <span className="ml-1.5 text-[11px] bg-[var(--h-e23b48)] text-white px-2 py-0.5 rounded-full font-bold align-middle">
                        {tr('tu')}
                      </span>
                    )}
                  </span>
                  <span className="nums font-extrabold text-lg text-[var(--h-253358)] bg-[var(--h-fff4d6)] px-3 py-0.5 rounded-xl">
                    {valOf(r)}
                  </span>
                </li>
              );
            })}
          </ol>
        </>
      )}

      <p className="font-body text-xs text-[var(--h-5b6a91)] leading-relaxed bg-card/60 rounded-2xl p-3.5 mt-4 border border-[var(--h-cfe8f8)]">
        <b>{tr('Cum se calculează:')}</b> {tr('Totalul adună recordurile tale din săptămâna asta, înmulțite cu 1\n        (Ușor), 1,5 (Mediu), 2 (Greu) sau 3 (Avansat). Pe joc: cel mai bun scor la nivelul ales. Se\n        resetează în fiecare luni.')}
      </p>
      <p className="font-body text-xs text-[var(--h-5b6a91)] leading-relaxed mt-2 px-1">
        {tr('Numele celorlalți jucători sunt ascunse pentru protecția lor. Tu îți vezi propriul nume.')}
      </p>
    </div>
  );
};
