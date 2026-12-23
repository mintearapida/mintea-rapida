// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { ParentGate } from '../../components/ParentGate';

// P18 — Tema întunecată (Color Systems): teste de regresie pentru tokenii
// semantici și pentru cele 9 variabile --h-* care anterior erau nedefinite.
// Tema luminoasă trebuie să rămână cu valorile EXACTE de referință.

const globals = readFileSync(resolve(__dirname, '../../app/globals.css'), 'utf8');
const dashboard = readFileSync(resolve(__dirname, '../../app/dashboard.css'), 'utf8');

const H_VARS = [
  '--h-ffe28a',
  '--h-f5c951',
  '--h-9be3b2',
  '--h-63c991',
  '--h-eaf4ff',
  '--h-fff3f4',
  '--h-fff7ed',
  '--h-b45309',
  '--h-3b5bdb',
];

// tokenii P18 din globals.css (blocul „════ P18 — tokeni semantici" + --h-*)
const TOKENI_GLOBALS = [
  '--page-gradient',
  '--header-lip',
  '--strip-70',
  '--strip-80',
  '--strip-85',
  '--surface-tile',
  '--surface-hubart',
  '--surface-art',
  '--control-bg',
  '--control-border',
  '--err-text',
  '--star-bar',
  '--badge-gold-bg',
];

// tokenii P18 din dashboard.css (blocurile html / html.dark proprii)
const TOKENI_DASHBOARD = [
  '--tile-art-mint',
  '--tile-art-2',
  '--tile-art-3',
  '--tile-art-4',
  '--cat-ink',
  '--cat0-paint',
  '--cat1-paint',
  '--cat2-paint',
  '--cat0-wash',
  '--cat1-wash',
  '--cat2-wash',
  '--cat0-line',
  '--cat1-line',
  '--cat2-line',
  '--cat0-arrow',
  '--cat1-arrow',
  '--cat2-arrow',
  '--cat-arrow-bg',
];

function countDefs(css: string, token: string): number {
  return (css.match(new RegExp(`${token}:`, 'g')) ?? []).length;
}

