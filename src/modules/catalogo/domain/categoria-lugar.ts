import { createHash } from 'node:crypto';

/** As 11 categorias de lugar (DESIGN.md Imagery / BUSINESS/07-busca). */
export const CATEGORIAS_LUGAR = [
  {
    slug: 'restaurante',
    nomes: { 'pt-BR': 'Restaurante', en: 'Restaurant', es: 'Restaurante' },
    corInicial: '#D2553A',
    corFinal: '#9E3720',
    icone: 'utensils',
  },
  {
    slug: 'cafe-e-doces',
    nomes: { 'pt-BR': 'Café e doces', en: 'Café & sweets', es: 'Café y dulces' },
    corInicial: '#B9773F',
    corFinal: '#86501F',
    icone: 'coffee',
  },
  {
    slug: 'bar-e-vida-noturna',
    nomes: { 'pt-BR': 'Bar e vida noturna', en: 'Bar & nightlife', es: 'Bar y vida nocturna' },
    corInicial: '#4A3BB0',
    corFinal: '#241A70',
    icone: 'cocktail',
  },
  {
    slug: 'museu-e-arte',
    nomes: { 'pt-BR': 'Museu e arte', en: 'Museum & art', es: 'Museo y arte' },
    corInicial: '#7B5CD6',
    corFinal: '#4E35A3',
    icone: 'landmark',
  },
  {
    slug: 'monumento-e-historia',
    nomes: { 'pt-BR': 'Monumento e história', en: 'Monument & history', es: 'Monumento e historia' },
    corInicial: '#A07A3C',
    corFinal: '#6E5222',
    icone: 'castle',
  },
  {
    slug: 'igreja-e-religioso',
    nomes: { 'pt-BR': 'Igreja e religioso', en: 'Church & religious', es: 'Iglesia y religioso' },
    corInicial: '#8E5C9E',
    corFinal: '#5E3A6E',
    icone: 'church',
  },
  {
    slug: 'parque-e-natureza',
    nomes: { 'pt-BR': 'Parque e natureza', en: 'Park & nature', es: 'Parque y naturaleza' },
    corInicial: '#3F9460',
    corFinal: '#25653E',
    icone: 'tree',
  },
  {
    slug: 'praia-e-mar',
    nomes: { 'pt-BR': 'Praia e mar', en: 'Beach & sea', es: 'Playa y mar' },
    corInicial: '#2C8DC4',
    corFinal: '#1A5F8C',
    icone: 'waves',
  },
  {
    slug: 'mirante',
    nomes: { 'pt-BR': 'Mirante', en: 'Viewpoint', es: 'Mirador' },
    corInicial: '#E08B2C',
    corFinal: '#B0601A',
    icone: 'mountain',
  },
  {
    slug: 'compras-e-mercado',
    nomes: { 'pt-BR': 'Compras e mercado', en: 'Shopping & market', es: 'Compras y mercado' },
    corInicial: '#CF4A86',
    corFinal: '#962B5C',
    icone: 'shop',
  },
  {
    slug: 'outros',
    nomes: {
      'pt-BR': 'Outros e não identificados',
      en: 'Other / unidentified',
      es: 'Otros / no identificados',
    },
    corInicial: '#8E8AA6',
    corFinal: '#5E5A78',
    icone: 'pin',
  },
] as const;

export type SlugCategoriaLugar = (typeof CATEGORIAS_LUGAR)[number]['slug'];

