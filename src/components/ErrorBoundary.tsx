import React from 'react';
import { tr } from '../lib/i18n';

interface State {
  hasError: boolean;
}

/**
 * Plasa de siguranță pentru erori de randare: fără ea, o eroare React = ecran alb.
 * Arată un mesaj prietenos (în limba curentă) și un buton de reîncercare.
 */
export default class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Jurnal pentru depanare; nu expunem detaliile copiilor
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  private retry = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <div className="text-6xl mb-4">❄️</div>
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
