// @vitest-environment jsdom
// Audit Learning Design P1/P5: feedbackul după greșeală e specific (arată
// răspunsul corect + explicația) și suficient de lung pentru a fi citit.
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ChoiceView } from '../shared';

function renderChoice(opts: {
  missMessage?: React.ReactNode;
  onPick: (ok: boolean) => void;
}): HTMLElement {
  const host = document.createElement('div');
  document.body.appendChild(host);
  let root: Root;
  act(() => {
    root = createRoot(host);
    root.render(
      <ChoiceView
        prompt={<span>2 + 2 = ?</span>}
        options={['4', '5', '3', '6']}
        correctIdx={0}
        missMessage={opts.missMessage}
        onPick={opts.onPick}
      />,
    );
  });
  return host;
}

describe('ChoiceView — feedback după greșeală (Learning Design P1/P5)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('alegere greșită → ✗ pe alegere, ✓ pe corect și mesajul corectiv vizibil', () => {
    const picks: boolean[] = [];
    const host = renderChoice({ missMessage: <b>Răspunsul corect este: 4</b>, onPick: (ok) => picks.push(ok) });
    const buttons = host.querySelectorAll('button.opt-btn');
    act(() => {
      (buttons[1] as HTMLButtonElement).click();
    });
    expect(buttons[1].classList.contains('is-bad')).toBe(true);
    expect(buttons[0].classList.contains('is-ok')).toBe(true);
    expect(host.textContent).toContain('Răspunsul corect este: 4');
    act(() => {
      vi.advanceTimersByTime(1600);
    });
    expect(picks).toEqual([false]);
  });

  it('alegere corectă → is-ok, fără mesaj de greșeală, confirmare rapidă (240ms)', () => {
    const picks: boolean[] = [];
    const host = renderChoice({ missMessage: <b>X</b>, onPick: (ok) => picks.push(ok) });
    const buttons = host.querySelectorAll('button.opt-btn');
    act(() => {
      (buttons[0] as HTMLButtonElement).click();
    });
    expect(buttons[0].classList.contains('is-ok')).toBe(true);
    expect(host.textContent).not.toContain('Răspunsul corect');
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(picks).toEqual([true]);
  });

  it('fără mesaj corectiv → comportamentul clasic se păstrează (580 ms)', () => {
    const picks: boolean[] = [];
    const host = renderChoice({ onPick: (ok) => picks.push(ok) });
    const buttons = host.querySelectorAll('button.opt-btn');
    act(() => {
      (buttons[2] as HTMLButtonElement).click();
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(picks).toEqual([]); // încă în fereastra de feedback
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(picks).toEqual([false]);
  });
});
