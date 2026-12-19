import React from 'react';
import { tr } from '../lib/i18n';
import { Glyph } from "./Glyph";

interface State {
  hasError: boolean;
}

const isChunkError = (e: Error): boolean =>
  /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Failed to fetch dynamically imported/i.test(
    `${e.name} ${e.message}`,
  );

/** Cheie sessionStorage: o singură reîncărcare automată per sesiune (fără bucle). */
const RELOAD_GUARD = 'mr_auto_reload';

/**
 * Plasa de siguranță pentru erori de randare: fără ea, o eroare React = ecran alb.
 * Arată un mesaj prietenos (în limba curentă) și un buton de reîncercare.
 *
 * Dacă eroarea vine de la un modul care nu s-a încărcat (rețea bruiată, cache
 * vechi după un deploy), reîncarcă automat pagina O DATĂ per sesiune — modulul
 * se recuperează singur, fără ecran blocat.
 */
export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Jurnal pentru depanare; nu expunem detaliile copiilor
    console.error('[ErrorBoundary]', error, info.componentStack);
    if (isChunkError(error)) {
      try {
        if (!sessionStorage.getItem(RELOAD_GUARD)) {
          sessionStorage.setItem(RELOAD_GUARD, '1');
          // Mică pauză: lasă CDN-ul/cache-ul să se așeze, apoi reîncarcă o dată.
          setTimeout(() => window.location.reload(), 300);
          return;
        }
      } catch {
        // sessionStorage indisponibil → cădem pe butonul de reîncercare
      }
    }
  }

  private retry = (): void => {
    // Reload real: o re-randare nu repară un modul neterminat de încărcat.
    window.location.reload();
  };

  render(): React.ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <div className="text-6xl mb-4"><Glyph name="snowflake" size={56} /></div>
        <h1 className="text-2xl font-extrabold text-[var(--h-253358)] mb-2">
          {tr('Ceva n-a mers bine')}
        </h1>
        <p className="font-body text-sm font-bold text-[var(--h-5b6a91)] max-w-[340px] mb-5">
          {tr('Pagina a întâmpinat o problemă. Încearcă din nou — de obicei se rezolvă.')}
        </p>
        <button type="button" className="toy-btn toy-pri px-6 py-3" onClick={this.retry}>
          {tr('Încearcă din nou')}
        </button>
      </div>
    );
  }
}
