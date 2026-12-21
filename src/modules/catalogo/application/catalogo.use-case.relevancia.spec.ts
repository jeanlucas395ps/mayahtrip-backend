import { describe, expect, it, vi } from 'vitest';
import { CatalogoUseCase } from './catalogo.use-case';
import { LugarBuscado } from '../domain/ports/catalogo.port';

function criarUc(opcoes?: {
  googleItems?: Array<{
    placeId: string;
    name: string;
    types: string[];
    primaryType?: string;
    rating?: number;
    userRatingsTotal?: number;
  }>;
  geoItems?: LugarBuscado[];
}) {
  const catalogo = {
    buscar: vi.fn().mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 50 }),
    lugar: vi.fn().mockResolvedValue(null),
    upsertDeOsm: vi.fn().mockResolvedValue(undefined),
    enfileirarUpsertOsm: vi.fn().mockResolvedValue(undefined),
    buscarEntidadesGeograficas: vi.fn().mockResolvedValue(opcoes?.geoItems ?? []),
  };
  const google = {
    nearby: vi.fn().mockResolvedValue({ items: [], total: 0, temMais: false }),
    textSearch: vi.fn().mockResolvedValue({
      items: (opcoes?.googleItems ?? []).map((g) => ({
        placeId: g.placeId,
        name: g.name,
        lat: -23.55,
        lng: -46.63,
        types: g.types,
        primaryType: g.primaryType ?? null,
        rating: g.rating ?? null,
        userRatingsTotal: g.userRatingsTotal ?? 0,
      })),
      total: opcoes?.googleItems?.length ?? 0,
      temMais: false,
    }),
  };
  const osm = { buscar: vi.fn().mockResolvedValue([]) };
  const cache = {
    ler: vi.fn().mockResolvedValue(null),
    gravar: vi.fn().mockResolvedValue(undefined),
    gravarPendente: vi.fn().mockResolvedValue(undefined),
  };
  const dados = { query: vi.fn().mockResolvedValue([]) };
  const uc = new CatalogoUseCase(
    catalogo as never,
    {} as never,
    google as never,
    osm as never,
    cache as never,
    { topicPlaceUpsert: 't' } as never,
    dados as never,
  );
  return { uc, catalogo, google };
}

describe('CatalogoUseCase.buscar — KAN-408 relevância hierárquica + geografia', () => {
  it('combina entidades geográficas + Google Places ordenando Estado > Cidade > Ponto turístico > Restaurante sem duplicar', async () => {
    const geoItems: LugarBuscado[] = [
      {
        id: 'geo-est-sp',
        slug: 'geo-estado-sp',
        name: 'São Paulo',
        cityId: null,
        cityName: 'Brasil',
        categories: [{ id: 'c-est', slug: 'estado', name: 'Estado', parentId: null }],
        categorySlug: 'outros',
        averageRating: null,
        totalReviews: 0,
        mediaCount: 0,
        coverMediaId: null,
        source: 'local',
        entityType: 'estado',
        entityTypeLabel: 'Estado',
      },
      {
        id: 'geo-cid-sp',
        slug: 'geo-cidade-sp',
        name: 'São Paulo',
        cityId: 'geo-cid-sp',
        cityName: 'Brasil',
        categories: [{ id: 'c-cid', slug: 'cidade', name: 'Cidade', parentId: null }],
        categorySlug: 'outros',
        averageRating: null,
        totalReviews: 0,
        mediaCount: 0,
        coverMediaId: null,
        source: 'local',
        entityType: 'cidade',
        entityTypeLabel: 'Cidade',
      },
    ];

    const { uc } = criarUc({
      geoItems,
      googleItems: [
        { placeId: 'gp-rest', name: 'Restaurante São Paulo', types: ['restaurant'], primaryType: 'restaurant', rating: 4.9, userRatingsTotal: 2000 },
        { placeId: 'gp-masp', name: 'Museu de Arte de São Paulo', types: ['museum', 'tourist_attraction'], primaryType: 'museum', rating: 4.8, userRatingsTotal: 45000 },
        // Cidade duplicada do Google deve ser deduplicada com a de geography
        { placeId: 'gp-cid-dup', name: 'São Paulo', types: ['locality', 'political'], primaryType: 'locality' },
      ],
    });

    const pagina = await uc.buscar('sao paulo', 'pt-BR', 1, 50, -23.55, -46.63);
    expect(pagina.items.map((i) => i.entityType)).toEqual([
      'estado',
      'cidade',
      'ponto_turistico',
      'experiencia_estabelecimento',
    ]);
    expect(pagina.items.map((i) => i.entityTypeLabel)).toEqual([
      'Estado',
      'Cidade',
      'Ponto turístico',
      'Restaurante',
    ]);
  });

  it('promove nome específico de estabelecimento acima da cidade (AC-O4)', async () => {
    const { uc } = criarUc({
      googleItems: [
        { placeId: 'gp-rio', name: 'Rio de Janeiro', types: ['locality', 'political'], primaryType: 'locality' },
        { placeId: 'gp-praia', name: 'Praia de Copacabana', types: ['beach', 'tourist_attraction'], primaryType: 'beach', rating: 4.8, userRatingsTotal: 50000 },
        { placeId: 'gp-hotel', name: 'Copacabana Palace', types: ['lodging'], primaryType: 'lodging', rating: 4.9, userRatingsTotal: 9000 },
      ],
    });

    const pagina = await uc.buscar('Copacabana Palace', 'pt-BR', 1, 50, -22.97, -43.18);
    expect(pagina.items[0].name).toBe('Copacabana Palace');
  });

  it('não injeta entidades geográficas quando há filtro de cidade (preserva KAN-371)', async () => {
    const { uc, catalogo } = criarUc({
      googleItems: [
        { placeId: 'gp-1', name: 'Torre Eiffel', types: ['tourist_attraction'], primaryType: 'tourist_attraction' },
      ],
    });

    await uc.buscar('Torre', 'pt-BR', 1, 50, 48.85, 2.35, null, 'Paris');
    expect(catalogo.buscarEntidadesGeograficas).not.toHaveBeenCalled();
  });

  it('retorna lista vazia sem erro quando nada é encontrado', async () => {
    const { uc } = criarUc({ googleItems: [], geoItems: [] });
    const pagina = await uc.buscar('termoinexistente12345', 'pt-BR', 1, 50, 0, 0);
    expect(pagina.items).toEqual([]);
    expect(pagina.total).toBe(0);
  });
});
