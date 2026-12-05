import { CATEGORIAS_LUGAR } from '../../catalogo/domain/categoria-lugar';

/** Locale oficial da API (pt-BR, en, es). */
type Locale = 'pt-BR' | 'en' | 'es';

const SLUGS_OFICIAIS = new Set<string>(CATEGORIAS_LUGAR.map((c) => c.slug));

/** Mesmos aliases do catálogo (GET /catalog/places/{id}). */
const ALIAS_SLUG: Record<string, string> = {
  'ponto-turistico': 'monumento-e-historia',
  tourism: 'monumento-e-historia',
  attraction: 'monumento-e-historia',
};

export interface ResumoLugarNoFeed {
  averageRating: number | null;
  totalReviews: number;
  categorySlug: string | null;
  categoryName: string | null;
}

/**
 * KAN-164: nota e categoria do lugar no cartão do feed, iguais às do catálogo.
 * Sem avaliações → averageRating null; sem categoria → categorySlug/categoryName null
 * (o app omite em vez de mostrar «★ 0 · Outros»).
 */
export function resumoLugarNoFeed(
  linha: { average_rating: string | number | null; total_reviews: string | number | null; category_slugs: string[] | null },
  locale: Locale,
): ResumoLugarNoFeed {
  const total = Number(linha.total_reviews ?? 0) || 0;
  const media = linha.average_rating === null || linha.average_rating === undefined ? NaN : Number(linha.average_rating);
  const averageRating = total > 0 && Number.isFinite(media) && media > 0 ? Math.round(media * 10) / 10 : null;
  const slugs = (linha.category_slugs ?? []).filter((s): s is string => typeof s === 'string' && s.length > 0);
  let categorySlug: string | null = slugs.find((s) => SLUGS_OFICIAIS.has(s)) ?? null;
  if (!categorySlug) categorySlug = slugs.map((s) => ALIAS_SLUG[s]).find((s) => !!s) ?? null;
  if (!categorySlug && slugs.length > 0) categorySlug = 'outros';
  const categoria = categorySlug ? CATEGORIAS_LUGAR.find((c) => c.slug === categorySlug) : undefined;
  return {
    averageRating,
    totalReviews: total,
    categorySlug,
    categoryName: categoria ? (categoria.nomes as Record<Locale, string>)[locale] ?? categoria.nomes['pt-BR'] : null,
  };
}
