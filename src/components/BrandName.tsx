import { tr, useLang } from '../lib/i18n';

// Numele de brand în două culori (ultimul cuvânt primește accentul), localizat:
// RO „Mintea Rapidă" / RU „Быстрый Ум" — ambele au două cuvinte.
// Folosit în topbar (HomeView), ecranul de boot (LoadingView) și fallbackul
// lazy din Client.tsx — o singură implementare pentru toate.
export function BrandName() {
  useLang(); // re-randare garantată la schimbarea limbii
  const name = tr('Mintea Rapidă');
  const i = name.lastIndexOf(' ');
  return (
    <>
      {i > 0 ? (
        <>
          {name.slice(0, i)} <em>{name.slice(i + 1)}</em>
        </>
      ) : (
        name
      )}
    </>
  );
}
