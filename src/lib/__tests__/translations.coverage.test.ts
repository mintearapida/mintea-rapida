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
  // P41 — cuvinte-conținut ale jocului de citire rapidă (sunt românești și în versiunea RU)
  'MERE', 'MARE', 'MIERE',
]);

// P20 — excepții EXPLICITE pentru textele galeriei /sistem-vizual. Fiecare termen este o
// expresie întreagă (potrivire pe cuvânt întreg, nu pe subșir) și e clasificat:
//  · CODE: trebuie să existe în sursa aplicației (fără galerie/teste) sau să fie numele unui fișier;
//  · DOC: trebuie să apară într-un raport comis în rădăcina repo-ului;
//  · UNIT: notație tehnică fără verificare de existență (unități, nume de standarde, „tr()”).
// Nu există excepții generale (cuvinte scurte, culori, „light/dark”, „test” etc.).
const P20_CODE_TERMS = [
  '--rol-',
  'ActivityCard', 'GameCard', 'ScreenHeader', 'StatusMessage', 'Toast', 'ModalDialog', 'ToyButton',
  'Glyph', 'Art', 'Emoji', 'ParentGate.tsx', 'ParentGate', 'ParentCodeView', 'ParentReportView', 'translations.ts', 'toy-pri', 'toy-start', 'toy-sec',
  'game-card', 'activity-card-art', '--rol-navigare', 'rol-pericol', '--h-',
  'aria-describedby', 'font-family', 'Nunito', 'test-buttons', 'lip', 'anim-fade-up', 'ok-bd',
];
const P20_DOC_TERMS = ['RAPORT-P13-spatii.md', 'RAPORT-P20.md', 'Baloo 2', 'Fredoka', 'stack', 'gutter', 'inset', 'section'];
const P20_UNIT_TERMS = ['toy-primary', 'P20.1', 'P20', 'body', 'px', 'CSS', 'SVG', 'RU', 'RO', 'hex', 'rgb', 'Escape', 'TypeScript', 'ESLint', 'Tactile', 'Toybox', 'tr()'];
const P20_ALL_TERMS = [...P20_CODE_TERMS, ...P20_DOC_TERMS, ...P20_UNIT_TERMS];

function escapeRe(t: string): string {
  return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Elimină din valoare doar termenii P20 întregi (fără litere/cifre/-/_ lipite). */
function stripP20Terms(value: string): string {
  let v = value;
  for (const t of [...P20_ALL_TERMS].sort((a, b) => b.length - a.length)) {
    v = v.replace(new RegExp(`(?<![A-Za-z_])${escapeRe(t)}(?![A-Za-z0-9_]|-[A-Za-z0-9])`, 'g'), ' ');
  }
  return v;
}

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

  it('excepțiile P20 sunt reale: fiecare termen CODE există în sursă, fiecare DOC în rapoarte', () => {
    const corpusFiles: string[] = [];
    const names = new Set<string>();
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir)) {
        const p = path.join(dir, entry);
        if (fs.statSync(p).isDirectory()) {
          names.add(entry);
          if (entry === '__tests__' || entry === 'node_modules' || entry === 'design-gallery' || entry === 'sistem-vizual') continue;
          walk(p);
        } else if (entry !== 'translations.ts' && !entry.endsWith('.test.tsx') && !entry.endsWith('.test.ts')) {
          names.add(entry);
          corpusFiles.push(fs.readFileSync(p, 'utf8'));
        }
      }
    };
    walk(SRC_ROOT);
    const code = corpusFiles.join('\n');
    const repoRoot = path.resolve(SRC_ROOT, '..');
    const doc = ['RAPORT-P13-spatii.md', 'RAPORT-GHID-DESIGN.md', 'RAPORT-P20.md']
      .map((f) => fs.readFileSync(path.join(repoRoot, f), 'utf8'))
      .join('\n');
    const missing: string[] = [];
    for (const t of P20_CODE_TERMS) {
      if (!code.includes(t) && !names.has(t)) missing.push(`CODE ${t}`);
    }
    for (const t of P20_DOC_TERMS) {
      if (!doc.includes(t) && !names.has(t) && !fs.existsSync(path.join(repoRoot, t))) missing.push(`DOC ${t}`);
    }
    expect(missing, `Excepții P20 fără corespondent în cod/documentație:\n${missing.join('\n')}`).toEqual([]);
  });

  it('excepțiile nu ascund texte netraduse (gardă împotriva excepțiilor prea largi)', () => {
    expect(stripP20Terms('Salvat light test dark')).toMatch(/light/);
    expect(stripP20Terms('Salvat light test dark')).toMatch(/test/);
    // toy-primary (termen permis) se elimină întreg; toy-pri NU se potrivește în interiorul lui
    expect(stripP20Terms('Clasa toy-primary')).not.toMatch(/mary/);
    expect(stripP20Terms('Butonul ToyButton și 8px')).not.toMatch(/ToyButton|px/);
  });

  it('dicționarul RU nu conține cuvinte latine în afara numelor proprii/termenilor tehnici', () => {
    const bad: string[] = [];
    for (const [key, value] of Object.entries(RU)) {
      const latinWords = stripP20Terms(value).match(/[A-Za-z]{2,}/g) || [];
      const offending = latinWords.filter((w) => !LATIN_ALLOWED.has(w));
      if (offending.length > 0) bad.push(`${key.slice(0, 50)} → [${offending.join(', ')}]`);
    }
    expect(bad, `Valori RU cu cuvinte latine nepermise (${bad.length}):\n${bad.join('\n')}`).toEqual([]);
  });
});
