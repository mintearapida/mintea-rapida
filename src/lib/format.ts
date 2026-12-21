import { tr } from './i18n';

/** Data unui rezultat salvat, pe scurt: „Astăzi” / „Ieri” / zz.ll. */
export function relDay(at: number): string {
  const day0 = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((day0(Date.now()) - day0(at)) / 86400000);
  if (days <= 0) return tr('Astăzi');
  if (days === 1) return tr('Ieri');
  const d = new Date(at);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
}
