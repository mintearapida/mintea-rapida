// @vitest-environment jsdom
// P19 — Mesaje de stare (UI Patterns): StatusMessage + Toast.
// Tonuri, roluri ARIA (numai când apariția trebuie anunțată), închidere manuală,
// curățarea timerelor, acțiuni de recuperare, succes doar după confirmare reală,
// diferențiare fără culoare (titlu + text + simbol + model de chenar), RO+RU.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

import { StatusMessage } from '../StatusMessage';
import { Toast } from '../Toast';
import { setLang, tr } from '../../lib/i18n';
import { ResultView } from '../../screens/ResultView';
import { GAME_MAP } from '../../lib/constants';
import type { AppApi } from '../../useApp';
import type { ResultState } from '../../appTypes';

let root: Root | null = null;

function mount(node: React.ReactElement): HTMLElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root!.render(node);
  });
  return container;
}

afterEach(() => {
  act(() => {
    root?.unmount();
    root = null;
  });
  document.body.innerHTML = '';
  setLang('ro');
  vi.useRealTimers();
});

describe('P19 — StatusMessage: tonuri și conținut', () => {
  it('toate cele 5 tonuri randează titlul și mesajul, cu simbol propriu (svg) și data-tone', () => {
    const tones = ['success', 'warning', 'error', 'info', 'empty'] as const;
    const forms = new Set<string>();
    for (const tone of tones) {
      const el = mount(
        <StatusMessage tone={tone} title={`Titlu ${tone}`} message={`Mesaj ${tone}`} />,
      );
      const box = el.querySelector(`[data-tone="${tone}"]`) as HTMLElement;
      expect(box).toBeTruthy();
      expect(box.textContent).toContain(`Titlu ${tone}`);
      expect(box.textContent).toContain(`Mesaj ${tone}`);
      // simbol SVG propriu tonului, ascuns pentru cititoarele de ecran
      const svg = box.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(svg!.closest('[aria-hidden="true"]')).toBeTruthy();
      // formele de simbol diferă între tonuri (diferențiare fără culoare)
      forms.add(svg!.innerHTML);
      act(() => {
        root?.unmount();
        root = null;
      });
      document.body.innerHTML = '';
    }
    expect(forms.size).toBe(5);
  });

  it('modelele de chenar diferă între tonuri (continuu / punctat / dublu) — distincție fără culoare', () => {
    const cls: Record<string, string> = {};
    for (const tone of ['success', 'warning', 'error', 'info', 'empty'] as const) {
      const el = mount(<StatusMessage tone={tone} message="m" />);
      cls[tone] = (el.querySelector('[data-tone]') as HTMLElement).className;
      act(() => {
        root?.unmount();
        root = null;
      });
      document.body.innerHTML = '';
    }
    expect(cls.success).toContain('border-solid');
    expect(cls.warning).toContain('border-dashed');
    expect(cls.error).toContain('border-double');
    expect(cls.info).toContain('border-solid');
    expect(cls.empty).toContain('border-dashed');
  });

  it('mesajul comunică sensul doar din text, chiar fără titlu și fără simbol (icon={null})', () => {
    const el = mount(
      <StatusMessage tone="error" icon={null} message="Cod invalid sau expirat." />,
    );
    const box = el.querySelector('[data-tone="error"]') as HTMLElement;
    expect(box.textContent).toContain('Cod invalid sau expirat.');
    expect(box.querySelector('svg')).toBeNull();
  });
});

describe('P19 — StatusMessage: roluri ARIA doar când apariția trebuie anunțată', () => {
  it('static (annoice implicit false): fără role, fără aria-live — nu devine anunț repetat', () => {
    const el = mount(<StatusMessage tone="success" title="Record nou!" message="Bravo!" />);
    const box = el.querySelector('[data-tone]') as HTMLElement;
    expect(box.getAttribute('role')).toBeNull();
    expect(box.getAttribute('aria-live')).toBeNull();
  });

  it('announce + error → role="alert" (urgent)', () => {
    const el = mount(<StatusMessage tone="error" announce message="Răspuns greșit." />);
    const box = el.querySelector('[data-tone]') as HTMLElement;
    expect(box.getAttribute('role')).toBe('alert');
  });

  it('announce + success/warning/info → role="status" politicos, atomic', () => {
    for (const tone of ['success', 'warning', 'info'] as const) {
      const el = mount(<StatusMessage tone={tone} announce message="actualizare" />);
      const box = el.querySelector('[data-tone]') as HTMLElement;
      expect(box.getAttribute('role')).toBe('status');
      expect(box.getAttribute('aria-live')).toBe('polite');
      expect(box.getAttribute('aria-atomic')).toBe('true');
      act(() => {
        root?.unmount();
        root = null;
      });
      document.body.innerHTML = '';
    }
  });
});

