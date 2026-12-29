import { useEffect, useState } from 'react';
import type { AppApi } from '../useApp';
import { BrandName } from '../components/BrandName';
import { tr } from '../lib/i18n';

// P40 — încărcare și recuperare. Trei situații separate:
//  • inițializare lentă (după SLOW_MS: mesaj calm, fără eroare);
//  • lipsă de internet (navigator.onLine === false): mesaj + reîncercare;
//  • eșec al serviciului: useApp limitează boot-ul (BOOT_TIMEOUT_MS) și
//    continuă ca oaspete, deci ecranul nu rămâne blocat.
// Reîncercarea reîncarcă pagina: progresul local (localStorage) nu se șterge.
const SLOW_MS = 4000;

export function LoadingView({ onRetry }: { api?: AppApi; onRetry?: () => void }) {
  const [slow, setSlow] = useState(false);
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' && navigator.onLine === false,
  );

  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), SLOW_MS);
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const retry = onRetry ?? (() => window.location.reload());
  const showRetry = slow || offline;

  return (
    <div role="status" className="loading-brand">
      <BrandName />
      {offline && (
        <p className="text-sm font-bold mt-3 text-center">
          {tr('Nu există conexiune la internet. Progresul rămâne salvat pe telefon.')}
        </p>
      )}
      {!offline && slow && (
        <p className="text-sm font-bold mt-3 text-center">
          {tr('Încărcarea durează mai mult decât de obicei. Te rugăm să mai aștepți puțin.')}
        </p>
      )}
      {showRetry && (
        <button type="button" className="toy-btn mt-3 px-4 py-2 rounded-xl font-extrabold" onClick={retry}>
          {tr('Încearcă din nou')}
        </button>
      )}
    </div>
  );
}
