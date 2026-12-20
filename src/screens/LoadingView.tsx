import { tr } from '../lib/i18n';
import type { AppApi } from '../useApp';

export function LoadingView(_props: { api: AppApi }) {
  // Lockup de brand în două culori (ca în header): ultimul cuvânt primește accentul.
  // Numele se localizează (RO „Mintea Rapidă" / RU „Быстрый Ум") — ambele au două cuvinte.
  const name = tr('Mintea Rapidă');
  const i = name.lastIndexOf(' ');
  return (
    <div role="status" className="loading-brand">
      {i > 0 ? (
        <>
          {name.slice(0, i)} <em>{name.slice(i + 1)}</em>
        </>
      ) : (
        name
      )}
    </div>
  );
}
