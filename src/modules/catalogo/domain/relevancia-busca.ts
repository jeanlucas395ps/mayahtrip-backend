import { IdiomaCatalogo, LugarBuscado } from './ports/catalogo.port';

/**
 * KAN-408 — Hierarquia obrigatória de relevância na pesquisa:
 * 1. País
 * 2. Estado / Região
 * 3. Cidade
 * 4. Ponto turístico
 * 5. Experiências e estabelecimentos (e fallback para tipo desconhecido no fim do tier 5)
 */
export type TipoEntidadeBusca =
  | 'pais'
  | 'estado'
  | 'cidade'
  | 'ponto_turistico'
  | 'experiencia_estabelecimento';

const TIER_POR_TIPO: Record<TipoEntidadeBusca, number> = {
  pais: 1,
  estado: 2,
  cidade: 3,
  ponto_turistico: 4,
  experiencia_estabelecimento: 5,
};

const SLUGS_PONTO_TURISTICO = new Set([
  'museu-e-arte',
  'monumento-e-historia',
  'igreja-e-religioso',
  'parque-e-natureza',
  'praia-e-mar',
  'mirante',
]);

const GOOGLE_TIPOS_PAIS = new Set(['country']);
const GOOGLE_TIPOS_ESTADO = new Set([
  'administrative_area_level_1',
  'administrative_area_level_2',
  'region',
]);
const GOOGLE_TIPOS_CIDADE = new Set([
  'locality',
  'postal_town',
  'colloquial_area',
  'sublocality',
  'sublocality_level_1',
]);
const GOOGLE_TIPOS_PONTO_TURISTICO = new Set([
  'tourist_attraction',
  'landmark',
  'historical_landmark',
  'cultural_landmark',
  'monument',
  'museum',
  'art_gallery',
  'church',
  'place_of_worship',
  'hindu_temple',
  'mosque',
  'synagogue',
  'park',
  'national_park',
  'natural_feature',
  'beach',
  'amusement_park',
  'zoo',
  'aquarium',
  'botanical_garden',
  'observation_deck',
  'scenic_spot',
]);

const STOPWORDS_ESPECIFICAS = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'o',
  'a',
  'os',
  'as',
  'the',
  'of',
  'and',
  'la',
  'el',
  'los',
  'las',
  'del',
  'restaurante',
  'hotel',
  'bar',
  'cafe',
  'pousada',
  'resort',
  'hostel',
  'loja',
  'mercado',
]);

