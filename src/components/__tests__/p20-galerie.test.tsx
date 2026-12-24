// @vitest-environment jsdom
// P20 — Biblioteca vizuală /sistem-vizual.
// Verifică: componentele REALE din galerie, limbile (RO/RU), temele (light/dark),
// izolarea comutatoarelor (fără scriere în mr_theme / mr_lang), restaurarea stării
// la părăsirea rutei, izolarea rutei (robots noindex, zero linkuri în navigare).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import fs from 'node:fs';
import path from 'node:path';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

import SistemVizualPage from '../../app/sistem-vizual/page';
import { Toast } from '../Toast';
import { ModalDialog } from '../ModalDialog';
import { metadata as galleryMeta } from '../../app/sistem-vizual/layout';
import { GalleryControls } from '../design-gallery/GalleryControls';
import { setLang, tr, getLang } from '../../lib/i18n';

const SRC = path.resolve(__dirname, '../..');
const REPO = path.resolve(SRC, '..');

let root: Root | null = null;
let container: HTMLElement | null = null;

function mount(node: React.ReactElement): HTMLElement {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
  return container;
}

function unmount() {
  act(() => {
    root?.unmount();
  });
  root = null;
  container?.remove();
  container = null;
}

function buttonByText(text: string): HTMLButtonElement {
  const btn = Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.trim() === text);
  if (!btn) throw new Error(`Buton lipsă: ${text}`);
  return btn as HTMLButtonElement;
}

function click(el: HTMLElement) {
  act(() => {
    el.click();
  });
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  setLang('ro', false);
});

afterEach(() => {
  unmount();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  setLang('ro', false);
});

describe('galerie: componente reale', () => {
  it('montează secțiunile și componentele reale (ToyButton, StatusMessage, ActivityCard, GameCard)', () => {
    const el = mount(<SistemVizualPage />);
    // ToyButton real: familia toy-btn cu variantele aprobate
    expect(el.querySelectorAll('button.toy-btn').length).toBeGreaterThan(5);
    expect(el.querySelector('button.toy-pri')).not.toBeNull();
    expect(el.querySelector('button.toy-start')).not.toBeNull();
    expect(el.querySelector('button.toy-sec')).not.toBeNull();
    // StatusMessage real: cele 5 tonuri
    const tones = Array.from(el.querySelectorAll('[data-tone]')).map((n) => n.getAttribute('data-tone'));
    for (const t of ['success', 'warning', 'error', 'info', 'empty']) expect(tones).toContain(t);
    // ActivityCard + GameCard reale (clasa game-card vine din GameCard)
    expect(el.querySelector('.game-card')).not.toBeNull();
    expect(el.querySelector('.activity-card-art')).not.toBeNull();
    // Toate secțiunile prezente
    for (const id of ['principii', 'tokeni', 'tipografie', 'spatiere', 'butoane', 'carduri', 'mesaje', 'toast', 'dialoguri', 'formulare', 'ilustratii', 'limbi', 'greseli', 'ecran-nou', 'decizii']) {
      expect(el.querySelector(`#${id}`), `secțiunea #${id}`).not.toBeNull();
    }
  });

  it('exemplele greșite sunt izolate în galerie și nu au efect în afara ei', () => {
    mount(<SistemVizualPage />);
    expect(document.querySelectorAll('.gal-goodbad').length).toBeGreaterThanOrEqual(5);
    // Clasa defectă există doar în cadrul „Greșit” al galeriei
    const bad = Array.from(document.querySelectorAll('.toy-primary'));
    expect(bad.length).toBeGreaterThan(0);
    for (const n of bad) expect(n.closest('.gal-goodbad')).not.toBeNull();
  });

  it('secțiunea de decizii documentează hex-ul din focus ca nerezolvat', () => {
    const el = mount(<SistemVizualPage />);
    const decisions = el.querySelector('#decizii');
    expect(decisions?.textContent).toContain('ParentGate');
    expect(decisions?.textContent).toContain(tr('Culoarea scrisă direct în focus-ul câmpurilor de răspuns (ParentGate, ParentCodeView, ParentReportView) a fost înlocuită cu tokenul --ok-bd (P20.1).'));
  });

  it('Toast și ModalDialog sunt randate în body, chiar și sub un strămoș cu transform (P20.1)', () => {
    const wrap = document.createElement('div');
    wrap.style.transform = 'translateY(0)';
    document.body.appendChild(wrap);
    const r = createRoot(wrap);
    act(() => {
      r.render(
        <div>
          <Toast msg="x" onClose={() => undefined} />
          <ModalDialog label="d" onEscape={null}>
            <p>y</p>
          </ModalDialog>
        </div>,
      );
    });
    const status = document.querySelector('[role="status"]');
    const dialog = document.querySelector('[role="dialog"]');
    expect(status && wrap.contains(status)).toBe(false);
    expect(dialog && wrap.contains(dialog)).toBe(false);
    expect(status?.closest('body')).toBe(document.body);
    act(() => r.unmount());
    wrap.remove();
  });

  it('dialogul ModalDialog real se deschide și se închide cu Escape', () => {
    const el = mount(<SistemVizualPage />);
    click(buttonByText(tr('Deschide dialogul demonstrativ')));
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(el).toBeTruthy();
  });

  it('Toast-ul real apare la cerere', () => {
    mount(<SistemVizualPage />);
    click(buttonByText(tr('Arată un toast')));
    expect(document.body.textContent).toContain(tr('Aceasta este o confirmare temporară.'));
  });
});