export function idEstavelCategoria(slug: string): string {
  const h = createHash('sha1').update(`mayahtrip:place-category:${slug}`).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = h.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function idEstavelOsm(osmType: string, osmId: string | number): string {
  const h = createHash('sha1').update(`mayahtrip:osm:${osmType}:${osmId}`).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = h.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** UUID estável a partir do `place_id` do Google Places. */
export function idEstavelGoogle(placeId: string): string {
  const h = createHash('sha1').update(`mayahtrip:google_places:${placeId}`).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = h.subarray(0, 16).toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const TIPOS_GENERICOS = new Set([
  'point_of_interest',
  'establishment',
  'premise',
  'geocode',
  'political',
  'locality',
  'route',
  'street_address',
]);

function temTipo(tipos: Set<string>, lista: string[]): boolean {
  return lista.some((tipo) => tipos.has(tipo));
}

/**
 * Mapeia `types[]` do Google Places → slug MayahTrip.
 * `primaryType` entra no conjunto. Mercado, atração e monumento ganham de
 * restaurante quando o lugar é misto.
 */
export function slugDeTypesGoogle(
  types: string[] | undefined,
  primaryType?: string | null,
): SlugCategoriaLugar {
  const t = new Set((types ?? []).map((x) => x.toLowerCase()));
  const primario = (primaryType ?? '').trim().toLowerCase();
  if (primario && !TIPOS_GENERICOS.has(primario)) t.add(primario);
  if (temTipo(t, ['market', 'shopping_mall', 'department_store', 'store', 'supermarket', 'grocery_store', 'farmers_market', 'flea_market', 'book_store'])) {
    return 'compras-e-mercado';
  }
  if (t.has('observation_deck')) return 'mirante';
  if (temTipo(t, ['tourist_attraction', 'historical_landmark', 'landmark', 'city_hall'])) {
    return 'monumento-e-historia';
  }
  if (temTipo(t, ['museum', 'art_gallery', 'performing_arts_theater'])) return 'museu-e-arte';
  if (temTipo(t, ['church', 'place_of_worship', 'hindu_temple', 'mosque', 'synagogue'])) {
    return 'igreja-e-religioso';
  }
  if (temTipo(t, ['park', 'campground', 'zoo', 'aquarium', 'hiking_area', 'national_park', 'botanical_garden', 'amusement_park'])) {
    return 'parque-e-natureza';
  }
  if (t.has('beach')) return 'praia-e-mar';
  if (temTipo(t, ['bar', 'night_club', 'liquor_store'])) return 'bar-e-vida-noturna';
  if (temTipo(t, ['cafe', 'bakery', 'dessert_shop'])) return 'cafe-e-doces';
  if (temTipo(t, ['restaurant', 'meal_takeaway', 'meal_delivery', 'food'])) return 'restaurante';
  return 'outros';
}

/** Sem avaliações o catálogo não devolve 0. */
export function avaliacaoDoGoogle(
  rating: unknown,
  total: unknown,
): { rating: number | null; userRatingsTotal: number | null } {
  const nota = typeof rating === 'number' && rating > 0 ? rating : null;
  const quantidade = typeof total === 'number' && total > 0 ? Math.round(total) : null;
  if (nota == null || quantidade == null) return { rating: null, userRatingsTotal: null };
  return { rating: nota, userRatingsTotal: quantidade };
}

/** Mapeia class/type do Nominatim → slug MayahTrip. Sem match → outros. */
export function slugDeTagsOsm(classe: string | undefined, tipo: string | undefined): SlugCategoriaLugar {
  const c = (classe ?? '').toLowerCase();
  const t = (tipo ?? '').toLowerCase();
  const chave = `${c}:${t}`;

  const restaurante = new Set([
    'amenity:restaurant',
    'amenity:fast_food',
    'amenity:food_court',
    'amenity:biergarten',
    'cuisine:*',
  ]);
  if (restaurante.has(chave) || t.includes('restaurant') || t.includes('pizza')) return 'restaurante';

  if (
    ['amenity:cafe', 'amenity:bakery', 'amenity:ice_cream', 'shop:bakery', 'shop:pastry', 'shop:confectionery'].includes(
      chave,
    )
  ) {
    return 'cafe-e-doces';
  }

  if (['amenity:bar', 'amenity:pub', 'amenity:nightclub', 'amenity:biergarten'].includes(chave)) {
    return 'bar-e-vida-noturna';
  }

  if (['tourism:museum', 'tourism:gallery', 'tourism:arts_centre'].includes(chave)) return 'museu-e-arte';

  if (
    c === 'historic' ||
    [
      'tourism:attraction',
      'tourism:artwork',
      'historic:monument',
      'historic:castle',
      'historic:ruins',
      'historic:memorial',
      'building:amphitheatre',
      'building:castle',
      'building:fort',
      'building:ruins',
      'historic:building',
      'historic:fort',
    ].includes(chave) ||
    t === 'castle' ||
    t === 'fort' ||
    t === 'monument' ||
    t === 'amphitheatre'
  ) {
    return 'monumento-e-historia';
  }

  if (
    ['amenity:place_of_worship', 'building:church', 'building:cathedral', 'building:chapel', 'building:monastery'].includes(
      chave,
    ) ||
    t === 'church' ||
    t === 'cathedral'
  ) {
    return 'igreja-e-religioso';
  }

  if (
    ['leisure:park', 'leisure:garden', 'leisure:nature_reserve', 'natural:wood', 'natural:forest', 'tourism:picnic_site'].includes(
      chave,
    )
  ) {
    return 'parque-e-natureza';
  }

  if (['natural:beach', 'leisure:beach_resort', 'leisure:swimming_area'].includes(chave) || t === 'beach') {
    return 'praia-e-mar';
  }

  if (chave === 'tourism:viewpoint' || t === 'viewpoint') return 'mirante';

  if (c === 'shop' || ['amenity:marketplace', 'amenity:mall'].includes(chave)) return 'compras-e-mercado';

  return 'outros';
}

export function categoriaPorSlug(slug: string | null | undefined): (typeof CATEGORIAS_LUGAR)[number] {
  return CATEGORIAS_LUGAR.find((c) => c.slug === slug) ?? CATEGORIAS_LUGAR[CATEGORIAS_LUGAR.length - 1];
}
