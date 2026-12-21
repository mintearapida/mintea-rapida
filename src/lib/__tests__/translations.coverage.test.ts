import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { RU } from '../translations';

/**
 * Test de acoperire a traducerilor:
 * 1) orice apel static tr('…') din sursă trebuie să aibă cheie în dicționarul RU
 *    (altfel textul cade silențios pe varianta RO — bug-ul „cheie uitată”);
 * 2) valorile RU nu conțin cuvinte latine (nume proprii/termeni tehnici exceptați).
 */

const SRC_ROOT = path.resolve(__dirname, '../..');

// Nume proprii și termeni tehnici care rămân în latină și în textul RU.
const LATIN_ALLOWED = new Set([
  'ABCD', 'CNPDCP', 'Chrome', 'EFGH', 'Email', 'Esc', 'GDPR', 'HTTPS', 'IDNO', 'IP',
  'JKMN', 'MDL', 'Meta', 'PDF', 'Safari', 'Supabase', 'WhatsApp', 'andrei', 'cookie', 'email', 'hash',
]);

function collectTsFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir)) {
    const p = path.join(dir, entry);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (entry === '__tests__' || entry === 'node_modules') continue;
      collectTsFiles(p, out);
    } else if (/\.(ts|tsx)$/.test(entry) && entry !== 'translations.ts') {
      out.push(p);
    }
  }
  return out;
}

describe('acoperirea traducerilor (dict RU)', () => {
  it("fiecare tr('…') static are cheie în dicționar", () => {
    const missing: string[] = [];
    for (const file of collectTsFiles(SRC_ROOT)) {
      const src = fs.readFileSync(file, 'utf8');
      // Potrivește întregul literal '…' (cu escape-uri) ca argument complet al lui tr().
      for (const m of src.matchAll(/tr\(\s*('(?:[^'\\]|\\.)*')\s*[,)]/g)) {
        // Sari peste apelurile din comentarii (documentare).
        const lineStart = src.lastIndexOf('\n', m.index) + 1;
        const linePrefix = src.slice(lineStart, m.index).trim();
        if (linePrefix.startsWith('//') || linePrefix.startsWith('*') || linePrefix.startsWith('/*')) continue;
        // Evaluează literalul la fel ca motorul JS (tratează \n, \\, \', …).
        let key: string;
        try {
          key = new Function(`return ${m[1]}`)() as string;
        } catch {
          continue;
        }
        if (!(key in RU)) {
          missing.push(`${path.relative(SRC_ROOT, file)}: ${key.slice(0, 70)}`);
        }
      }
    }
    expect(missing, `Chei lipsă din dict RU (${missing.length}):\n${missing.join('\n')}`).toEqual([]);
  });

  it('dicționarul RU nu conține cuvinte latine în afara numelor proprii/termenilor tehnici', () => {
    const bad: string[] = [];
    for (const [key, value] of Object.entries(RU)) {
      const latinWords = value.match(/[A-Za-z]{2,}/g) || [];
      const offending = latinWords.filter((w) => !LATIN_ALLOWED.has(w));
      if (offending.length > 0) bad.push(`${key.slice(0, 50)} → [${offending.join(', ')}]`);
    }
    expect(bad, `Valori RU cu cuvinte latine nepermise (${bad.length}):\n${bad.join('\n')}`).toEqual([]);
  });
});
