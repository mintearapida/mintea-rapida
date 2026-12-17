import { READING_LOCKMSG, TEST_CATEGORIES, WA_ACCESS_URL } from '../lib/constants';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { ArrowLeft, Lock, MessageCircle } from 'lucide-react';
import React from 'react';

import type { AppApi } from '../useApp';

export function TestsHubView({ api }: { api: AppApi }) {
  const {
    me,
    openLogin,
    setView,
  } = api;
  return (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('📝 Teste')}</h1>
              <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                {TEST_CATEGORIES.length}
              </span>
            </header>

            {!me && (
              <div className="bg-card/95 rounded-2xl p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] mb-4 text-center">
                <p className="font-body text-xs sm:text-sm text-[var(--h-3c4c73)] m-0">
                  {tr('👀 Aici poți răsfoi toate testele. Ca să începi un test, ai nevoie de un cont.')}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {TEST_CATEGORIES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    if (!me) return openLogin(tr(READING_LOCKMSG));
                    if (t.id === 'read-speed') setView('readtest');
                  }}
                  className={`toy-btn game-card group min-h-[138px] ${me ? '' : 'game-card-locked'}`}
                  style={{ '--card-bg': t.color, '--card-lip': t.lip } as React.CSSProperties}
                >
                  <span
                    className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <div className="flex items-start justify-between w-full mb-1 relative">
                    <span className="text-[32px] leading-none">{t.e}</span>
                    {!me && (
                      <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <b className="text-[17px] font-extrabold leading-tight text-[var(--h-253358)] relative">
                    {tr(t.n)}
                  </b>
                  <small className="font-body text-[12px] text-[var(--h-253358)]/80 relative mb-2">
                    {tr(t.desc)}
                  </small>
                  <span className="mt-auto inline-block self-start text-[11.5px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full relative">
                    {tr(t.meta)}
                  </span>
                </button>
              ))}
            </div>

            {!me && (
              <a
                href={WA_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="toy-wa flex items-center justify-center gap-2 py-3.5 px-4 mt-4 text-[15px]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{tr('Vrei acces la teste? Scrie-mi pe WhatsApp')}</span>
              </a>
            )}
          </div>
  );
}
