// @vitest-environment jsdom
// Zona Părintelui (P0-4) + Raportul copilului (P0-5): poartă de adult,
// raport DOAR-CITIRE cu frecvență/timp estimat/recorduri/puncte tari/de exersat,
// fără cadru de „inteligență”. Numele „test” apare DOAR în codul de test.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

// Rețeaua nu se atinge în teste: sb e mockuit complet.
const rpcMock = vi.fn();
vi.mock('../../lib/supabase', () => ({
  sb: {
    from: () => ({
      select: () => ({
        order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }),
      }),
    }),
    rpc: (...args: unknown[]) => rpcMock(...args),
    auth: {
      updateUser: () => Promise.resolve({ error: null }),
      signOut: () => Promise.resolve({ error: null }),
    },
  },
  net: (p: Promise<unknown>) => p,
  subscribeWake: () => () => {},
}));

import { ParentReportView } from '../../screens/ParentReportView';
import { emptyProgress, type ProgressData } from '../../lib/progress';
import type { AppApi } from '../../useApp';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function fixtureApi(over: { progress?: Partial<ProgressData>; me?: { id: string; name: string; e: string } | null } = {}) {
  const progress: ProgressData = { ...emptyProgress(), ...over.progress };
  return {
    me: over.me ?? null,
    best: { cal_0: 95, cal_1: 40 },
    progress,
    setView: vi.fn(),
  } as unknown as AppApi;
}

function mount(api: AppApi): Root {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<ParentReportView api={api} />);
  });
  return root;
}

/** Rezolvă poarta: parsează „A + B = ?” și răspunde corect (sau greșit). */
function answerGate(correct: boolean) {
  const label = Array.from(document.querySelectorAll('label')).find((l) => l.textContent?.includes('+'));
  const m = (label?.textContent || '').match(/(\d+)\s*\+\s*(\d+)/);
  expect(m).toBeTruthy();
  const sum = Number(m![1]) + Number(m![2]);
  const input = document.querySelector('input') as HTMLInputElement;
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(input, String(correct ? sum : sum + 1));
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => {
    (document.querySelector('form') as HTMLFormElement).requestSubmit();
  });
}

describe('Zona Părintelui — poartă + raport', () => {
  beforeEach(() => {
    localStorage.clear();
    rpcMock.mockReset();
    rpcMock.mockResolvedValue({ data: [], error: null });
  });
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
  });

  it('poarta cere un răspuns de adult: greșit rămâne blocat, corect deblochează', () => {
    const root = mount(fixtureApi());
    let text = document.body.textContent || '';
    expect(text).toContain('Verificare pentru părinți');
    expect(text).not.toContain('Raportul copilului');
    answerGate(false);
    text = document.body.textContent || '';
    expect(text).toContain('Răspuns greșit');
    expect(text).not.toContain('Raportul copilului');
    answerGate(true);
    text = document.body.textContent || '';
    expect(text).toContain('Raportul copilului');
    act(() => root.unmount());
  });

  it('raportul e descriptiv și doar-citire: frecvență, timp „(estimat)”, fără inteligență', () => {
    const root = mount(
      fixtureApi({
        progress: {
          plays: 12,
          recordsBroken: 3,
          activeTimeMs: 300_000, // P1-3: 5 minute măsurate
          activeDays: ['2026-12-18', '2026-12-19'],
          gamesPlayed: ['cal', 'mem'],
          recent: [{ at: Date.now(), gameId: 'cal', level: 0, score: 95, stars: 2, isRecord: true }],
          daily: { '2026-12-19': { plays: 4, records: 1, starsEarned: 2, bestByGame: { cal: 95 } } },
        },
      }),
    );
    answerGate(true);
    const text = document.body.textContent || '';
    expect(text).toContain('Mod vizualizare');
    expect(text).toContain('12'); // runde jucate
    expect(text).toContain('recorduri doborâte');
    expect(text).toContain('(estimat)');
    expect(text).toContain('Timp real de activitate');
    expect(text).toContain('(măsurat)');
    expect(text).toContain('5'); // minute măsurate
    expect(text).toContain('De exersat');
    expect(text).toContain('Puncte tari');
    expect(text).toContain('Nu este o evaluare a inteligenței');
    // Nimic care să sune a verdict de inteligență în afara disclaimer-ului.
    const body = text.toLowerCase().replace('nu este o evaluare a inteligenței', '');
    expect(body).not.toContain('inteligenț');
    expect(body).not.toContain('coeficient');
    act(() => root.unmount());
  });

  it('fără cont: raport local cu notă clară despre sursa datelor', () => {
    const root = mount(fixtureApi());
    answerGate(true);
    const text = document.body.textContent || '';
    expect(text).toContain('Date salvate doar pe acest dispozitiv');
    // setările parentale cer cont
    expect(text).not.toContain('Șterge contul și toate datele');
    act(() => root.unmount());
  });

  it('cu cont: setările parentale apar (parolă, GDPR, ștergere cu dublă confirmare)', () => {
    const root = mount(fixtureApi({ me: { id: 'u-1', name: 'Ana', e: '🌟' } }));
    answerGate(true);
    const text = document.body.textContent || '';
    expect(text).toContain('Setări parentale');
    expect(text).toContain('Schimbă parola copilului');
    expect(text).toContain('Date și confidențialitate (GDPR)');
    expect(text).toContain('Șterge contul și toate datele');
    expect(text).toContain('Scrie ȘTERGE pentru a confirma');
    act(() => root.unmount());
  });

  it('BL-1: nota despre istoricul copilului e vizibilă; zona nu scrie niciodată în progres', () => {
    const root = mount(fixtureApi({ me: { id: 'u1', name: 'Ana', e: '🦊' } }));
    answerGate(true);
    const text = document.body.textContent || '';
    expect(text).toContain('Rundele jucate de tine apar în istoricul copilului');
    expect(text).toContain('Mod vizualizare');
    // BL-4: recomandarea despre parolă și recuperare.
    expect(text).toContain('Parola e pentru copil');
    // Doar-citire garantat automat: niciun RPC de scriere a rundelor/recordurilor.
    const names = rpcMock.mock.calls.map((c) => c[0]);
    expect(names).not.toContain('mr_record_round');
    expect(names).not.toContain('submit_score');
    act(() => root.unmount());
  });
});
