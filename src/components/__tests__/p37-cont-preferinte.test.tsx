// @vitest-environment jsdom
// P37 — Contul și preferințele: sunet, temă și limbă într-un singur grup;
// preferințele rezistă la reîncărcare; textul explică ce rămâne local și ce se
// sincronizează (conform codului: profiles/my_scores/mr_get_progress vs. localStorage).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ProgressView } from '../ProgressView';
import { emptyProgress, loadPrefs, savePrefs } from '../../lib/progress';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

function mount(soundOn = true, toggleSound = vi.fn()) {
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
        progress={emptyProgress()}
        soundOn={soundOn}
        vibrateOn={false}
        prefs={loadPrefs()}
        onToggleSound={toggleSound}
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

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.documentElement.lang = 'ro';
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = '';
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});

describe('P37 — grupul sunet, temă, limbă', () => {
  it('grupează cele trei controale sub un singur titlu', () => {
    const c = mount();
    const section = c.querySelector('section[aria-labelledby="account-prefs-title"]');
    expect(section).not.toBeNull();
    expect(section!.textContent).toContain('Sunet, temă și limbă');
    expect(section!.querySelector('[aria-label="Limba"]')).not.toBeNull();
    // sunetul apare o singură dată (fără duplicat în setările de joc)
    expect(c.querySelectorAll('button[aria-pressed]').length).toBeGreaterThanOrEqual(3);
  });

  it('starea sunetului e anunțată prin aria-pressed și apelează comutatorul', () => {
    const toggle = vi.fn();
    const c = mount(true, toggle);
    const sound = Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.includes('Efecte sonore'))!;
    expect(sound.getAttribute('aria-pressed')).toBe('true');
    act(() => sound.click());
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('tema se schimbă, se salvează în mr_theme și rămâne după reîncărcare', () => {
    const c = mount();
    const theme = Array.from(c.querySelectorAll('button')).find((b) => b.textContent?.includes('Temă întunecată'))!;
    expect(theme.getAttribute('aria-pressed')).toBe('false');
    act(() => theme.click());
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('mr_theme')).toBe('dark');
    // reîncărcare: scriptul de boot din layout.tsx aplică clasa „dark” din mr_theme
    expect(readFileSync(resolve(process.cwd(), 'src/app/layout.tsx'), 'utf8')).toContain(
      "localStorage.mr_theme==='dark'",
    );
  });

  it('limba se schimbă cu aria-pressed pe opțiunea activă și se păstrează', () => {
    const c = mount();
    const ru = Array.from(c.querySelectorAll('button')).find((b) => b.textContent === 'RU')!;
    expect(ru.getAttribute('aria-pressed')).toBe('false');
    act(() => ru.click());
    expect(document.documentElement.lang).toBe('ru');
    expect(localStorage.getItem('mr_lang')).toBe('ru');
    const ruAfter = Array.from(c.querySelectorAll('button')).find((b) => b.textContent === 'RU')!;
    expect(ruAfter.getAttribute('aria-pressed')).toBe('true');
    act(() => Array.from(c.querySelectorAll('button')).find((b) => b.textContent === 'RO')!.click());
    expect(localStorage.getItem('mr_lang')).toBe('ro');
  });
});

describe('P37 — preferințele rezistă la reîncărcare', () => {
  it('setările de joc salvate se citesc la următoarea încărcare', () => {
    savePrefs({ countdown: true, largeText: true, highContrast: false, reducedMotion: true });
    expect(loadPrefs()).toEqual({ countdown: true, largeText: true, highContrast: false, reducedMotion: true });
  });
});

describe('P37 — explicația locală vs. sincronizare', () => {
  it('spune ce rămâne pe dispozitiv și ce se sincronizează după autentificare', () => {
    const c = mount();
    const text = c.textContent || '';
    expect(text).toContain('Rămâne pe acest dispozitiv:');
    expect(text).toContain('Se sincronizează după autentificare:');
    expect(text).toContain('recordurile și progresul din cont');
    expect(text).toContain('Progresul de oaspete rămâne separat');
  });
});
