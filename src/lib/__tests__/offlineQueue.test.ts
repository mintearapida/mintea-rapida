// P2-5: coada de sincronizare offline — nicio rundă nu se pierde.
// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpcMock = vi.fn();
vi.mock('../supabase', () => ({
  sb: { rpc: (...args: unknown[]) => rpcMock(...args) },
  net: (p: Promise<unknown>) => p,
  subscribeWake: () => () => {},
}));

import { flushQueue, queueLength, sendOrQueue } from '../offlineQueue';
import { storage } from '../storage';

const setOnline = (v: boolean) => {
  Object.defineProperty(navigator, 'onLine', { value: v, configurable: true });
};

describe('offlineQueue (P2-5)', () => {
  beforeEach(() => {
    rpcMock.mockReset();
    storage.set('mr_offline_queue', []);
    setOnline(true);
  });

  it('offline: operațiile se pun în coadă și se retrimite la reconectare', async () => {
    setOnline(false);
    sendOrQueue('u-1', 'round', { p_game: 'cal', p_score: 95, p_day: '2026-12-20' });
    sendOrQueue('u-1', 'score', { g: 'cal', lv: 0, sc: 95 });
    expect(queueLength()).toBe(2);
    expect(rpcMock).not.toHaveBeenCalled();

    setOnline(true);
    rpcMock.mockResolvedValue({ data: null, error: null });
    const sent = await flushQueue('u-1');
    expect(sent).toBe(2);
    expect(queueLength()).toBe(0);
    expect(rpcMock).toHaveBeenCalledWith('mr_record_round', { p_game: 'cal', p_score: 95, p_day: '2026-12-20' });
    expect(rpcMock).toHaveBeenCalledWith('submit_score', { g: 'cal', lv: 0, sc: 95 });
  });

  it('cererea eșuată rămâne în coadă pentru reîncercare', async () => {
    setOnline(false);
    sendOrQueue('u-1', 'score', { g: 'cal', lv: 0, sc: 10 });
    setOnline(true);
    rpcMock.mockResolvedValue({ data: null, error: { message: 'boom' } });
    const sent = await flushQueue('u-1');
    expect(sent).toBe(0);
    expect(queueLength()).toBe(1); // păstrată
    rpcMock.mockResolvedValue({ data: null, error: null });
    expect(await flushQueue('u-1')).toBe(1);
    expect(queueLength()).toBe(0);
  });

  it('operațiile altui utilizator nu se trimit (izolare pe cont)', async () => {
    setOnline(false);
    sendOrQueue('u-1', 'score', { g: 'cal', lv: 0, sc: 10 });
    setOnline(true);
    rpcMock.mockResolvedValue({ data: null, error: null });
    expect(await flushQueue('u-2')).toBe(0);
    expect(queueLength()).toBe(1); // rămâne pentru u-1
    expect(await flushQueue('u-1')).toBe(1);
    expect(queueLength()).toBe(0);
  });

  it('coada e limitată (nu crește nelimitat)', () => {
    setOnline(false);
    for (let i = 0; i < 250; i++) sendOrQueue('u-1', 'score', { g: 'cal', lv: 0, sc: i });
    expect(queueLength()).toBe(200);
  });
});
