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

describe('CatalogoPgRepositorio.buscar — KAN-179 (QA 11157) lista = detalhe', () => {
  it('preenche cityId e cityName na lista local usando displayName de provider_metadata (Praça Venâncio José Lisboa -> São Paulo)', async () => {
    const placeId = 'aa56dfbd-1111-4111-8111-111111111111';
    const query = vi.fn().mockImplementation(async (sql: string) => {
      if (sql.includes('SELECT COUNT(*)')) return [{ total: '1' }];
      if (sql.includes('WITH base AS')) {
        return [{
          id: placeId,
          slug: 'osm-way-123',
          name: 'Praça Venâncio José Lisboa',
          description: null,
          latitude: '-23.5018',
          longitude: '-46.5141',
          website_url: null,
          phone: null,
          city_id: null,
          city_name: null,
          distance_km: '12.3',
          total_reviews: '0',
        }];
      }
      if (sql.includes('FROM catalog.place_addresses')) {
        return [{ place_id: placeId, line1: null, neighborhood: 'Vila Buenos Aires', postal_code: null }];
      }
      if (sql.includes('FROM catalog.place_external_references')) {
        return [{ place_id: placeId, provider_metadata: { displayName: 'Praça Venâncio José Lisboa, Vila Buenos Aires, São Paulo, Brasil' } }];
      }
      if (sql.includes('FROM geography.cities')) {
        return [
          { id: 'gru', name: 'Guarulhos', canonico: 'Guarulhos', latitude: '-23.4628', longitude: '-46.5333', is_relevant: false },
          { id: 'sp', name: 'São Paulo', canonico: 'São Paulo', latitude: '-23.5475', longitude: '-46.6361', is_relevant: true },
        ];
      }
      return [];
    });
    const repo = new CatalogoPgRepositorio({ query } as never);
    const pagina = await repo.buscar({ texto: 'Praça Venâncio José Lisboa', idioma: 'pt-BR', page: 1, pageSize: 10, lat: -23.55, lng: -46.63 });
    expect(pagina.items).toHaveLength(1);
    expect(pagina.items[0].cityId).toBe('sp');
    expect(pagina.items[0].cityName).toBe('São Paulo');
    const updates = query.mock.calls.filter(([s]) => String(s).includes('UPDATE catalog.places SET city_id'));
    expect(updates).toHaveLength(1);
    expect(updates[0][1]).toEqual(['sp', placeId]);
  });
});