/** Remove acentos/diacríticos, converte para minúsculas e normaliza espaços/pontuação. */
export function normalizarTermoBusca(texto: string | null | undefined): string {
  return (texto ?? String())
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function classificarTipoEntidadeBusca(entrada: {
  entityType?: TipoEntidadeBusca | null;
  googleTypes?: readonly string[] | null;
  primaryType?: string | null;
  categorySlug?: string | null;
}): { entityType: TipoEntidadeBusca; classificado: boolean } {
  if (entrada.entityType && entrada.entityType in TIER_POR_TIPO) {
    return { entityType: entrada.entityType, classificado: true };
  }

  const tipos = [
    ...(entrada.primaryType ? [entrada.primaryType] : []),
    ...(entrada.googleTypes ?? []),
  ].map((t) => t.trim().toLowerCase());

  // Prioridade: tipos geográficos explícitos vêm antes de POI genérico
  if (tipos.some((t) => GOOGLE_TIPOS_PAIS.has(t))) {
    return { entityType: 'pais', classificado: true };
  }
  if (tipos.some((t) => GOOGLE_TIPOS_ESTADO.has(t))) {
    return { entityType: 'estado', classificado: true };
  }
  if (tipos.some((t) => GOOGLE_TIPOS_CIDADE.has(t))) {
    return { entityType: 'cidade', classificado: true };
  }
  if (tipos.some((t) => GOOGLE_TIPOS_PONTO_TURISTICO.has(t))) {
    return { entityType: 'ponto_turistico', classificado: true };
  }

  const slug = (entrada.categorySlug ?? '').trim().toLowerCase();
  if (slug && SLUGS_PONTO_TURISTICO.has(slug)) {
    return { entityType: 'ponto_turistico', classificado: true };
  }
  if (slug && slug !== 'outros') {
    return { entityType: 'experiencia_estabelecimento', classificado: true };
  }
  if (tipos.length > 0) {
    return { entityType: 'experiencia_estabelecimento', classificado: true };
  }

  return { entityType: 'experiencia_estabelecimento', classificado: false };
}

export function rotuloTipoEntidadeBusca(
  tipo: TipoEntidadeBusca,
  idioma: IdiomaCatalogo = 'pt-BR',
  categoriaNome?: string | null,
  categorySlug?: string | null,
): string {
  const mapa: Record<Exclude<TipoEntidadeBusca, 'experiencia_estabelecimento'>, Record<IdiomaCatalogo, string>> = {
    pais: { 'pt-BR': 'País', en: 'Country', es: 'País' },
    estado: { 'pt-BR': 'Estado', en: 'State', es: 'Estado' },
    cidade: { 'pt-BR': 'Cidade', en: 'City', es: 'Ciudad' },
    ponto_turistico: { 'pt-BR': 'Ponto turístico', en: 'Tourist attraction', es: 'Punto turístico' },
  };
  if (tipo !== 'experiencia_estabelecimento') {
    return mapa[tipo][idioma] ?? mapa[tipo]['pt-BR'];
  }
  const slug = (categorySlug ?? '').trim().toLowerCase();
  const nome = (categoriaNome ?? '').trim();
  if (nome && slug && slug !== 'outros') {
    return nome;
  }
  return idioma === 'en' ? 'Experience' : idioma === 'es' ? 'Experiencia' : 'Experiência';
}

function tokensSignificativos(norm: string): string[] {
  const todos = norm.split(' ').filter(Boolean);
  const filtrados = todos.filter((t) => !STOPWORDS_ESPECIFICAS.has(t));
  return filtrados.length > 0 ? filtrados : todos;
}

/**
 * Avalia se um item de Tier 4/5 corresponde a um nome específico digitado pelo usuário
 * (match exato normalizado ou alta similaridade de tokens com nome específico).
 */
function escoreEspecifico(nomeNorm: string, queryNorm: string): number {
  if (!nomeNorm || !queryNorm) return 0;
  if (nomeNorm === queryNorm) return 1.0;

  const qTokens = tokensSignificativos(queryNorm);
  const nTokens = tokensSignificativos(nomeNorm);
  if (qTokens.length < 2 || nTokens.length === 0) return 0;

  // Todos os tokens significativos da busca precisam existir no nome do lugar (ou vice-versa)
  const todosDaQueryNoNome = qTokens.every((qt) => nTokens.some((nt) => nt === qt || nt.startsWith(qt)));
  if (todosDaQueryNoNome) {
    const cobertura = qTokens.length / Math.max(qTokens.length, nTokens.length);
    if (cobertura >= 0.65) return 0.8 + cobertura * 0.19;
  }

  const todosDoNomeNaQuery = nTokens.length >= 2 && nTokens.every((nt) => qTokens.includes(nt));
  if (todosDoNomeNaQuery) {
    const cobertura = nTokens.length / Math.max(qTokens.length, nTokens.length);
    if (cobertura >= 0.65) return 0.78 + cobertura * 0.19;
  }

  return 0;
}

function qualidadeMatch(nomeNorm: string, queryNorm: string): number {
  if (!queryNorm) return 3;
  if (nomeNorm === queryNorm) return 0; // match exato
  if (nomeNorm.startsWith(queryNorm)) return 1; // prefixo exato
  if (nomeNorm.includes(queryNorm)) return 2; // contém termo
  return 3;
}

function popularidadeDe(item: Pick<LugarBuscado, 'averageRating' | 'totalReviews'>): number {
  const nota = item.averageRating ?? 0;
  const reviews = Math.max(0, item.totalReviews ?? 0);
  return nota * Math.log10(reviews + 1) + reviews * 0.0001;
}

export interface ItemOrdenavelBusca extends LugarBuscado {
  /** Uso interno durante a ordenação; opcional para itens já classificados. */
  _classificado?: boolean;
}

/**
 * Ordena resultados da pesquisa de forma determinística conforme KAN-408:
 * - Promoção de nome específico (match exato / alta similaridade em Tier 4–5 quando não há match geográfico exato)
 * - Hierarquia: País (1) > Estado (2) > Cidade (3) > Ponto turístico (4) > Experiências/Estabelecimentos (5) > Desconhecido (5.5)
 * - Intra-tier: match exato > prefixo > contém > popularidade/rating > ordem alfabética
 */
export function ordenarPorRelevanciaBusca<T extends ItemOrdenavelBusca>(
  items: readonly T[],
  query: string,
): T[] {
  if (items.length <= 1) return [...items];

  const queryNorm = normalizarTermoBusca(query);

  const preparados = items.map((item) => {
    const classificacao = classificarTipoEntidadeBusca({
      entityType: item.entityType,
      categorySlug: item.categorySlug,
    });
    const classificado = item._classificado ?? classificacao.classificado;
    const tierBase = TIER_POR_TIPO[classificacao.entityType];
    const tierEfetivo = classificado ? tierBase : 5.5;
    const nomeNorm = normalizarTermoBusca(item.name);
    const matchRank = qualidadeMatch(nomeNorm, queryNorm);
    const especifico = tierBase >= 4 ? escoreEspecifico(nomeNorm, queryNorm) : 0;
    const popularidade = popularidadeDe(item);
    return { item, tierBase, tierEfetivo, nomeNorm, matchRank, especifico, popularidade };
  });

  // Se existe entidade geográfica (País/Estado/Cidade) com match exato para o termo,
  // a hierarquia geográfica prevalece sobre promoções de estabelecimentos com o mesmo nome.
  const temGeoExato =
    queryNorm.length > 0 &&
    preparados.some((p) => p.tierBase <= 3 && p.nomeNorm === queryNorm);

  preparados.sort((a, b) => {
    if (queryNorm.length > 0 && !temGeoExato) {
      const aPromovido = a.especifico >= 0.78 ? 0 : 1;
      const bPromovido = b.especifico >= 0.78 ? 0 : 1;
      if (aPromovido !== bPromovido) return aPromovido - bPromovido;
      if (aPromovido === 0 && bPromovido === 0) {
        // Entre promovidos: match exato primeiro, depois menor tier (Ponto turístico > Estabelecimento), depois maior similaridade
        const aExato = a.nomeNorm === queryNorm ? 0 : 1;
        const bExato = b.nomeNorm === queryNorm ? 0 : 1;
        if (aExato !== bExato) return aExato - bExato;
        if (a.tierBase !== b.tierBase) return a.tierBase - b.tierBase;
        if (Math.abs(b.especifico - a.especifico) > 0.001) return b.especifico - a.especifico;
      }
    }

    if (temGeoExato) {
      // KAN-408 (rework): entidade geográfica com match exato vence entidades de tier superior
      // com match parcial (ex.: cidade «Paris» antes de «Saint John Parish»). Entre exatos, a hierarquia se mantém.
      const aGeoExato = a.tierBase <= 3 && a.nomeNorm === queryNorm ? 0 : 1;
      const bGeoExato = b.tierBase <= 3 && b.nomeNorm === queryNorm ? 0 : 1;
      if (aGeoExato !== bGeoExato) return aGeoExato - bGeoExato;
    }

    if (a.tierEfetivo !== b.tierEfetivo) return a.tierEfetivo - b.tierEfetivo;
    if (a.matchRank !== b.matchRank) return a.matchRank - b.matchRank;
    if (Math.abs(b.popularidade - a.popularidade) > 0.0001) return b.popularidade - a.popularidade;
    const ratingDiff = (b.item.averageRating ?? 0) - (a.item.averageRating ?? 0);
    if (Math.abs(ratingDiff) > 0.0001) return ratingDiff;
    return a.nomeNorm.localeCompare(b.nomeNorm);
  });

  return preparados.map((p) => p.item);
}
