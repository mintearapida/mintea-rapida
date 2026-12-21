// @vitest-environment jsdom
// ProgressView — „Rezultatele tale”: recorduri identificabile, acces direct la joc,
// separare clară de progresul general, stare goală prietenoasă (B1/A din AUDIT-UX).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ProgressView } from '../ProgressView';
import { emptyProgress, loadPrefs } from '../../lib/progress';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mount(over: Partial<Parameters<typeof ProgressView>[0]> = {}): { root: Root; play: ReturnType<typeof vi.fn>; games: ReturnType<typeof vi.fn> } {
  const play = vi.fn();
  const games = vi.fn();
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ProgressView
        playerName="Test"
        playerEmoji="🌟"
        hasAccount={false}
        best={{}}
        progress={emptyProgress()}
        soundOn
        vibrateOn={false}
        prefs={loadPrefs()}
        onToggleSound={() => {}}
        onToggleVibrate={() => {}}
        onToggleCountdown={() => {}}
        onToggleLargeText={() => {}}
        onToggleHighContrast={() => {}}
        onToggleReducedMotion={() => {}}
        onPlayGame={play}
        onGames={games}
        onBack={() => {}}
        onParentReport={() => {}}
        {...over}
      />,
    );
  });
  return { root, play, games };
}

describe('ProgressView — rezultate și recorduri', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('separă progresul general de rezultatele individuale', () => {
    const { root } = mount();
    const text = document.body.textContent || '';
    expect(text).toContain('Progresul tău');
    expect(text).toContain('Rezultatele tale');
    expect(text).toContain('Recordurile mele');
    act(() => root.unmount());
  });

  it('stare goală: explică ce va apărea și oferă acces la jocuri', () => {
    const { root, games } = mount();
    expect(document.body.textContent).toContain('Joacă o rundă și recordurile tale vor apărea aici.');
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Vezi jocurile'));
    act(() => btn!.click());
    expect(games).toHaveBeenCalled();
    act(() => root.unmount());
  });

  it('arată recordul salvat și pornește jocul direct din rând', () => {
    const { root, play } = mount({
      best: { calc_0: 42 },
      progress: { ...emptyProgress(), gamesPlayed: ['calc'], plays: 1 },
    });
    const text = document.body.textContent || '';
    expect(text).toContain('Calcul rapid');
    expect(text).toContain('Record:');
    expect(text).toContain('42');
    const row = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Record:'));
    act(() => row!.click());
    expect(play).toHaveBeenCalledWith('calc', 0);
    act(() => root.unmount());
  });

  it('ultimele rezultate: rândul e accesibil și reia jocul respectiv', () => {
    const at = Date.now();
    const { root, play } = mount({
      progress: {
        ...emptyProgress(),
        plays: 1,
        gamesPlayed: ['calc'],
        recent: [{ gameId: 'calc', level: 1, score: 7, stars: 1, isRecord: true, at }],
      },
    });
    const text = document.body.textContent || '';
    expect(text).toContain('Ultimele rezultate');
    const row = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Record!'));
    act(() => row!.click());
    expect(play).toHaveBeenCalledWith('calc', 1);
    act(() => root.unmount());
  });

  it('BL-7: invitatul vede nota onestă despre unde stă progresul; contul — nu', () => {
    const guest = mount();
    expect(document.body.textContent || '').toContain('Progresul de invitat stă pe acest dispozitiv');
    act(() => {
      guest.root.unmount();
      document.body.innerHTML = '';
    });
    const user = mount({ hasAccount: true });
    expect(document.body.textContent || '').not.toContain('Progresul de invitat stă pe acest dispozitiv');
    act(() => user.root.unmount());
  });
});