describe('P18 — tokeni semantici definiți în ambele teme', () => {
  it('toți tokenii P18 din globals.css sunt definiți de ≥2 ori (light + dark — fără variabile nedefinite)', () => {
    for (const t of TOKENI_GLOBALS) {
      expect(countDefs(globals, t), `${t} trebuie definit în light și dark`).toBeGreaterThanOrEqual(2);
    }
  });

  it('toți tokenii P18 din dashboard.css sunt definiți de ≥2 ori (blocul html și blocul html.dark)', () => {
    for (const t of TOKENI_DASHBOARD) {
      expect(countDefs(dashboard, t), `${t} trebuie definit în ambele teme`).toBeGreaterThanOrEqual(2);
    }
  });

  it('toate cele 9 variabile --h-* au exact 2 definiții (light + dark), fără inherit/currentColor', () => {
    for (const v of H_VARS) {
      const defs = [...globals.matchAll(new RegExp(`${v}:\\s*([^;]+);`, 'g'))].map((m) => m[1].trim());
      expect(defs.length, `${v} trebuie definit exact în light și dark`).toBe(2);
      for (const d of defs) {
        expect(d).not.toBe('inherit');
        expect(d.includes('currentColor')).toBe(false);
      }
    }
  });

  it('valorile LIGHT de referință sunt neschimbate (regresie „light identic")', () => {
    // aceleași valori pe care aplicația le avea înainte de P18
    expect(globals).toMatch(/--page-gradient:\s*linear-gradient\(180deg, #c3e9ff 0%, #f3f1ff 45%, #fde7f3 100%\)/);
    expect(globals).toMatch(/--header-lip:\s*#253358/);
    expect(globals).toMatch(/--surface-art:\s*#eef4fb/);
    expect(globals).toMatch(/--control-bg:\s*#ffffff/);
    expect(globals).toMatch(/--control-border:\s*#253358/);
    expect(globals).toMatch(/--err-text:\s*#dc2626/);
    expect(globals).toMatch(/--star-bar:\s*transparent/);
    expect(globals).toMatch(/--badge-gold-bg:\s*transparent/);
    expect(globals).toMatch(/--strip-85:\s*rgba\(255, 255, 255, 0\.85\)/);
    // cele 9 --h-* în light = randarea probată anterior (borduri #253358, fundaluri transparent)
    expect(globals).toMatch(/--h-ffe28a:\s*#253358/);
    expect(globals).toMatch(/--h-63c991:\s*transparent/);
    expect(globals).toMatch(/--h-b45309:\s*#4a5a82/);
    expect(globals).toMatch(/--h-3b5bdb:\s*#253358/);
    expect(globals).toMatch(/--h-eaf4ff:\s*transparent/);
  });
});

describe('P18 — dashboard.css: țile ilustrații și carduri Explorează pe tokeni', () => {
  it('.art folosește tokenul --surface-art (light #eef4fb neschimbat)', () => {
    expect(dashboard).toMatch(/\.art\s*\{[^}]*background-color:\s*var\(--surface-art/);
  });
  it('țilele jocurilor gratuite folosesc tokenii --tile-art-*', () => {
    expect(dashboard).toMatch(/var\(--tile-art-mint\)/);
    expect(dashboard).toMatch(/nth-child\(2\)[^}]*var\(--tile-art-2\)/);
    expect(dashboard).toMatch(/nth-child\(3\)[^}]*var\(--tile-art-3\)/);
    expect(dashboard).toMatch(/nth-child\(4\)[^}]*var\(--tile-art-4\)/);
    // light = pastelurile existente dinainte de P18
    expect(dashboard).toMatch(/--tile-art-mint:\s*#e2f7f2/);
  });
  it('.category și .c0/.c1/.c2 folosesc tokenii --cat-* prin --paint/--wash/--line/--arrow (fără culori hardcodate în reguli)', () => {
    expect(dashboard).toMatch(/\.category\s*\{[^}]*color:\s*var\(--cat-ink\)/);
    expect(dashboard).toMatch(/var\(--cat0-paint\)/);
    expect(dashboard).toMatch(/var\(--cat1-paint\)/);
    expect(dashboard).toMatch(/var\(--cat2-paint\)/);
    // în light, tokenii --catN-* reproduc EXACT valorile de dinainte (ground truth probat)
    expect(dashboard).toMatch(/--cat0-paint:\s*#e4daff/);
    expect(dashboard).toMatch(/--cat0-wash:\s*#f1eaff/);
    expect(dashboard).toMatch(/--cat1-paint:\s*#cfebff/);
    expect(dashboard).toMatch(/--cat2-paint:\s*#ffdfb8/);
    expect(dashboard).toMatch(/--cat-ink:\s*#212145/);
  });
});

describe('P18 — ParentGate: input pe tokeni de control, fără alb hardcodat', () => {
  let root: Root | null = null;
  afterEach(() => {
    act(() => root?.unmount());
    root = null;
    document.body.innerHTML = '';
  });

  it('inputul porții folosește --control-bg/--control-border și nu bg-white', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root!.render(<ParentGate onUnlock={() => {}} onCancel={() => {}} />);
    });
    const input = document.getElementById('parent-gate-input') as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.className).toContain('bg-[var(--control-bg)]');
    expect(input.className).toContain('border-[var(--control-border)]');
    expect(input.className).not.toMatch(/bg-white/);
    // fără clase dark: (capcană Tailwind v4 — compilate la prefers-color-scheme)
    expect(input.className).not.toMatch(/dark:/);
  });
});

/* ═══ P18 — corecția finală: contrastul chenarelor inputurilor (WCAG 2.2, 1.4.11) ═══ */

describe('P18-final — chenare inputuri: token dedicat, contrast ≥3:1 în dark, light neatins', () => {
  const lum = (hex: string): number => {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const [r, g, b] = v.map(f);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string): number => {
    const la = lum(a), lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };

  it('--input-border există în ambele teme; light = randarea actuală (var(--h-bfe2f5) / --edge scoped)', () => {
    expect(countDefs(globals, '--input-border')).toBeGreaterThanOrEqual(2);
    expect(globals).toMatch(/--input-border:\s*var\(--h-bfe2f5\)/);
    expect(globals).toMatch(/--input-border-scoped:\s*#e8e9f4/);
  });

  it('valorile dark ale chenarelor de input sunt explicite și NU mai trimit la --bd-lip/--edge', () => {
    const idxDark = globals.indexOf('html.dark {');
    const idxP18 = globals.indexOf('/* ════ P18');
    const blocDark = globals.slice(idxP18);
    expect(blocDark).toMatch(/--control-border:\s*#8a92b4/);
    expect(blocDark).toMatch(/--input-border:\s*#8a92b4/);
    expect(blocDark).toMatch(/--input-border-scoped:\s*#8a92b4/);
    expect(idxDark).toBeGreaterThan(-1);
  });

  it('contrastul chenarului #8a92b4 în dark ≥3:1 față de TOATE suprafețele adiacente', () => {
    const suprafete = ['#242736', '#1e2130', '#2e3247', '#12132a', '#171a28'];
    for (const s of suprafete) {
      expect(contrast('#8a92b4', s), `#8a92b4 vs ${s}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('contextele care suprascriu --h-bfe2f5 cu --edge definesc și --input-border (light identic, dark reparat)', () => {
    expect(dashboard).toMatch(/main:not\(\.landing\):not\(:has\(\.board-sq\)\) > \.anim-fade-up \{[^}]*--input-border:\s*var\(--input-border-scoped\)/);
    expect(dashboard).toMatch(/\.challenge-panel \{[^}]*--input-border:\s*var\(--input-border-scoped\)/);
  });

  it('inputurile din LoginView, căutarea din GamesHub, textarea-ul din Challenge și selectul din Leaderboard folosesc --input-border', () => {
    const login = readFileSync(resolve(__dirname, '../../screens/LoginView.tsx'), 'utf8');
    expect((login.match(/border-\[var\(--input-border\)\] bg-\[var\(--h-f6fbff\)\]/g) ?? []).length).toBe(2);
    expect(login).not.toMatch(/: 'border-\[var\(--h-bfe2f5\)\] bg-\[var\(--h-f6fbff\)\]'/);
    const hub = readFileSync(resolve(__dirname, '../../screens/GamesHubView.tsx'), 'utf8');
    expect(hub).toMatch(/border-\[var\(--input-border\)\] bg-card\/95/);
    const challenge = readFileSync(resolve(__dirname, '../../components/ChallengeView.tsx'), 'utf8');
    expect(challenge).toMatch(/border-\[var\(--input-border\)\] bg-\[var\(--h-eaf5ff\)\]/);
    const leader = readFileSync(resolve(__dirname, '../../components/LeaderboardView.tsx'), 'utf8');
    expect(leader).toMatch(/border-\[var\(--input-border\)\] bg-\[var\(--h-f6fbff\)\]/);
  });

  it('GĂRZI anti-regresie: --h-bfe2f5 și --bd-lip rămân NEATINSE (stimuli de joc, carduri, benzi)', () => {
    // valorile globale ale tokenilor partajați, neschimbate
    expect(globals).toMatch(/--h-bfe2f5:\s*#bfe2f5/);
    expect(globals).toMatch(/--h-bfe2f5:\s*#2e3247/);
    expect(globals).toMatch(/--bd-lip:\s*#8ec5e8/);
    expect(globals).toMatch(/--bd-lip:\s*#3b4058/);
    // .timebar-track (stimul de joc) folosește în continuare --h-bfe2f5
    expect(globals).toMatch(/\.timebar-track \{[^}]*border:\s*2px solid var\(--h-bfe2f5\)/);
    // regulile scope păstrează suprascrierile originare
    expect(dashboard).toMatch(/--h-bfe2f5:\s*var\(--edge\)/);
  });

  it('regula pentru .input (cod de asociere) există DOAR sub html.dark — light neatins', () => {
    expect(globals).toMatch(/html\.dark \.input \{[^}]*border:\s*2px solid var\(--input-border\)/);
    // nicio regulă .input necondiționată care ar putea schimba light-ul
    expect(globals).not.toMatch(/^\.input \{/m);
  });
});
