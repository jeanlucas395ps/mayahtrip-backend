import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogoUseCase } from './catalogo.use-case';

/** KAN-356 (QA 11073): sem lat/lng não há distância (nada de calcular a partir de 0,0). */
const hit = (placeId: string, lat: number, lng: number) => ({
  placeId, name: placeId, lat, lng, types: ['museum'], address: 'X', rating: 4.5, userRatingsTotal: 9, photoReference: 'ph',
});

describe('CatalogoUseCase.buscar — KAN-356 distância sem coordenada', () => {
  const catalogo = { buscar: vi.fn(), idsPorOsm: vi.fn(), enfileirarUpsertOsm: vi.fn(), upsertDeOsm: vi.fn(), cidadeMaisProxima: vi.fn() };
  const google = { nearby: vi.fn(), textSearch: vi.fn() };
  const cache = { ler: vi.fn(), gravar: vi.fn(), gravarPendente: vi.fn() };
  const dados = { query: vi.fn() };
  let uc: CatalogoUseCase;

  beforeEach(() => {
    for (const g of [catalogo, google, cache, dados]) for (const m of Object.values(g)) m.mockReset();
    cache.ler.mockResolvedValue(null);
    catalogo.cidadeMaisProxima.mockResolvedValue(null);
    dados.query.mockResolvedValue([]);
    google.textSearch.mockResolvedValue({ items: [hit('torre', 38.69, -9.21)], total: 1, temMais: false });
    uc = new CatalogoUseCase(catalogo as never, {} as never, google as never, { buscar: vi.fn() } as never, cache as never, { topicPlaceUpsert: 't' } as never, dados as never);
  });

  it('texto sem lat/lng → distanceKm null (não «4405km» a partir de 0,0)', async () => {
    const r = await uc.buscar('torre de belém', 'pt-BR', 1, 20);
    expect(r.items).toHaveLength(1);
    expect(r.items[0].distanceKm).toBeNull();
  });

  it('cache sem coordenada também sai sem distância', async () => {
    cache.ler.mockResolvedValue({ items: [{ id: 'a', name: 'A', distanceKm: 4405, cityId: null, cityName: null }], total: 1, page: 1, pageSize: 20 });
    const r = await uc.buscar('torre', 'pt-BR', 1, 20);
    expect(r.items[0].distanceKm).toBeNull();
  });

  it('com lat/lng mantém a distância', async () => {
    const r = await uc.buscar('torre de belém', 'pt-BR', 1, 20, 38.7, -9.14);
    expect(r.items[0].distanceKm).toBeGreaterThan(0);
    expect(r.items[0].distanceKm).toBeLessThan(20);
  });
});
