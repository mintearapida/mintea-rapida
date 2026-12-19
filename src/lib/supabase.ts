import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SB_KEY, SB_URL } from './constants';

let client: SupabaseClient | null = null;
try {
  client = createClient(SB_URL, SB_KEY);
} catch {
  client = null;
}

export const sb = client;

type WakeListener = (waking: boolean) => void;
const listeners = new Set<WakeListener>();
let activeSlowCount = 0;

function emitWake() {
  const waking = activeSlowCount > 0;
  listeners.forEach((fn) => fn(waking));
}

export function subscribeWake(fn: WakeListener): () => void {
  listeners.add(fn);
  fn(activeSlowCount > 0);
  return () => listeners.delete(fn);
}

export async function net<T>(promise: PromiseLike<T>): Promise<T> {
  let triggered = false;
  const timer = setTimeout(() => {
    triggered = true;
    activeSlowCount++;
    emitWake();
  }, 4000);
  try {
    return await promise;
  } finally {
    clearTimeout(timer);
    if (triggered) {
      activeSlowCount = Math.max(0, activeSlowCount - 1);
      emitWake();
    }
  }
}
