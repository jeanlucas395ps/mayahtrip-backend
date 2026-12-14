import { describe, expect, it, vi } from 'vitest';
import { CatalogoPgRepositorio } from './catalogo-pg.repositorio';

describe('CatalogoPgRepositorio.cidadeMaisProxima — KAN-359', () => {
  it('a Torre de Belém fica em Lisboa mesmo com Amadora mais perto, com o nome localizado', async () => {
    const query = vi.fn().mockResolvedValue([
      { id: 'amadora', name: 'Amadora', latitude: '38.7538', longitude: '-9.2308', is_relevant: false },
      { id: 'lisboa', name: 'Lisboa', latitude: '38.7167', longitude: '-9.1333', is_relevant: true },
    ]);
    const repo = new CatalogoPgRepositorio({ query } as never);
    expect(await repo.cidadeMaisProxima(38.6916, -9.216, 'pt-BR')).toEqual({ id: 'lisboa', name: 'Lisboa' });
    const [sql, params] = query.mock.calls[0];
    expect(params).toEqual([38.6916, -9.216, 'pt-BR']);
    expect(String(sql)).toContain("WHEN 'lisbon' THEN 'Lisboa'");
    expect(String(sql)).toContain('LIMIT 10');
  });

  it('sem cidades na caixa devolve null', async () => {
    const repo = new CatalogoPgRepositorio({ query: vi.fn().mockResolvedValue([]) } as never);
    expect(await repo.cidadeMaisProxima(0, 0, 'pt-BR')).toBeNull();
  });
});
