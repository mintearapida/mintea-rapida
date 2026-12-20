import type { AppApi } from '../useApp';
import { BrandName } from '../components/BrandName';

export function LoadingView(_props: { api: AppApi }) {
  // Lockup de brand în două culori, localizat (RO/RU) — vezi components/BrandName.
  return (
    <div role="status" className="loading-brand">
      <BrandName />
    </div>
  );
}
