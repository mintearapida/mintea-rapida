// @vitest-environment jsdom
// P38 — Panoul de progres: trei istorice fictive (gol, zero real, reușită cu stele).
// Verifică: lipsa încercărilor ≠ zero real; graficul are rezumat textual legat prin aria-describedby.
import { afterEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ProgressView } from '../ProgressView';
import { emptyProgress, type ProgressData } from '../../lib/progress';
import { starsSummary, starsPerDay } from '../../lib/charts';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

function render(progress: ProgressData): HTMLElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(
      <ProgressView
        playerName="Test"
        playerEmoji="🌟"
        hasAccount={false}
        best={{}}
        progress={progress}
        soundOn
        vibrateOn={false}
        prefs={{ countdown: false, largeText: false, highContrast: false, reducedMotion: false }}
        onToggleSound={() => {}}
        onToggleVibrate={() => {}}
        onToggleCountdown={() => {}}
        onToggleLargeText={() => {}}
        onToggleHighContrast={() => {}}
        onToggleReducedMotion={() => {}}
        onPlayGame={() => {}}
        onGames={() => {}}
        onBack={() => {}}
        onParentReport={() => {}}
      />,
    );
  });
  return container;
}

const todayKey = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
});

describe('P38 — trei istorice fictive', () => {
  it('1) istoric gol: „încă nu ai jucat”, fără grafic și fără rezumat', () => {
    const c = render(emptyProgress());
    const text = c.textContent || '';
    expect(text).toContain('Încă nu ai jucat');
    expect(c.querySelector('[role="img"][aria-label="Stele pe zile"]')).toBeNull();
    expect(c.querySelector('#stars-chart-summary')).toBeNull();
  });

  it('2) zero real: a jucat și a obținut 0 — afișat ca zero, nu ca lipsă de încercări', () => {
    const p = emptyProgress();
    p.plays = 1;
    p.recent = [{ gameId: 'calc', level: 0, score: 0, stars: 0, isRecord: false, at: 1 }];
    const c = render(p);
    const text = c.textContent || '';
    expect(text).not.toContain('Încă nu ai jucat');
    expect(text).toContain('Ultimul exercițiu');
    expect(text).toMatch(/0/);
  });

  it('3) reușită cu stele: graficul are rezumat textual cu total, zile și cea mai bună zi', () => {
    const p = emptyProgress();
    p.plays = 3;
    p.daily = {
      [todayKey(0)]: { plays: 2, records: 0, starsEarned: 3, bestByGame: {} },
      [todayKey(2)]: { plays: 1, records: 0, starsEarned: 1, bestByGame: {} },
    };
    p.recent = [{ gameId: 'calc', level: 1, score: 42, stars: 3, isRecord: true, at: 3 }];
    const c = render(p);
    const chart = c.querySelector('[role="img"][aria-label="Stele pe zile"]');
    expect(chart).not.toBeNull();
    const summaryId = chart!.getAttribute('aria-describedby');
    expect(summaryId).toBe('stars-chart-summary');
    const summary = c.querySelector('#stars-chart-summary');
    expect(summary?.textContent).toContain('4 stele');
    expect(summary?.textContent).toContain('2 zile cu activitate');
    expect(summary?.textContent).toContain(`Cea mai bună zi: ${todayKey(0)} (3 stele)`);
  });
});

describe('P38 — rezumatul grafic (logică)', () => {
  it('zero stele pe toate zilele: nu există „cea mai bună zi”', () => {
    const pts = starsPerDay({}, 14);
    expect(starsSummary(pts)).toEqual({ total: 0, activeDays: 0, bestDay: null, anyStars: false });
  });

  it('o singură zi cu stele: e și cea mai bună zi', () => {
    const pts = starsPerDay({ [todayKey(1)]: { plays: 1, records: 0, starsEarned: 2, bestByGame: {} } }, 14);
    const s = starsSummary(pts);
    expect(s.total).toBe(2);
    expect(s.activeDays).toBe(1);
    expect(s.bestDay?.value).toBe(2);
  });
});
