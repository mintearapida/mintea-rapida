/**
 * P2-5: modul offline — coadă de sincronizare pentru rundele jucate fără
 * rețea. Rundele se salvează ORICUM local (progresul nu se pierde niciodată);
 * coada ține operațiile către cont (submit_score / mr_record_round) și le
 * retrimite la reconectare sau la următoarea autentificare. Fiecare operație
 * e legată de utilizatorul sub care s-a jucat — nu se trimit niciodată datele
 * unui alt cont.
 */
import { sb } from './supabase';
import { storage } from './storage';

export interface QueuedOp {
  uid: string;
  kind: 'score' | 'round';
  payload: Record<string, unknown>;
  at: number;
}

const QUEUE_KEY = 'mr_offline_queue';
const MAX_OPS = 200;

function readQueue(): QueuedOp[] {
  const raw = storage.get<QueuedOp[]>(QUEUE_KEY);
  return Array.isArray(raw) ? raw : [];
}

function writeQueue(ops: QueuedOp[]): void {
  storage.set(QUEUE_KEY, ops.slice(-MAX_OPS));
}

export function queueLength(): number {
  return readQueue().length;
}

function sendOp(op: QueuedOp): Promise<void> {
  if (!sb) return Promise.reject(new Error('offline'));
  const call =
    op.kind === 'score'
      ? sb.rpc('submit_score', op.payload as Record<string, never>)
      : sb.rpc('mr_record_round', op.payload as Record<string, never>);
  return Promise.resolve(call).then((r: { error: { message: string } | null }) => {
    if (r.error) throw new Error(r.error.message);
  });
}

/**
 * Trimite operația acum dacă se poate; altfel o pune în coadă (inclusiv când
 * rețeaua există dar cererea eșuează — nimic nu se pierde).
 */
export function sendOrQueue(uid: string | null, kind: QueuedOp['kind'], payload: Record<string, unknown>): void {
  if (!uid) return; // doar rundele de cont se sincronizează
  const op: QueuedOp = { uid, kind, payload, at: Date.now() };
  if (!sb || typeof navigator === 'undefined' || !navigator.onLine) {
    writeQueue([...readQueue(), op]);
    return;
  }
  sendOp(op).catch(() => {
    writeQueue([...readQueue(), op]);
  });
}

/**
 * Retrimite operațiile din coadă care aparțin utilizatorului curent.
 * Returnează numărul de operații trimise; eșecurile rămân în coadă.
 */
export async function flushQueue(uid: string | null): Promise<number> {
  if (!uid || !sb) return 0;
  const queue = readQueue();
  const mine = queue.filter((op) => op.uid === uid);
  const others = queue.filter((op) => op.uid !== uid);
  let sent = 0;
  const failed: QueuedOp[] = [];
  for (const op of mine) {
    try {
      await sendOp(op);
      sent += 1;
    } catch {
      failed.push(op);
    }
  }
  writeQueue([...others, ...failed]);
  return sent;
}

/** Pornește retrimitea automată la revenirea rețelei. Returnează funcția de oprire. */
export function startOfflineSync(getUid: () => string | null): () => void {
  const onOnline = () => {
    void flushQueue(getUid());
  };
  window.addEventListener('online', onOnline);
  return () => window.removeEventListener('online', onOnline);
}
