import { beforeEach, describe, expect, it, vi } from 'vitest';
import { idEstavelGoogle } from '../domain/categoria-lugar';
import { CatalogoUseCase } from './catalogo.use-case';

/** KAN-357 (QA 11074): arquivados/não listados não podem voltar pelo Google, OSM ou cache. */
const pagina = (items: unknown[] = []) => ({ items, total: items.length, page: 1, pageSize: 50 });
const hit = (placeId: string, name: string) => ({
  placeId, name, lat: -23.55, lng: -46.63, types: ['park'], address: 'Rua X', rating: 4.5, userRatingsTotal: 9, photoReference: 'ph',
});
const ARQ_ID = 'd6ae9210-0000-4000-8000-000000000000';

describe('CatalogoUseCase.buscar — KAN-357 sem arquivados', () => {
  const catalogo = {
    buscar: vi.fn(), lugar: vi.fn(), idsPorOsm: vi.fn(), enfileirarUpsertOsm: vi.fn(), upsertDeOsm: vi.fn(),
    cidadeMaisProxima: vi.fn(), ocultos: vi.fn(),
  };
  const google = { nearby: vi.fn(), textSearch: vi.fn(), detalhes: vi.fn(), foto: vi.fn(), urlFotoSeOk: vi.fn() };
  const osmCliente = { buscar: vi.fn() };
  const cache = { ler: vi.fn(), gravar: vi.fn(), lerPendente: vi.fn(), gravarPendente: vi.fn(), apagarPendente: vi.fn() };
  const dados = { query: vi.fn() };
  let uc: CatalogoUseCase;

  beforeEach(() => {
    for (const g of [catalogo, google, osmCliente, cache, dados]) for (const m of Object.values(g)) m.mockReset();
    cache.ler.mockResolvedValue(null);
    catalogo.idsPorOsm.mockResolvedValue(new Map());
    catalogo.buscar.mockResolvedValue(pagina());
    catalogo.cidadeMaisProxima.mockResolvedValue(null);
    dados.query.mockResolvedValue([]);
    // g-lixo: arquivado por id externo (linha antiga com outro id); ARQ_ID: arquivado por id.
    catalogo.ocultos.mockImplementation(async (ids: string[], externos: string[]) => ({
      ids: new Set(ids.filter((i) => i === ARQ_ID || i === idEstavelGoogle('g-lixo'))),
      externos: new Set(externos.filter((e) => e === 'g-lixo')),
    }));
    uc = new CatalogoUseCase(catalogo as never, {} as never, google as never, osmCliente as never, cache as never, { topicPlaceUpsert: 't' } as never, dados as never);
  });

  it('nearby sem termo: tira o hit Google arquivado e não o regrava', async () => {
    google.nearby.mockResolvedValue({ items: [hit('g-ok', 'Praça'), hit('g-lixo', 'Meu Estabelecimento')], total: 2, temMais: false });
    const r = await uc.buscar(undefined, 'pt-BR', 1, 50, -23.5505, -46.6333);
    expect(r.items.map((i) => i.name)).toEqual(['Praça']);
    expect(catalogo.upsertDeOsm).toHaveBeenCalledTimes(1);
    expect(catalogo.ocultos).toHaveBeenCalledWith(expect.arrayContaining([idEstavelGoogle('g-lixo')]), expect.arrayContaining(['g-lixo']));
    expect(cache.gravar.mock.calls[0][1].items.map((i: { name: string }) => i.name)).toEqual(['Praça']);
  });

  it('cache antigo com arquivado: filtra na leitura', async () => {
    cache.ler.mockResolvedValue(pagina([
      { id: 'ok', name: 'Praça', cityName: null, cityId: null },
      { id: ARQ_ID, name: 'sococo da ema', cityName: null, cityId: null },
    ]));
    const r = await uc.buscar(undefined, 'pt-BR', 1, 50, -23.5505, -46.6333);
    expect(r.items.map((i) => i.id)).toEqual(['ok']);
    expect(google.nearby).not.toHaveBeenCalled();
  });

  it('busca com termo (q=sococo da ema): não devolve o arquivado', async () => {
    google.textSearch.mockResolvedValue({ items: [hit('g-lixo', 'sococo da ema')], total: 1, temMais: false });
    const r = await uc.buscar('sococo da ema', 'pt-BR', 1, 50, -23.5505, -46.6333);
    expect(r.items).toEqual([]);
  });

  it('fallback OSM/local também filtra por id', async () => {
    google.textSearch.mockResolvedValue({ items: [], total: 0, temMais: false });
    osmCliente.buscar.mockResolvedValue([]);
    catalogo.buscar.mockResolvedValue(pagina([
      { id: ARQ_ID, name: 'sococo da ema', cityName: null, cityId: null, averageRating: 4, mediaCount: 1, categorySlug: 'bar', categories: [{ id: 'c', slug: 'bar', name: 'Bar', parentId: null }] },
    ]));
    const r = await uc.buscar('sococo', 'pt-BR', 1, 50, -23.5505, -46.6333);
    expect(r.items.map((i) => i.id)).not.toContain(ARQ_ID);
  });
});