describe('galerie: limbi RO/RU', () => {
  it('textele se schimbă la RU prin comutatorul galeriei, fără să atingă preferința salvată', () => {
    mount(<SistemVizualPage />);
    expect(document.body.textContent).toContain('Biblioteca vizuală');
    click(buttonByText('Русский'));
    expect(getLang()).toBe('ru');
    expect(document.body.textContent).toContain('Визуальная библиотека');
    expect(document.body.textContent).toContain(tr('Cum adaugi un ecran nou'));
    expect(localStorage.getItem('mr_lang')).toBeNull();
  });
});

describe('galerie: teme light/dark', () => {
  it('comutatorul de temă aplică doar clasa html.dark, fără scriere în mr_theme', () => {
    mount(<SistemVizualPage />);
    click(buttonByText(tr('Întunecată')));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    click(buttonByText(tr('Luminoasă')));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('mr_theme')).toBeNull();
  });
});

describe('izolare: restaurare la părăsirea rutei', () => {
  it('restaurează tema și limba inițiale la demontare, iar preferințele salvate rămân neatinse', () => {
    localStorage.setItem('mr_theme', 'light');
    localStorage.setItem('mr_lang', 'ro');
    mount(<GalleryControls />);
    click(buttonByText(tr('Întunecată')));
    click(buttonByText('Русский'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(getLang()).toBe('ru');
    unmount();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(getLang()).toBe('ro');
    expect(localStorage.getItem('mr_theme')).toBe('light');
    expect(localStorage.getItem('mr_lang')).toBe('ro');
  });

  it('restaurează tema întunecată dacă utilizatorul o avea deja activă', () => {
    document.documentElement.classList.add('dark');
    mount(<GalleryControls />);
    click(buttonByText(tr('Luminoasă')));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    unmount();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});

describe('izolare: ruta', () => {
  it('layout-ul rutei are robots noindex, nofollow', () => {
    expect(galleryMeta.robots).toEqual({ index: false, follow: false });
  });

  it('nicio sursă de navigare nu leagă galeria (fără /sistem-vizual în afara rutei și a testelor)', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir)) {
        const p = path.join(dir, entry);
        if (entry === 'node_modules' || entry === '__tests__') continue;
        if (fs.statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx|js|mjs|json)$/.test(entry)) {
          if (p.includes(path.join('app', 'sistem-vizual')) || p.includes(path.join('design-gallery'))) continue;
          // Se ignoră doar comentariile; orice referință în cod (href, Link, meniu, copii) e interzisă.
          const codeLines = fs
            .readFileSync(p, 'utf8')
            .split('\n')
            .filter((l) => {
              const t = l.trim();
              return !(t.startsWith('//') || t.startsWith('*') || t.startsWith('/*'));
            });
          if (codeLines.some((l) => l.includes('sistem-vizual'))) offenders.push(path.relative(REPO, p));
        }
      }
    };
    walk(SRC);
    expect(offenders).toEqual([]);
  });

  it('ruta nu apare în sitemap sau robots.txt, dacă există', () => {
    for (const f of ['public/sitemap.xml', 'public/robots.txt', 'src/app/sitemap.ts', 'src/app/robots.ts']) {
      const p = path.join(REPO, f);
      if (fs.existsSync(p)) expect(fs.readFileSync(p, 'utf8')).not.toContain('sistem-vizual');
    }
  });
});
