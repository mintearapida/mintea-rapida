import { useRef, useState } from 'react';
import LangToggle from '../components/LangToggle';
import { FooterLinks } from '../components/LegalPages';
import { BrainMascot } from '../components/Mascot';
import ThemeToggle from '../components/ThemeToggle';
import { WA_ACCESS_URL } from '../lib/constants';
import { WaCta } from '../components/WaCta';
import { tr } from '../lib/i18n';
import { sfx } from '../lib/sound';
import { AlertCircle, Eye, EyeOff, Info, MessageCircle } from 'lucide-react';
import { ScreenHeader } from '../components/ScreenHeader';

import type { AppApi } from '../useApp';

export function LoginView({ api }: { api: AppApi }) {
  const {
    handleLoginSubmit,
    loginBusy,
    loginKind,
    loginMsg,
    password,
    setLoginKind,
    setLoginMsg,
    setPassword,
    setShowPw,
    setUsername,
    setView,
    showPw,
    username,
  } = api;
  const [parentInfo, setParentInfo] = useState(false);
  // P16 — erori de validare per câmp (inline, asociate câmpului). Se păstrează
  // literalele RO; tr() le traduce la afișare, deci RO/RU rămân mereu sincronizate.
  const [fieldErrors, setFieldErrors] = useState<{ user?: string; pw?: string }>({});
  const userRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);

  const MSG_USER = 'Scrie numele (ex: andrei) sau e-mailul.';
  const MSG_PW = 'Scrie parola primită de la un adult.';

  const validate = (): { user?: string; pw?: string } => {
    const errors: { user?: string; pw?: string } = {};
    if (!username.trim()) errors.user = MSG_USER;
    if (!password) errors.pw = MSG_PW;
    return errors;
  };

  // Validare la ieșirea din câmp (blur) — niciodată în timpul tastării.
  const onBlurField = (field: 'user' | 'pw') => {
    if (field === 'user') {
      setFieldErrors((s) => ({ ...s, user: username.trim() ? undefined : MSG_USER }));
    } else {
      setFieldErrors((s) => ({ ...s, pw: password ? undefined : MSG_PW }));
    }
  };

  // O nouă încercare de trimitere: șterge mesajul vechi de server și validează
  // TOATE câmpurile deodată; la eroare, focus pe primul câmp greșit și NU se trimite.
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginMsg('');
    setLoginKind('none');
    const errors = validate();
    setFieldErrors(errors);
    if (errors.user || errors.pw) {
      (errors.user ? userRef.current : pwRef.current)?.focus();
      return;
    }
    handleLoginSubmit(e);
  };

  // Eroare de rețea / platformă: reîncercarea e la îndemână (fără să pretindem
  // că parola e greșită) — mesajul general se închide și focusul merge pe parolă,
  // care a fost golită conform regulii de siguranță.
  const retryLogin = () => {
    setLoginMsg('');
    setLoginKind('none');
    pwRef.current?.focus();
  };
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
                <div
                  id="mr-login-err"
                  role={loginKind === 'info' ? 'status' : 'alert'}
                  className={`border-2 font-bold text-sm rounded-2xl px-3.5 py-2.5 mb-4 text-center ${
                    loginKind === 'info'
                      ? 'bg-[var(--h-eaf4ff)] border-[var(--h-bfe2f5)] text-[var(--h-3c4c73)]'
                      : 'bg-[var(--h-ffe4e7)] border-[var(--h-ff9aa4)] text-[var(--h-a61e2b)]'
                  }`}
                >
                  <span className="inline-flex items-start justify-center gap-2 text-left">
                    {loginKind === 'info' ? (
                      <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{tr(loginMsg)}</span>
                  </span>
                  {(loginKind === 'network' || loginKind === 'platform') && (
                    <button
                      type="button"
                      onClick={retryLogin}
                      className="mt-2 cursor-pointer border-0 bg-transparent font-bold text-[var(--h-a61e2b)] underline"
                    >
                      {tr('Reîncearcă')}
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={onSubmit} noValidate className="space-y-3">
                <div>
                  <label
                    htmlFor="mr-user"
                    className="block font-body text-xs font-bold text-[var(--h-5b6a91)] mb-1 pl-1"
                  >
                    {tr('Nume utilizator')}
                  </label>
                  <input
                    id="mr-user"
                    ref={userRef}
                    type="text"
                    required
                    aria-required="true"
                    aria-invalid={fieldErrors.user ? true : undefined}
                    aria-describedby={fieldErrors.user ? 'mr-user-err' : 'mr-user-help'}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (fieldErrors.user && e.target.value.trim()) {
                        setFieldErrors((s) => ({ ...s, user: undefined }));
                      }
                    }}
                    onBlur={() => onBlurField('user')}
                    placeholder={tr('ex: andrei')}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className={`w-full rounded-2xl border-2 px-4 py-3 text-base font-bold text-[var(--h-253358)] focus:outline-none focus:border-[var(--h-e23b48)] focus:shadow-[0_0_0_3px_rgba(226,59,72,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--h-e23b48)] ${
                      fieldErrors.user
                        ? 'border-[var(--h-e23b48)] bg-[var(--h-fff3f4)]'
                        : 'border-[var(--input-border)] bg-[var(--h-f6fbff)]'
                    }`}
                  />
                  {fieldErrors.user ? (
                    <p
                      id="mr-user-err"
                      role="alert"
                      className="flex items-start gap-1.5 mt-1.5 mb-0 pl-1 font-body text-xs font-bold text-[var(--h-a61e2b)]"
                    >
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{tr(fieldErrors.user)}</span>
                    </p>
                  ) : (
                    <p id="mr-user-help" className="mt-1.5 mb-0 pl-1 font-body text-xs text-[var(--h-71819f)]">
                      {tr('Numele primit de la adult sau adresa de e-mail.')}
                    </p>
                  )}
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
                      ref={pwRef}
                      type={showPw ? 'text' : 'password'}
                      required
                      aria-required="true"
                      aria-invalid={fieldErrors.pw ? true : undefined}
                      aria-describedby={fieldErrors.pw ? 'mr-pw-err' : 'mr-pw-help'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.pw && e.target.value) {
                          setFieldErrors((s) => ({ ...s, pw: undefined }));
                        }
                      }}
                      onBlur={() => onBlurField('pw')}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className={`w-full rounded-2xl border-2 pl-4 pr-11 py-3 text-base font-bold text-[var(--h-253358)] focus:outline-none focus:border-[var(--h-e23b48)] focus:shadow-[0_0_0_3px_rgba(226,59,72,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--h-e23b48)] ${
                        fieldErrors.pw
                          ? 'border-[var(--h-e23b48)] bg-[var(--h-fff3f4)]'
                          : 'border-[var(--input-border)] bg-[var(--h-f6fbff)]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-8397bb)] hover:text-[var(--h-253358)] cursor-pointer p-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--h-e23b48)]"
                      aria-label={tr(showPw ? 'Ascunde parola' : 'Arată parola')}
                    >
                      {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {fieldErrors.pw ? (
                    <p
                      id="mr-pw-err"
                      role="alert"
                      className="flex items-start gap-1.5 mt-1.5 mb-0 pl-1 font-body text-xs font-bold text-[var(--h-a61e2b)]"
                    >
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{tr(fieldErrors.pw)}</span>
                    </p>
                  ) : (
                    <p id="mr-pw-help" className="mt-1.5 mb-0 pl-1 font-body text-xs text-[var(--h-71819f)]">
                      {tr('Parola primită de la un adult.')}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loginBusy}
                  aria-busy={loginBusy || undefined}
                  className={`toy-btn toy-pri w-full mt-2 ${loginBusy ? 'opacity-70' : ''}`}
                >
                  {loginBusy && <span className="toy-spinner" aria-hidden="true" />}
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
                <div className="mt-2 rounded-[22px] border-2 border-[var(--h-bfe2f5)] bg-[var(--strip-85)] p-3 text-left">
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
