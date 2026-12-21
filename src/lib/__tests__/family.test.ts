// P2-1: familia — legături părinte↔copii (1-N) prin codul de vizualizare.
// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpcMock = vi.fn();
vi.mock('../supabase', () => ({
  sb: { rpc: (...args: unknown[]) => rpcMock(...args) },
  net: (p: Promise<unknown>) => p,
  subscribeWake: () => () => {},
}));

import { childReport, linkChild, listChildren, unlinkChild } from '../family';
import { hashViewCode, normalizeCode } from '../viewCode';

describe('family (P2-1)', () => {
  beforeEach(() => rpcMock.mockReset());

  it('linkChild trimite hash-ul codului și întoarce datele copilului', async () => {
    rpcMock.mockResolvedValue({ data: { id: 'kid-1', name: 'Mia' }, error: null });
    const code = 'ABCD-EFGH-JKMN';
    const out = await linkChild(code);
    expect(out).toEqual({ id: 'kid-1', name: 'Mia' });
    expect(rpcMock).toHaveBeenCalledWith('mr_link_child', {
      p_code_hash: await hashViewCode(normalizeCode(code)),
    });
  });

  it('cod invalid → null (fără eroare aruncată)', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    expect(await linkChild('ZZZZ-ZZZZ-ZZZZ')).toBeNull();
    rpcMock.mockResolvedValue({ data: null, error: { message: 'x' } });
    expect(await linkChild('ZZZZ-ZZZZ-ZZZZ')).toBeNull();
  });

  it('listChildren / unlinkChild / childReport folosesc RPC-urile potrivite', async () => {
    rpcMock.mockResolvedValue({
      data: [
        { id: 'kid-1', name: 'Mia' },
        { id: 'kid-2', name: null },
      ],
      error: null,
    });
    expect(await listChildren()).toEqual([
      { id: 'kid-1', name: 'Mia' },
      { id: 'kid-2', name: null },
    ]);
    expect(rpcMock).toHaveBeenCalledWith('mr_children');

    rpcMock.mockResolvedValue({ data: null, error: null });
    await unlinkChild('kid-1');
    expect(rpcMock).toHaveBeenCalledWith('mr_unlink_child', { p_child: 'kid-1' });

    rpcMock.mockResolvedValue({ data: { name: 'Mia' }, error: null });
    const rep = await childReport('kid-1');
    expect(rep).toEqual({ name: 'Mia' });
    expect(rpcMock).toHaveBeenCalledWith('mr_child_report', { p_child: 'kid-1' });
    rpcMock.mockResolvedValue({ data: null, error: null });
    expect(await childReport('kid-1')).toBeNull();
  });
});
