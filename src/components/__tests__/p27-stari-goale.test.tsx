// @vitest-environment jsdom
// P27 — stări fără conținut: profil nou cu o acțiune posibilă; lipsa datelor ≠ eroarea de rețea.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { LeaderboardView } from '../LeaderboardView';
import { setLang } from '../../lib/i18n';

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// clientul Supabase: controlăm răspunsul (gol / eroare) fără rețea reală
const rpcMock = vi.fn();
vi.mock('../../lib/supabase', () => ({
  sb: { rpc: (...args: unknown[]) => rpcMock(...args) },
  net: async <T,>(p: PromiseLike<T>) => p,
}));

const me = { name: 'Ana', e: '🌟', avatar: 'x' } as unknown as Parameters<typeof LeaderboardView>[0]['me'];

async function mountLb(props: Partial<Parameters<typeof LeaderboardView>[0]> = {}): Promise<Root> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <LeaderboardView
        me={me}
        gameId=""
        level={0}
        onChangeGame={() => {}}
        onChangeLevel={() => {}}
        onBack={() => {}}
        {...props}
      />,
    );
  });
  // lăsăm rpc-ul să se rezolve
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  return root;
}

function buttons(): HTMLButtonElement[] {
  return [...document.querySelectorAll('button')];
}

describe('P27 — clasamentul', () => {
  afterEach(() => {
    act(() => {
      document.body.innerHTML = '';
    });
    rpcMock.mockReset();
    setLang('ro');
  });

  it('fără rezultate: starea goală are o acțiune care duce la jocuri', async () => {
    rpcMock.mockResolvedValue({ data: [], error: null });
    const onPlay = vi.fn();
    const root = await mountLb({ onPlay });
    expect(document.body.textContent).toContain('Încă nimeni nu a jucat.');
    const cta = buttons().find((b) => b.textContent?.includes('Vezi jocurile'));
    expect(cta).toBeTruthy();
    act(() => cta!.click());
    expect(onPlay).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
  });

  it('eroarea de rețea NU se afișează ca lipsă de date și oferă reîncercarea', async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: 'down' } });
    const root = await mountLb({ onPlay: () => {} });
    const text = document.body.textContent || '';
    expect(text).toContain('Clasamentul nu s-a încărcat. Verifică internetul și încearcă din nou.');
    expect(text).not.toContain('Încă nimeni nu a jucat.');
    expect(buttons().some((b) => b.textContent?.includes('Încearcă din nou'))).toBe(true);
    act(() => root.unmount());
  });

  it('nu afișează scoruri fictive: fără rânduri, nu apare niciun podium', async () => {
    rpcMock.mockResolvedValue({ data: [], error: null });
    const root = await mountLb({ onPlay: () => {} });
    expect(document.querySelector('.grid-cols-3')).toBeNull();
    act(() => root.unmount());
  });
});
