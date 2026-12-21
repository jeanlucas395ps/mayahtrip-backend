import { describe, expect, it } from 'vitest';
import {
  classificarTipoEntidadeBusca,
  normalizarTermoBusca,
  ordenarPorRelevanciaBusca,
  rotuloTipoEntidadeBusca,
  TipoEntidadeBusca,
} from './relevancia-busca';
import { LugarBuscado } from './ports/catalogo.port';

function item(
  id: string,
  name: string,
  entityType?: TipoEntidadeBusca,
  extra: Partial<LugarBuscado> & { _classificado?: boolean } = {},
): LugarBuscado & { _classificado?: boolean } {
  return {
    id,
    slug: id,
    name,
    cityId: null,
    cityName: null,
    categories: [],
    categorySlug: extra.categorySlug ?? null,
    averageRating: extra.averageRating ?? null,
    totalReviews: extra.totalReviews ?? 0,
    mediaCount: 0,
    coverMediaId: null,
    entityType,
    ...extra,
  };
}

describe('KAN-408 — Relevância hierárquica de pesquisa e promoção de nome específico', () => {
  it('normaliza acentos, caixa e pontuação', () => {
    expect(normalizarTermoBusca('São Paulo')).toBe('sao paulo');
    expect(normalizarTermoBusca('  A Casa do Porco! ')).toBe('a casa do porco');
  });

  it('AC-O1: busca por País ("Brasil") retorna País > Estado > Cidade > Ponto turístico > Estabelecimento', () => {
    const entrada = [
      item('rest', 'Restaurante Sabor Brasil', 'experiencia_estabelecimento', {
        categorySlug: 'restaurante',
        averageRating: 4.9,
        totalReviews: 5000,
      }),
      item('ponto', 'Parque Brasil', 'ponto_turistico', {
        categorySlug: 'parque-e-natureza',
        averageRating: 4.8,
        totalReviews: 2000,
      }),
      item('cid', 'Brasília', 'cidade'),
      item('est', 'Distrito Federal (Brasil)', 'estado'),
      item('pais', 'Brasil', 'pais'),
    ];

    const ordenado = ordenarPorRelevanciaBusca(entrada, 'Brasil');
    expect(ordenado.map((i) => i.id)).toEqual(['pais', 'est', 'cid', 'ponto', 'rest']);
  });

  it('AC-O2: busca ambígua sem acento ("sao paulo") retorna Estado > Cidade > Ponto turístico > Estabelecimento', () => {
    const entrada = [
      item('hotel', 'Hotel São Paulo Center', 'experiencia_estabelecimento', {
        categorySlug: 'outros',
        averageRating: 4.7,
        totalReviews: 1200,
      }),
      item('rest', 'Restaurante São Paulo', 'experiencia_estabelecimento', {
        categorySlug: 'restaurante',
        averageRating: 4.8,
        totalReviews: 3000,
      }),
      item('ponto', 'Museu de Arte de São Paulo', 'ponto_turistico', {
        categorySlug: 'museu-e-arte',
        averageRating: 4.9,
        totalReviews: 50000,
      }),
      item('cidade', 'São Paulo', 'cidade'),
      item('estado', 'São Paulo', 'estado'),
    ];

    const ordenado = ordenarPorRelevanciaBusca(entrada, 'sao paulo');
    expect(ordenado.map((i) => i.id)).toEqual(['estado', 'cidade', 'ponto', 'rest', 'hotel']);
  });

  it('AC-O3: "Paris" traz Cidade primeiro; "Torre Eiffel" traz Ponto turístico acima de restaurantes/tours', () => {
    const buscaParis = ordenarPorRelevanciaBusca(
      [
        item('cafe', 'Café de Paris', 'experiencia_estabelecimento', { categorySlug: 'cafe-e-doces', totalReviews: 900, averageRating: 4.6 }),
        item('ponto', 'Arco do Triunfo de Paris', 'ponto_turistico', { categorySlug: 'monumento-e-historia', totalReviews: 40000, averageRating: 4.8 }),
        item('cid', 'Paris', 'cidade'),
      ],
      'Paris',
    );
    expect(buscaParis.map((i) => i.id)).toEqual(['cid', 'ponto', 'cafe']);

    const buscaTorre = ordenarPorRelevanciaBusca(
      [
        item('tour', 'Tour Torre Eiffel VIP', 'experiencia_estabelecimento', { categorySlug: 'outros', totalReviews: 2000, averageRating: 4.9 }),
        item('rest', 'Restaurante Torre Eiffel', 'experiencia_estabelecimento', { categorySlug: 'restaurante', totalReviews: 1500, averageRating: 4.7 }),
        item('cid', 'Paris', 'cidade'),
        item('torre', 'Torre Eiffel', 'ponto_turistico', { categorySlug: 'monumento-e-historia', totalReviews: 120000, averageRating: 4.7 }),
      ],
      'Torre Eiffel',
    );
    expect(buscaTorre[0].id).toBe('torre');
    expect(buscaTorre.indexOf(buscaTorre.find((i) => i.id === 'torre')!)).toBeLessThan(
      buscaTorre.indexOf(buscaTorre.find((i) => i.id === 'rest')!),
    );
  });

  it('AC-O4: nome específico de estabelecimento/hotel ("Copacabana Palace" ou "A Casa do Porco") sobe para 1º lugar', () => {
    const buscaHotel = ordenarPorRelevanciaBusca(
      [
        item('cid', 'Rio de Janeiro', 'cidade'),
        item('praia', 'Praia de Copacabana', 'ponto_turistico', { categorySlug: 'praia-e-mar', totalReviews: 80000, averageRating: 4.8 }),
        item('hotel', 'Copacabana Palace', 'experiencia_estabelecimento', { categorySlug: 'outros', totalReviews: 9000, averageRating: 4.9 }),
      ],
      'Copacabana Palace',
    );
    expect(buscaHotel[0].id).toBe('hotel');

    const buscaRest = ordenarPorRelevanciaBusca(
      [
        item('cid', 'São Paulo', 'cidade'),
        item('rest', 'A Casa do Porco', 'experiencia_estabelecimento', { categorySlug: 'restaurante', totalReviews: 18000, averageRating: 4.7 }),
      ],
      'a casa do porco',
    );
    expect(buscaRest[0].id).toBe('rest');

    const buscaComPrefixo = ordenarPorRelevanciaBusca(
      [
        item('cid', 'São Paulo', 'cidade'),
        item('rest', 'A Figueira Rubaiyat', 'experiencia_estabelecimento', { categorySlug: 'restaurante', totalReviews: 12000, averageRating: 4.8 }),
      ],
      'Restaurante Figueira Rubaiyat',
    );
    expect(buscaComPrefixo[0].id).toBe('rest');
  });

  it('AC-O5: desempate intra-tier (prefixo > contém > popularidade > alfabética) e tipo desconhecido no fim do Tier 5', () => {
    const entrada = [
      item('desc', 'Zebra Sem Tipo', undefined, { _classificado: false, averageRating: 5.0, totalReviews: 99999 }),
      item('contem', 'Grande Bar Alpha', 'experiencia_estabelecimento', { categorySlug: 'bar-e-vida-noturna', averageRating: 4.9, totalReviews: 1000 }),
      item('pref-menor', 'Alpha Bistrô', 'experiencia_estabelecimento', { categorySlug: 'restaurante', averageRating: 4.5, totalReviews: 100 }),
      item('pref-maior', 'Alpha Grill', 'experiencia_estabelecimento', { categorySlug: 'restaurante', averageRating: 4.8, totalReviews: 500 }),
      item('pref-empate-b', 'Alpha Casa B', 'experiencia_estabelecimento', { categorySlug: 'restaurante', averageRating: 4.5, totalReviews: 100 }),
    ];

    const ordenado = ordenarPorRelevanciaBusca(entrada, 'alpha');
    expect(ordenado.map((i) => i.id)).toEqual([
      'pref-maior',
      'pref-menor',
      'pref-empate-b',
      'contem',
      'desc',
    ]);
  });

  it('classificação de Google types e rótulos em português (AC-D1)', () => {
    expect(classificarTipoEntidadeBusca({ googleTypes: ['country', 'political'] })).toEqual({ entityType: 'pais', classificado: true });
    expect(classificarTipoEntidadeBusca({ googleTypes: ['administrative_area_level_1'] })).toEqual({ entityType: 'estado', classificado: true });
    expect(classificarTipoEntidadeBusca({ googleTypes: ['locality', 'political'] })).toEqual({ entityType: 'cidade', classificado: true });
    expect(classificarTipoEntidadeBusca({ googleTypes: ['tourist_attraction'] })).toEqual({ entityType: 'ponto_turistico', classificado: true });
    expect(classificarTipoEntidadeBusca({ googleTypes: ['restaurant'], categorySlug: 'restaurante' })).toEqual({ entityType: 'experiencia_estabelecimento', classificado: true });
    expect(classificarTipoEntidadeBusca({})).toEqual({ entityType: 'experiencia_estabelecimento', classificado: false });

    expect(rotuloTipoEntidadeBusca('pais', 'pt-BR')).toBe('País');
    expect(rotuloTipoEntidadeBusca('estado', 'pt-BR')).toBe('Estado');
    expect(rotuloTipoEntidadeBusca('cidade', 'pt-BR')).toBe('Cidade');
    expect(rotuloTipoEntidadeBusca('ponto_turistico', 'pt-BR')).toBe('Ponto turístico');
    expect(rotuloTipoEntidadeBusca('experiencia_estabelecimento', 'pt-BR', 'Restaurante', 'restaurante')).toBe('Restaurante');
    expect(rotuloTipoEntidadeBusca('experiencia_estabelecimento', 'pt-BR', 'Outros e não identificados', 'outros')).toBe('Experiência');
  });

  it('regressão rework AC-O3: cidade «Paris» (match exato) vence paróquias «... Parish» (estado com match parcial)', () => {
    const parishes = ['Saint John', 'Saint Mary', 'Saint Paul', 'Saint Peter', 'Saint Philip'].map((n, i) =>
      item('par' + i, n + ' Parish', 'estado', { _classificado: true }),
    );
    const out = ordenarPorRelevanciaBusca(
      [...parishes, item('rest', 'Restaurante Paris', 'experiencia_estabelecimento', { _classificado: true }), item('paris', 'Paris', 'cidade', { _classificado: true })],
      'Paris',
    );
    expect(out[0].id).toBe('paris');
    expect(out.slice(1, 6).map((x) => x.entityType)).toEqual(Array(5).fill('estado'));
    expect(out[6].id).toBe('rest');
  });

  it('regressão rework: «São Paulo» estado e cidade ambos exatos mantêm Estado antes de Cidade; «Brasil» país primeiro', () => {
    const sp = ordenarPorRelevanciaBusca(
      [item('c', 'São Paulo', 'cidade', { _classificado: true }), item('x', 'Estado de São Paulo Norte', 'estado', { _classificado: true }), item('e', 'São Paulo', 'estado', { _classificado: true })],
      'sao paulo',
    );
    expect(sp.map((x) => x.id)).toEqual(['e', 'c', 'x']);
    const br = ordenarPorRelevanciaBusca(
      [item('ci', 'Brasilia', 'cidade', { _classificado: true }), item('br', 'Brasil', 'pais', { _classificado: true })],
      'Brasil',
    );
    expect(br[0].id).toBe('br');
  });
});
