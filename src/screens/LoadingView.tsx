import { tr } from '../lib/i18n';
import type { AppApi } from '../useApp';
export function LoadingView(_props: { api: AppApi }) {
  return <div role="status" className="loading-brand">{tr('Mintea Rapidă')}</div>;
}
