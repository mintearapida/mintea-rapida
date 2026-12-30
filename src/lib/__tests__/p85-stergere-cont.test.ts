// P85 — curățarea locală după ștergere: șterge datele contului, păstrează preferințele neidentificatoare.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ACCOUNT_LOCAL_KEYS, clearAccountLocalData } from '../accountCleanup';

describe('P85 — ștergere cont, date locale', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
      setItem: (k: string, v: string) => void data.set(k, String(v)),
      removeItem: (k: string) => void data.delete(k),
      clear: () => data.clear(),
    });
    localStorage.clear();
  });

  it('șterge datele contului și progresul local', () => {
    for (const k of ACCOUNT_LOCAL_KEYS) localStorage.setItem(k, '{"fals":true}');
    clearAccountLocalData();
    for (const k of ACCOUNT_LOCAL_KEYS) expect(localStorage.getItem(k), k).toBeNull();
  });

  it('păstrează limba, tema și sunetul', () => {
    localStorage.setItem('mr_lang', 'ru');
    localStorage.setItem('mr_theme', 'dark');
    localStorage.setItem('mr_sound', 'off');
    clearAccountLocalData();
    expect(localStorage.getItem('mr_lang')).toBe('ru');
    expect(localStorage.getItem('mr_theme')).toBe('dark');
    expect(localStorage.getItem('mr_sound')).toBe('off');
  });
});
