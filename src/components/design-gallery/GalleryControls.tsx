'use client';
// ─────────────────────────────────────────────────────────────────
// P20 — Comutatoarele IZOLATE ale galeriei /sistem-vizual (condiția 3).
//
// ThemeToggle și LangToggle ale aplicației PERSISTĂ preferințele utilizatorului
// (mr_theme / mr_lang în localStorage) — de aceea galeria NU le folosește pentru
// demonstrații. Aceste comutatoare:
//   · tema aplică DOAR clasa html.dark (fără nicio scriere în localStorage);
//   · limba folosește setLang(l, false) — comutare fără persistare (P20);
//   · la părăsirea rutei, starea inițială (clasa temei și limba) este restaurată.
// Preferințele salvate ale utilizatorului rămân neatinse în orice situație.
// ─────────────────────────────────────────────────────────────────
import { useEffect, useSyncExternalStore } from 'react';
import { getLang, setLang, tr, useLang, type Lang } from '../../lib/i18n';

function isHtmlDark(): boolean {
  return document.documentElement.classList.contains('dark');
}

function subscribeHtmlClass(onChange: () => void): () => void {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => mo.disconnect();
}

export function GalleryControls() {
  const lang = useLang();
  // Starea temei citită din clasa reală html.dark (reactivă prin MutationObserver).
  const dark = useSyncExternalStore(subscribeHtmlClass, isHtmlDark, () => false);

  useEffect(() => {
    // Capturăm starea inițială la intrarea pe rută și o restaurăm la plecare.
    const hadDark = isHtmlDark();
    const initialLang = getLang();
    return () => {
      document.documentElement.classList.toggle('dark', hadDark);
      if (getLang() !== initialLang) setLang(initialLang, false);
    };
  }, []);

  const applyTempTheme = (next: boolean) => {
    document.documentElement.classList.toggle('dark', next);
  };
  const applyTempLang = (next: Lang) => {
    setLang(next, false);
  };

  return (
    <div className="gal-controls rounded-2xl border-2 border-[var(--input-border)] bg-[var(--card)] p-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr('Tema galeriei (temporară)')}>
        <span className="text-xs font-extrabold text-[var(--type)]">{tr('Tema galeriei (temporară)')}:</span>
        <button
          type="button"
          aria-pressed={!dark}
          onClick={() => applyTempTheme(false)}
          className={`toy-btn ${dark ? 'toy-sec' : 'toy-pri'} !py-1.5 !px-3.5 !text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}
        >
          {tr('Luminoasă')}
        </button>
        <button
          type="button"
          aria-pressed={dark}
          onClick={() => applyTempTheme(true)}
          className={`toy-btn ${dark ? 'toy-pri' : 'toy-sec'} !py-1.5 !px-3.5 !text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}
        >
          {tr('Întunecată')}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tr('Limba galeriei (temporară)')}>
        <span className="text-xs font-extrabold text-[var(--type)]">{tr('Limba galeriei (temporară)')}:</span>
        <button
          type="button"
          aria-pressed={lang === 'ro'}
          onClick={() => applyTempLang('ro')}
          className={`toy-btn ${lang === 'ro' ? 'toy-pri' : 'toy-sec'} !py-1.5 !px-3.5 !text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}
        >
          Română
        </button>
        <button
          type="button"
          aria-pressed={lang === 'ru'}
          onClick={() => applyTempLang('ru')}
          className={`toy-btn ${lang === 'ru' ? 'toy-pri' : 'toy-sec'} !py-1.5 !px-3.5 !text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}
        >
          Русский
        </button>
      </div>
      <p className="m-0 font-body text-xs text-[var(--rol-text-secundar)]">
        {tr('Comutatoarele galeriei sunt temporare: nu modifică preferințele salvate și se restaurează la părăsirea paginii.')}
      </p>
    </div>
  );
}
