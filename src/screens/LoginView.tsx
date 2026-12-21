import { useState } from 'react';
import LangToggle from '../components/LangToggle';
import { FooterLinks } from '../components/LegalPages';
import { BrainMascot } from '../components/Mascot';
import ThemeToggle from '../components/ThemeToggle';
import { WA_ACCESS_URL } from '../lib/constants';
import { WaCta } from '../components/WaCta';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { Eye, EyeOff, MessageCircle } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';

import type { AppApi } from '../useApp';

export function LoginView({ api }: { api: AppApi }) {
  const {
    handleLoginSubmit,
    loginBusy,
    loginMsg,
    password,
    setPassword,
    setShowPw,
    setUsername,
    setView,
    showPw,
    username,
  } = api;
  const [parentInfo, setParentInfo] = useState(false);
  return (
          <div className="anim-fade-up max-w-[460px] mx-auto">
            <ScreenHeader
              onBack={() => setView('home')}
              title={tr('Conectare')}
              titleTag="span"
              titleClass="font-extrabold text-[var(--h-253358)]"
              right={
                <>
                  <LangToggle />
                  <ThemeToggle />
                </>
              }
            />

            <div className="bg-card/95 rounded-[28px] p-6 border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)]">
              <div className="flex flex-col items-center text-center mb-4">
                <BrainMascot size={66} className="mb-1" />
                <h1 className="grad-title text-2xl font-extrabold text-[var(--h-e23b48)] m-0">{tr('Mintea Rapidă')}</h1>
                <p className="font-body text-sm text-[var(--h-5b6a91)] mt-1 mb-0">
                  {tr('Conectează-te cu numele și parola primite.')}
                </p>
              </div>

              {loginMsg && (
                <div id="mr-login-err" role="alert" className="bg-[var(--h-ffe4e7)] border-2 border-[var(--h-ff9aa4)] text-[var(--h-a61e2b)] font-bold text-sm rounded-2xl px-3.5 py-2.5 mb-4 text-center">
                  {tr(loginMsg)}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="mr-user"
                    className="block font-body text-xs font-bold text-[var(--h-5b6a91)] mb-1 pl-1"
                  >
                    {tr('Nume utilizator')}
                  </label>
                  <input
                    id="mr-user"
                    type="text"
                    required
                    aria-required="true"
                    aria-describedby={loginMsg ? "mr-login-err" : undefined}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={tr('ex: andrei')}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="w-full rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--h-f6fbff)] px-4 py-3 text-base font-bold text-[var(--h-253358)] focus:outline-none focus:border-[var(--h-e23b48)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mr-pw"
                    className="block font-body text-xs font-bold text-[var(--h-5b6a91)] mb-1 pl-1"
                  >
                    {tr('Parola')}
                  </label>
                  <div className="relative">
                    <input
                      id="mr-pw"
                      type={showPw ? 'text' : 'password'}
                      required
                      aria-required="true"
                      aria-describedby={loginMsg ? "mr-login-err" : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--h-f6fbff)] pl-4 pr-11 py-3 text-base font-bold text-[var(--h-253358)] focus:outline-none focus:border-[var(--h-e23b48)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-8397bb)] hover:text-[var(--h-253358)] cursor-pointer p-1"
                      aria-label={tr(showPw ? 'Ascunde parola' : 'Arată parola')}
                    >
                      {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginBusy || !username.trim() || !password}
                  className={`toy-btn toy-pri w-full mt-2 ${
                    loginBusy || !username.trim() || !password ? 'opacity-50' : ''
                  }`}
                >
                  {loginBusy ? tr('Se conectează…') : tr('Intră 🚀')}
                </button>

                <a
                  href={WA_ACCESS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 font-body text-xs text-[var(--h-71819f)] mt-3 mb-0 hover:text-[var(--h-3b5bdb)]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{tr('Ai uitat parola? Scrie-ne pe WhatsApp.')}</span>
                </a>
              </form>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                className="toy-btn toy-sec w-full mt-2.5"
              >
                {tr('Înapoi')}
              </button>

              <p className="font-body text-xs text-center text-[var(--h-71819f)] mt-4 mb-0">
                {tr('Prin conectare accepți')}{' '}
                <button
                  type="button"
                  onClick={() => setView('terms')}
                  className="text-[var(--h-e23b48)] underline font-bold cursor-pointer"
                >
                  {tr('Termenii și condițiile')}
                </button>{' '}
                {tr('și')}{' '}
                <button
                  type="button"
                  onClick={() => setView('privacy')}
                  className="text-[var(--h-e23b48)] underline font-bold cursor-pointer"
                >
                  {tr('Politica de confidențialitate')}
                </button>
                .
              </p>
            </div>

            <WaCta className="gap-2 text-[15px] mt-4">
              {tr('Nu ai cont? Contactează-mă pe WhatsApp')}
            </WaCta>

            {/* P1-9: „Zona părintelui” din LoginView — pentru părinții noi, fără cont */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setParentInfo((v) => !v)}
                aria-expanded={parentInfo}
                className="w-full cursor-pointer border-0 bg-transparent text-[14px] font-bold text-[var(--h-e23b48)] underline"
              >
                {tr('Sunt părinte — ce oferă platforma?')}
              </button>
              {parentInfo && (
                <div className="mt-2 rounded-[22px] border-2 border-[var(--h-bfe2f5)] bg-white/85 p-3 text-left">
                  <p className="m-0 font-body text-[13px] text-[var(--h-253358)]">
                    {tr('Pentru părinți: contul copilului adună progresul real — runde, recorduri, evoluție.')}
                  </p>
                  <ul className="mt-2 mb-0 list-disc pl-4 font-body text-[12.5px] text-[var(--h-253358)]">
                    <li>{tr('Raport de progres doar-citire (Zona Părintelui).')}</li>
                    <li>{tr('Etichete clare pentru jocurile gratuite și cu cont, fără costuri ascunse.')}</li>
                    <li>{tr('Conturile se creează prin WhatsApp — un adult le administrează.')}</li>
                  </ul>
                  <WaCta className="mt-2 gap-2 text-[13px]">
                    {tr('Scrie-mi pe WhatsApp pentru detalii')}
                  </WaCta>
                </div>
              )}
            </div>

            <FooterLinks
              onTerms={() => setView('terms')}
              onPrivacy={() => setView('privacy')}
              onReport={() => setView('report')}
            />
          </div>
  );
}
