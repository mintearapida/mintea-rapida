import type { ViewName } from '../appTypes';
import { isFreeGame } from './constants';

// ─────────────────────────────────────────────────────────────────
// Politica de acces la nivel de vedere — o singură sursă de adevăr
// pentru butoane ȘI pentru URL. Regulile comerciale sunt cele din UI
// (openPick/startGame): jocurile din FREE_IDS sunt gratuite, restul
// și clasamentul/testul de citire/șahul/damele/duelul cer cont.
// ─────────────────────────────────────────────────────────────────

/** Vederi accesibile doar cu cont (indiferent de joc). */
export const ACCOUNT_ONLY_VIEWS: ReadonlySet<ViewName> = new Set<ViewName>([
  'lb',
  'readtest',
  'chess',
  'dame',
  'duel',
]);

/**
 * Poarta de acces la o vedere: aceeași regulă pentru click-uri și pentru
 * adresele URL introduse direct (boot, popstate, refresh).
 *
 * - cu sesiune: totul e permis;
 * - fără cont: vederile publice + `pick`/`game` doar pentru jocuri gratuite.
 */
export function isViewAllowed(view: ViewName, hasSession: boolean, gameId?: string): boolean {
  if (hasSession) return true;
  if (ACCOUNT_ONLY_VIEWS.has(view)) return false;
  if ((view === 'pick' || view === 'game') && gameId && !isFreeGame(gameId)) return false;
  return true;
}
