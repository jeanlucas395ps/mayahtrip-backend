import { describe, expect, it } from 'vitest';
import {
  CATEGORIAS_LUGAR,
  categoriaPorSlug,
  idEstavelCategoria,
  idEstavelGoogle,
  idEstavelOsm,
  avaliacaoDoGoogle,
  slugDeTagsOsm,
  slugDeTypesGoogle,
} from './categoria-lugar';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('categoria-lugar', () => {
  it('gera UUIDs estáveis e distintos por origem', () => {
    expect(idEstavelCategoria('restaurante')).toMatch(UUID);
    expect(idEstavelCategoria('restaurante')).toBe(idEstavelCategoria('restaurante'));
    expect(idEstavelOsm('node', 1)).toMatch(UUID);
    expect(idEstavelOsm('node', 1)).not.toBe(idEstavelOsm('way', 1));
    expect(idEstavelGoogle('abc')).toMatch(UUID);
    expect(idEstavelGoogle('abc')).not.toBe(idEstavelCategoria('abc'));
  });

  it.each([
    [['restaurant'], 'restaurante'],
    [['meal_takeaway'], 'restaurante'],
    [['cafe'], 'cafe-e-doces'],
    [['bakery'], 'cafe-e-doces'],
    [['bar'], 'bar-e-vida-noturna'],
    [['museum'], 'museu-e-arte'],
    [['tourist_attraction'], 'monumento-e-historia'],
    [['church'], 'igreja-e-religioso'],
    [['mosque'], 'igreja-e-religioso'],
    [['park'], 'parque-e-natureza'],
    [['beach'], 'praia-e-mar'],
    [['store'], 'compras-e-mercado'],
    [['book_store'], 'compras-e-mercado'],
    [['supermarket'], 'compras-e-mercado'],
    [['observation_deck'], 'mirante'],
    [['train_station'], 'outros'],
    [['lodging'], 'outros'],
    [undefined, 'outros'],
    [['RESTAURANT'], 'restaurante'],
  ])('mapeia types do Google %j para %s', (types, esperado) => {
    expect(slugDeTypesGoogle(types as string[] | undefined)).toBe(esperado);
  });

  it.each([
    [['restaurant', 'market'], undefined, 'compras-e-mercado'],
    [['restaurant', 'tourist_attraction'], undefined, 'monumento-e-historia'],
    [['restaurant', 'historical_landmark'], undefined, 'monumento-e-historia'],
    [['restaurant', 'bar'], undefined, 'bar-e-vida-noturna'],
    [['food', 'point_of_interest'], 'restaurant', 'restaurante'],
    [['restaurant'], 'market', 'compras-e-mercado'],
    [['restaurant', 'cafe'], undefined, 'cafe-e-doces'],
    [['museum', 'restaurant'], undefined, 'museu-e-arte'],
    [['park', 'restaurant'], undefined, 'parque-e-natureza'],
    [['store'], 'restaurant', 'compras-e-mercado'],
  ])('lugar misto %j primary %s vira %s', (types, primary, esperado) => {
    expect(slugDeTypesGoogle(types, primary)).toBe(esperado);
  });

  it('não devolve nota 0 quando não há avaliações', () => {
    expect(avaliacaoDoGoogle(0, 0)).toEqual({ rating: null, userRatingsTotal: null });
    expect(avaliacaoDoGoogle(4, 0)).toEqual({ rating: null, userRatingsTotal: null });
    expect(avaliacaoDoGoogle(undefined, undefined)).toEqual({ rating: null, userRatingsTotal: null });
    expect(avaliacaoDoGoogle(4.2, 12)).toEqual({ rating: 4.2, userRatingsTotal: 12 });
  });

  it.each([
    ['amenity', 'restaurant', 'restaurante'],
    ['amenity', 'fast_food', 'restaurante'],
    ['x', 'pizzaria', 'restaurante'],
    ['amenity', 'cafe', 'cafe-e-doces'],
    ['shop', 'pastry', 'cafe-e-doces'],
    ['amenity', 'pub', 'bar-e-vida-noturna'],
    ['tourism', 'museum', 'museu-e-arte'],
    ['historic', 'x', 'monumento-e-historia'],
    ['tourism', 'attraction', 'monumento-e-historia'],
    ['x', 'castle', 'monumento-e-historia'],
    ['amenity', 'place_of_worship', 'igreja-e-religioso'],
    ['x', 'cathedral', 'igreja-e-religioso'],
    ['leisure', 'park', 'parque-e-natureza'],
    ['natural', 'beach', 'praia-e-mar'],
    ['x', 'beach', 'praia-e-mar'],
    ['tourism', 'viewpoint', 'mirante'],
    ['shop', 'clothes', 'compras-e-mercado'],
    ['amenity', 'marketplace', 'compras-e-mercado'],
    ['foo', 'bar', 'outros'],
    [undefined, undefined, 'outros'],
  ])('mapeia tags OSM %s:%s para %s', (classe, tipo, esperado) => {
    expect(slugDeTagsOsm(classe, tipo)).toBe(esperado);
  });

  it('resolve categoria por slug com fallback para a última', () => {
    expect(categoriaPorSlug('mirante').slug).toBe('mirante');
    expect(categoriaPorSlug('nao-existe')).toBe(CATEGORIAS_LUGAR[CATEGORIAS_LUGAR.length - 1]);
    expect(categoriaPorSlug(null)).toBe(CATEGORIAS_LUGAR[CATEGORIAS_LUGAR.length - 1]);
  });
});
