// RNG determinist (mulberry32) + context de generare cu semință.
// Folosit de Provocarea zilei și de duelurile cu link: aceeași semință →
// exact aceleași întrebări pe orice dispozitiv (comparabilitate corectă).

/** Hash FNV-1a (32-bit) peste un text — produce semința dintr-o cheie (ex. data). */
export function seedFromKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32 — generator rapid, distribuție bună, deterministic. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Rulează `fn` cu Math.random înlocuit de generatorul semințat.
 * TOATE apelurile rnd()/shuf() din generatoarele de întrebări devin astfel
 * reproductibile. Restaurarea e garantată chiar dacă `fn` aruncă.
 */
export function withSeed<T>(seed: number, fn: () => T): T {
  const rand = mulberry32(seed);
  const original = Math.random;
  Math.random = rand;
  try {
    return fn();
  } finally {
    Math.random = original;
  }
}
