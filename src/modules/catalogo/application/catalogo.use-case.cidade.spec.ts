import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogoUseCase } from './catalogo.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const SP = { id: 'c-sp', name: 'São Paulo' };

/** KAN-179: detalhe do lugar sem city_id resolve a cidade pela coordenada (mesma cidade que a lista mostra). */
describe('CatalogoUseCase — cidade no detalhe do lugar (KAN-179)', () => {
  const catalogo = { lugar: vi.fn(), cidadeMaisProxima: vi.fn() };
  const dados = { query: vi.fn() };
  let uc: CatalogoUseCase;

  beforeEach(() => {
    for (const m of [...Object.values(catalogo), dados.query]) m.mockReset();
    dados.query.mockResolvedValue([]);
    uc = new CatalogoUseCase(catalogo as never, {} as never, {} as never, {} as never, {} as never, { topicPlaceUpsert: 't' } as never, dados as never);
  });

  const base = { id: ID, mediaCount: 0, latitude: -23.556, longitude: -46.69, addresses: [{ id: 'a1', line1: 'Rua X', neighborhood: 'Vila Madalena', postalCode: null, cityId: null }] };

  it('sem city_id e com coordenada: preenche cityId/cityName (e o endereço) pela cidade mais próxima', async () => {
    catalogo.lugar.mockResolvedValue({ ...base, cityId: null, cityName: null });
    catalogo.cidadeMaisProxima.mockResolvedValue(SP);
    const f = await uc.lugar(ID, 'pt-BR');
    expect(catalogo.cidadeMaisProxima).toHaveBeenCalledWith(-23.556, -46.69, 'pt-BR', 'Rua X, Vila Madalena');
    expect(f.cityId).toBe('c-sp');
    expect(f.cityName).toBe('São Paulo');
    expect(f.addresses[0].cityId).toBe('c-sp');
  });

  it('com city_id gravado não consulta a geografia', async () => {
    catalogo.lugar.mockResolvedValue({ ...base, cityId: 'c-rj', cityName: 'Rio de Janeiro' });
    const f = await uc.lugar(ID, 'pt-BR');
    expect(catalogo.cidadeMaisProxima).not.toHaveBeenCalled();
    expect(f.cityName).toBe('Rio de Janeiro');
  });

  it('sem coordenada, ou sem cidade perto, mantém null (sem inventar)', async () => {
    catalogo.lugar.mockResolvedValue({ ...base, latitude: null, longitude: null, cityId: null, cityName: null });
    expect((await uc.lugar(ID, 'pt-BR')).cityName).toBeNull();
    expect(catalogo.cidadeMaisProxima).not.toHaveBeenCalled();
    catalogo.lugar.mockResolvedValue({ ...base, cityId: null, cityName: null });
    catalogo.cidadeMaisProxima.mockResolvedValue(null);
    const f = await uc.lugar(ID, 'pt-BR');
    expect(f.cityId).toBeNull();
    expect(f.cityName).toBeNull();
  });

  it('falha na consulta da geografia não derruba a ficha', async () => {
    catalogo.lugar.mockResolvedValue({ ...base, cityId: null, cityName: null });
    catalogo.cidadeMaisProxima.mockRejectedValue(new Error('db'));
    expect((await uc.lugar(ID, 'pt-BR')).cityName).toBeNull();
  });

  it('KAN-179 (QA 11157): Praça Venâncio José Lisboa usa displayName de externalReferences quando endereço só tem bairro', async () => {
    const atualizar = vi.fn().mockResolvedValue(undefined);
    const ucComPersist = new CatalogoUseCase(
      { ...catalogo, atualizarCidadeSeVazia: atualizar } as never,
      {} as never, {} as never, {} as never, {} as never, { topicPlaceUpsert: 't' } as never, dados as never,
    );
    catalogo.lugar.mockResolvedValue({
      ...base,
      latitude: -23.5018,
      longitude: -46.5141,
      cityId: null,
      cityName: null,
      addresses: [{ id: 'a1', line1: null, neighborhood: 'Vila Buenos Aires', postalCode: null, cityId: null }],
      externalReferences: [{
        id: 'r1',
        provider: 'osm',
        externalId: 'way/123',
        externalUrl: null,
        providerMetadata: { displayName: 'Praça Venâncio José Lisboa, Vila Buenos Aires, Penha, São Paulo, Brasil' },
        lastSyncedAt: null,
      }],
    });
    catalogo.cidadeMaisProxima.mockResolvedValue(SP);
    const f = await ucComPersist.lugar(ID, 'pt-BR');
    expect(catalogo.cidadeMaisProxima).toHaveBeenCalledWith(
      -23.5018,
      -46.5141,
      'pt-BR',
      'Vila Buenos Aires, Praça Venâncio José Lisboa, Vila Buenos Aires, Penha, São Paulo, Brasil',
    );
    expect(f.cityId).toBe('c-sp');
    expect(f.cityName).toBe('São Paulo');
    expect(atualizar).toHaveBeenCalledWith(ID, 'c-sp');
  });
});
