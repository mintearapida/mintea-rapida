const mem: Record<string, unknown> = {};

export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return (mem[key] as T) ?? null;
    }
  },
  set<T>(key: string, value: T): void {
    mem[key] = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore quota/private-mode errors
    }
  },
  getRaw(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setRaw(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore quota/private-mode errors
    }
  },
};

export interface GuestData {
  best: Record<string, number>;
}

export function loadGuest(): GuestData {
  const data = storage.get<GuestData>('mr_guest');
  if (data && typeof data.best === 'object' && data.best) {
    return { best: { ...data.best } };
  }
  return { best: {} };
}

export function saveGuest(best: Record<string, number>): void {
  storage.set<GuestData>('mr_guest', { best });
}
