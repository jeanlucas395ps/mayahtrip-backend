import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FrankfurterCambio } from './frankfurter-cambio.adapter';

describe('FrankfurterCambio', () => {
  const fetchFalso = vi.fn();
  const cambio = new FrankfurterCambio('https://api.test');

  beforeEach(() => {
    fetchFalso.mockReset();
    vi.stubGlobal('fetch', fetchFalso);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('consulta a taxa do dia e devolve o número da moeda alvo', async () => {
    fetchFalso.mockResolvedValue({ ok: true, json: async () => ({ rates: { BRL: 5.25 } }) });
    expect(await cambio.taxa('USD', 'BRL', '2026-01-01')).toBe(5.25);
    expect(fetchFalso.mock.calls[0][0]).toBe('https://api.test/2026-01-01?from=USD&to=BRL');
  });

  it('resposta com erro HTTP, sem a moeda ou com valor não numérico vira null', async () => {
    fetchFalso.mockResolvedValueOnce({ ok: false });
    expect(await cambio.taxa('USD', 'BRL', '2026-01-01')).toBeNull();
    fetchFalso.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    expect(await cambio.taxa('USD', 'BRL', '2026-01-01')).toBeNull();
    fetchFalso.mockResolvedValueOnce({ ok: true, json: async () => ({ rates: { BRL: 'x' } }) });
    expect(await cambio.taxa('USD', 'BRL', '2026-01-01')).toBeNull();
  });

  it('falha de rede vira null', async () => {
    fetchFalso.mockRejectedValue(new Error('rede'));
    expect(await cambio.taxa('USD', 'BRL', '2026-01-01')).toBeNull();
  });
});