describe('P19 — StatusMessage: acțiunea de recuperare', () => {
  it('butonul de acțiune e un buton real, focusabil, cu etichetă clară, și apelează handlerul', () => {
    const onClick = vi.fn();
    const el = mount(
      <StatusMessage
        tone="error"
        announce
        message="Nu s-a putut încărca clasamentul."
        action={{ label: 'Încearcă din nou', onClick }}
      />,
    );
    const btn = [...el.querySelectorAll('button')].find(
      (b) => b.textContent === 'Încearcă din nou',
    ) as HTMLButtonElement;
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('type')).toBe('button');
    btn.focus();
    expect(document.activeElement).toBe(btn);
    act(() => {
      btn.click();
    });
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('P19 — Toast: afișare, închidere, timer, accesibilitate', () => {
  it('afișează mesajul ca regiune politicoasă atomică, cu buton de închidere etichetat', () => {
    const onClose = vi.fn();
    const el = mount(<Toast msg="Copiat!" onClose={onClose} />); // P20.1: portal în body
    const region = document.body.querySelector('[role="status"]') as HTMLElement;
    expect(region).toBeTruthy();
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-atomic')).toBe('true');
    expect(region.textContent).toContain('Copiat!');
    const x = region.querySelector('button[aria-label="Închide"]') as HTMLButtonElement;
    expect(x).toBeTruthy();
  });

  it('închiderea manuală apelează onClose (buton interactiv, nu doar temporizare)', () => {
    const onClose = vi.fn();
    const el = mount(<Toast msg="Copiat!" onClose={onClose} />); // P20.1: portal în body
    const x = document.body.querySelector('button[aria-label="Închide"]') as HTMLButtonElement;
    act(() => {
      x.click();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('se închide automat după durata dată — timerul e curățat la demontare', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    mount(<Toast msg="Copiat!" durationMs={2600} onClose={onClose} />);
    act(() => {
      vi.advanceTimersByTime(2599);
    });
    expect(onClose).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    // demontarea înainte de expirare curăță timerul — niciun onClose ulterior
    const onClose2 = vi.fn();
    mount(<Toast msg="Alt mesaj" durationMs={3000} onClose={onClose2} />);
    act(() => {
      root?.unmount();
      root = null;
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(onClose2).not.toHaveBeenCalled();
  });

  it('înlocuirea mesajului repornește timerul pentru mesajul nou (curățare la schimbare)', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root!.render(<Toast msg="Primul" durationMs={2000} onClose={onClose} />);
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    // mesaj nou înainte de expirarea celui vechi
    act(() => {
      root!.render(<Toast msg="Al doilea" durationMs={2000} onClose={onClose} />);
    });
    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(onClose).not.toHaveBeenCalled(); // timerul vechi a fost curățat
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onClose).toHaveBeenCalledTimes(1); // doar timerul nou a expirat
  });

  it('containerul fix nu blochează controalele din spate (pointer-events-none pe stratul fixed)', () => {
    mount(<Toast msg="Copiat!" onClose={() => {}} />); // P20.1: portal în body
    const card = document.body.querySelector('[role="status"]') as HTMLElement;
    const layer = card.parentElement as HTMLElement;
    expect(layer.className).toContain('pointer-events-none');
    expect(card.className).toContain('pointer-events-auto');
  });
});

describe('P19 — succesul apare numai după confirmarea reală (ResultView)', () => {
  const base: ResultState = {
    game: GAME_MAP.calc,
    level: 0,
    score: 42,
    oldBest: 0,
    newBest: 42,
    stars: 1,
    isRecord: false,
    message: 'Bine jucat! ⭐',
    meta: { correct: 5, mistakes: 1, maxCombo: 0 },
    newBadges: [],
    completedMissions: [],
  };
  const api = (over: Partial<ResultState>): AppApi =>
    ({
      result: { ...base, ...over },
      resLocked: false,
      quickWorkout: null,
      me: null,
      nextStarHint: null,
      setView: vi.fn(),
      startGame: vi.fn(),
      setQuickWorkout: vi.fn(),
      continueQuickWorkout: vi.fn(),
    }) as unknown as AppApi;

  it('fără record confirmat: ton info, fără titlu „Record nou!”', () => {
    const el = mount(<ResultView api={api({ isRecord: false })} />);
    expect(el.querySelector('[data-tone="info"]')).toBeTruthy();
    expect(document.body.textContent).not.toContain('Record nou!');
  });

  it('record confirmat (isRecord true): ton success, titlu „Record nou!” o singură dată, cu diferența față de vechiul record', () => {
    const el = mount(<ResultView api={api({ isRecord: true, oldBest: 37 })} />);
    expect(el.querySelector('[data-tone="success"]')).toBeTruthy();
    const text = document.body.textContent || '';
    expect(text).toContain('Record nou! (+5)');
    expect(text.split('Record nou!').length - 1).toBe(1);
  });

  it('mesajul principal nu e anunțat live (ecran nou = navigare, fără anunț repetat)', () => {
    const el = mount(<ResultView api={api({ isRecord: true })} />);
    const box = el.querySelector('[data-tone="success"]') as HTMLElement;
    expect(box.getAttribute('role')).toBeNull();
    expect(box.getAttribute('aria-live')).toBeNull();
  });
});

describe('P19 — textele noi au traducere completă RO+RU', () => {
  it('titlurile introduse de P19 se traduc în rusă (apelantul traduce prin tr(), ca în ecrane)', () => {
    setLang('ru');
    const el = mount(
      <>
        <StatusMessage tone="success" title={tr('Record nou!')} message="m" />
        <StatusMessage tone="info" title={tr('Rundă încheiată')} message="m" />
        <StatusMessage tone="warning" title={tr('Ai nevoie de un cont')} message="m" />
      </>,
    );
    const text = el.textContent || '';
    expect(text).toContain('Новый рекорд!');
    expect(text).toContain('Раунд завершён');
    expect(text).toContain('Нужен аккаунт');
  });
});
