/**
 * P1-3: măsurarea reală a timpului de activitate (evenimente sesiune) — LOCAL.
 * Cronometrează timpul în care aplicația e vizibilă (fila activă) și livrează
 * delta prin `onFlush` la fiecare `flushMs`, la ascunderea filei și la
 * închidere. Nu trimite nimic pe rețea: sincronizarea pe cont ar necesita o
 * coloană în baza de date (opțională, cu aprobare explicită).
 */
export type FlushHandler = (deltaMs: number) => void;

export function startSessionClock(onFlush: FlushHandler, flushMs = 60_000): () => void {
  let visibleSince: number | null =
    typeof document !== 'undefined' && document.visibilityState === 'visible' ? Date.now() : null;
  let acc = 0;

  const accumulate = () => {
    if (visibleSince !== null) {
      acc += Math.max(0, Date.now() - visibleSince);
      visibleSince = Date.now();
    }
  };

  const flush = () => {
    if (acc > 0) {
      onFlush(acc);
      acc = 0;
    }
  };

  const onVisibility = () => {
    if (document.visibilityState === 'visible') {
      if (visibleSince === null) visibleSince = Date.now();
    } else {
      accumulate();
      flush();
    }
  };

  const onBeforeUnload = () => {
    accumulate();
    flush();
  };

  const timer = window.setInterval(() => {
    accumulate();
    flush();
  }, flushMs);

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('beforeunload', onBeforeUnload);

  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('beforeunload', onBeforeUnload);
    accumulate();
    flush();
  };
}
