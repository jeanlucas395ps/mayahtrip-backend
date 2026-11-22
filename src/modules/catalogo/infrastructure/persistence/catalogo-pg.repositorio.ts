import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  BuscaLugaresOpcoes,
  CatalogoRepositorio,
  CategoriaLida,
  EnderecoLido,
  HorarioLido,
  IdiomaCatalogo,
  LugarBuscado,
  LugarLido,
  DicaLida,
  MidiaLida,
  PaginaDeLugares,
  PrecoLido,
  ReferenciaLida,
  ResumoLido,
  VisitaLida,
} from '../../domain/ports/catalogo.port';

const LIMITE_DICAS = 20;

@Injectable()
export class CatalogoPgRepositorio implements CatalogoRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async buscar(opcoes: BuscaLugaresOpcoes): Promise<PaginaDeLugares> {
    const { texto, idioma, page, pageSize, lat, lng } = opcoes;
    const offset = (page - 1) * pageSize;
    const temBusca = texto.length > 0;
    // Listagem: $1 idioma, $2 lat, $3 lng, [$4 q], limit, offset
    const qList = temBusca ? '$4' : null;
    const limitParam = temBusca ? '$5' : '$4';
    const offsetParam = temBusca ? '$6' : '$5';
    const filtroTexto = (qPlaceholder: string) =>
      temBusca
        ? `AND (
             p.name ILIKE ${qPlaceholder} ESCAPE '\\'
             OR COALESCE(t.name, '') ILIKE ${qPlaceholder} ESCAPE '\\'
             OR c.name ILIKE ${qPlaceholder} ESCAPE '\\'
             OR COALESCE(tc.translated_name, '') ILIKE ${qPlaceholder} ESCAPE '\\'
             OR EXISTS (
               SELECT 1 FROM catalog.place_addresses e
               WHERE e.place_id = p.id
                 AND (
                   COALESCE(e.neighborhood, '') ILIKE ${qPlaceholder} ESCAPE '\\'
                   OR COALESCE(e.line1, '') ILIKE ${qPlaceholder} ESCAPE '\\'
                 )
             )
             OR EXISTS (
               SELECT 1
               FROM catalog.place_category_relations r
               JOIN catalog.place_categories cat ON cat.id = r.category_id
               LEFT JOIN catalog.place_category_translations ct
                 ON ct.category_id = cat.id AND ct.locale = $1
               WHERE r.place_id = p.id
                 AND COALESCE(ct.name, cat.slug) ILIKE ${qPlaceholder} ESCAPE '\\'
             )
           )`
        : '';

    const distanciaSql = `
      CASE
        WHEN p.latitude IS NULL OR p.longitude IS NULL THEN 999999::float
        ELSE (
          6371 * acos(LEAST(1.0, GREATEST(-1.0,
            cos(radians($2)) * cos(radians(p.latitude::float))
              * cos(radians(p.longitude::float) - radians($3))
            + sin(radians($2)) * sin(radians(p.latitude::float))
          )))
        )
      END
    `;

    const [contagem] = await this.dados.query<{ total: string }[]>(
      `SELECT COUNT(*)::int AS total
       FROM catalog.places p
       LEFT JOIN catalog.place_translations t ON t.place_id = p.id AND t.locale = $1
       LEFT JOIN geography.cities c ON c.id = p.city_id
       LEFT JOIN geography.geographic_translations tc
         ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $1
       WHERE p.status = 'active' ${filtroTexto('$2')}`,
      temBusca ? [idioma, comoBusca(texto)] : [idioma],
    );

    const listParams = temBusca
      ? [idioma, lat, lng, comoBusca(texto), pageSize, offset]
      : [idioma, lat, lng, pageSize, offset];

    const ordenacao = temBusca
      ? `ORDER BY distance_km ASC, COALESCE(total_reviews, 0) DESC, name ASC, id ASC`
      : `ORDER BY
           CASE WHEN id IN (SELECT id FROM top5) THEN 0 ELSE 1 END,
           CASE WHEN id IN (SELECT id FROM top5) THEN relevance_score ELSE NULL END DESC NULLS LAST,
           distance_km ASC,
           name ASC,
           id ASC`;

    const cteTopo = temBusca
      ? ''
      : `,
       top5 AS (
         SELECT id
         FROM base
         WHERE distance_km <= 3
         ORDER BY
           CASE WHEN is_relevant THEN 0 ELSE 1 END,
           relevant_sort ASC,
           relevance_score DESC,
           distance_km ASC
         LIMIT 5
       )`;

    const linhas = await this.dados.query<(LinhaLugar & { distance_km: string; total_reviews: string | null })[]>(
      `WITH base AS (
         SELECT p.id, p.slug,
                COALESCE(t.name, p.name) AS name,
                COALESCE(t.description, p.description) AS description,
                p.latitude, p.longitude, p.website_url, p.phone,
                c.id AS city_id,
                COALESCE(tc.translated_name, c.name) AS city_name,
                (${distanciaSql}) AS distance_km,
                COALESCE(rs.total_reviews, 0) AS total_reviews,
                COALESCE(posts.cnt, 0) AS posts_count,
                (rp.place_id IS NOT NULL) AS is_relevant,
                COALESCE(rp.sort_order, 2147483647) AS relevant_sort,
                (COALESCE(rs.total_reviews, 0) + COALESCE(posts.cnt, 0) * 3
                  + CASE WHEN rp.place_id IS NOT NULL THEN 1000 ELSE 0 END) AS relevance_score
         FROM catalog.places p
         LEFT JOIN catalog.place_translations t ON t.place_id = p.id AND t.locale = $1
         LEFT JOIN geography.cities c ON c.id = p.city_id
         LEFT JOIN geography.geographic_translations tc
           ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $1
         LEFT JOIN catalog.place_ratings_summary rs ON rs.place_id = p.id
         LEFT JOIN catalog.relevant_places rp ON rp.place_id = p.id
         LEFT JOIN (
           SELECT place_id, COUNT(*)::int AS cnt
           FROM community.post_places
           GROUP BY place_id
         ) posts ON posts.place_id = p.id
         WHERE p.status = 'active'
           ${filtroTexto(qList ?? "''")}
       )${cteTopo}
       SELECT id, slug, name, description, latitude, longitude, website_url, phone, city_id, city_name,
              distance_km, total_reviews
       FROM base
       ${ordenacao}
       LIMIT ${limitParam} OFFSET ${offsetParam}`,
      listParams,
    );

    const ids = linhas.map((linha) => linha.id);
    const [categorias, resumos, midias] = await Promise.all([
      this.categorias(ids, idioma),
      this.resumos(ids),
      this.contagemMidias(ids),
    ]);
    return {
      items: linhas.map((linha) => {
        const item = paraBusca(linha, categorias.get(linha.id) ?? [], resumos.get(linha.id), midias.get(linha.id));
        const dist = Number(linha.distance_km);
        return {
          ...item,
          distanceKm: Number.isFinite(dist) && dist < 900000 ? Math.round(dist * 10) / 10 : null,
        };
      }),
      total: Number(contagem?.total ?? 0),
      page,
      pageSize,
    };
  }

  async lugar(id: string, idioma: IdiomaCatalogo): Promise<LugarLido | null> {
    const linhas = await this.dados.query<LinhaLugar[]>(`${baseLugar} WHERE p.id = $2 AND p.status = 'active'`, [idioma, id]);
    const linha = linhas[0];
    if (!linha) return null;
    const [categorias, resumos, addresses, openingHours, prices, visitInformation, media, externalReferences, communityTips] = await Promise.all([
      this.categorias([linha.id], idioma),
      this.resumos([linha.id]),
      this.enderecos(linha.id),
      this.horarios(linha.id),
      this.precos(linha.id),
      this.visitas(linha.id),
      this.midias(linha.id),
      this.referencias(linha.id),
      this.dicas(linha.id),
    ]);
    return {
      ...paraBusca(linha, categorias.get(linha.id) ?? [], resumos.get(linha.id), {
        count: media.length,
        coverId: media[0]?.id ?? null,
      }),
      description: linha.description,
      latitude: numero(linha.latitude),
      longitude: numero(linha.longitude),
      websiteUrl: linha.website_url,
      phone: linha.phone,
      addresses,
      openingHours,
      prices,
      visitInformation,
      media,
      externalReferences,
      communityTips,
    };
  }

  async chaveDeMidia(lugarId: string, midiaId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ storage_key: string }[]>(
      `SELECT m.storage_key
       FROM catalog.place_media m
       JOIN catalog.places p ON p.id = m.place_id
       WHERE p.id = $1 AND p.status = 'active' AND m.id = $2 AND m.storage_key IS NOT NULL`,
      [lugarId, midiaId],
    );
    return linhas[0]?.storage_key ?? null;
  }

  private async enderecos(lugarId: string): Promise<EnderecoLido[]> {
    const linhas = await this.dados.query<LinhaEndereco[]>(
      `SELECT id, line1, neighborhood, postal_code, city_id
       FROM catalog.place_addresses WHERE place_id = $1 ORDER BY id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      line1: linha.line1,
      neighborhood: linha.neighborhood,
      postalCode: linha.postal_code,
      cityId: linha.city_id,
    }));
  }

  private async horarios(lugarId: string): Promise<HorarioLido[]> {
    const linhas = await this.dados.query<LinhaHorario[]>(
      `SELECT id, weekday, opening_time, closing_time, is_closed
       FROM catalog.place_opening_hours WHERE place_id = $1 ORDER BY weekday, opening_time NULLS LAST, id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      weekday: Number(linha.weekday),
      openingTime: linha.opening_time,
      closingTime: linha.closing_time,
      isClosed: linha.is_closed,
    }));
  }

  private async precos(lugarId: string): Promise<PrecoLido[]> {
    const linhas = await this.dados.query<LinhaPreco[]>(
      `SELECT id, currency, price_level, minimum_price, maximum_price
       FROM catalog.place_price_information WHERE place_id = $1 ORDER BY id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      currency: moeda(linha.currency),
      priceLevel: inteiro(linha.price_level),
      minimumPrice: numero(linha.minimum_price),
      maximumPrice: numero(linha.maximum_price),
    }));
  }

  private async visitas(lugarId: string): Promise<VisitaLida[]> {
    const linhas = await this.dados.query<LinhaVisita[]>(
      `SELECT id, recommended_duration_minutes, best_time_to_visit, accessibility_information
       FROM catalog.place_visit_information WHERE place_id = $1 ORDER BY id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      recommendedDurationMinutes: inteiro(linha.recommended_duration_minutes),
      bestTimeToVisit: linha.best_time_to_visit,
      accessibilityInformation: linha.accessibility_information,
    }));
  }

  private async midias(lugarId: string): Promise<MidiaLida[]> {
    const linhas = await this.dados.query<LinhaMidia[]>(
      `SELECT id, media_type, attribution, sort_order
       FROM catalog.place_media
       WHERE place_id = $1 AND storage_key IS NOT NULL
       ORDER BY sort_order NULLS LAST, id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      mediaType: linha.media_type,
      attribution: linha.attribution,
      sortOrder: inteiro(linha.sort_order),
    }));
  }

  private async referencias(lugarId: string): Promise<ReferenciaLida[]> {
    const linhas = await this.dados.query<LinhaReferencia[]>(
      `SELECT id, provider, external_id, external_url, provider_metadata, last_synced_at
       FROM catalog.place_external_references WHERE place_id = $1 ORDER BY id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      provider: linha.provider,
      externalId: linha.external_id,
      externalUrl: linha.external_url,
      providerMetadata: objeto(linha.provider_metadata),
      lastSyncedAt: instante(linha.last_synced_at),
    }));
  }

  private async categorias(ids: string[], idioma: IdiomaCatalogo): Promise<Map<string, CategoriaLida[]>> {
    const mapa = new Map<string, CategoriaLida[]>();
    if (ids.length === 0) return mapa;
    const linhas = await this.dados.query<LinhaCategoria[]>(
      `SELECT r.place_id, cat.id, cat.slug, cat.parent_id,
              COALESCE(ct.name, cat.slug) AS name
       FROM catalog.place_category_relations r
       JOIN catalog.place_categories cat ON cat.id = r.category_id
       LEFT JOIN catalog.place_category_translations ct
         ON ct.category_id = cat.id AND ct.locale = $1
       WHERE r.place_id = ANY($2::uuid[])
       ORDER BY COALESCE(ct.name, cat.slug), cat.id`,
      [idioma, ids],
    );
    for (const linha of linhas) {
      const lista = mapa.get(linha.place_id) ?? [];
      lista.push({ id: linha.id, slug: linha.slug, name: linha.name, parentId: linha.parent_id });
      mapa.set(linha.place_id, lista);
    }
    return mapa;
  }

  private async resumos(ids: string[]): Promise<Map<string, ResumoLido>> {
    const mapa = new Map<string, ResumoLido>();
    if (ids.length === 0) return mapa;
    const linhas = await this.dados.query<LinhaResumo[]>(
      `SELECT place_id, average_rating, total_reviews
       FROM catalog.place_ratings_summary
       WHERE place_id = ANY($1::uuid[])`,
      [ids],
    );
    for (const linha of linhas) {
      mapa.set(linha.place_id, {
        averageRating: numero(linha.average_rating),
        totalReviews: Number(linha.total_reviews),
      });
    }
    return mapa;
  }

  private async contagemMidias(ids: string[]): Promise<Map<string, { count: number; coverId: string | null }>> {
    const mapa = new Map<string, { count: number; coverId: string | null }>();
    if (ids.length === 0) return mapa;
    const linhas = await this.dados.query<{ place_id: string; media_count: string; cover_id: string | null }[]>(
      `SELECT place_id,
              COUNT(*)::int AS media_count,
              (ARRAY_AGG(id ORDER BY sort_order NULLS LAST, id))[1] AS cover_id
       FROM catalog.place_media
       WHERE place_id = ANY($1::uuid[]) AND storage_key IS NOT NULL
       GROUP BY place_id`,
      [ids],
    );
    for (const linha of linhas) {
      mapa.set(linha.place_id, { count: Number(linha.media_count), coverId: linha.cover_id });
    }
    return mapa;
  }

  private async dicas(lugarId: string): Promise<DicaLida[]> {
    const linhas = await this.dados.query<LinhaDica[]>(
      `SELECT t.id, t.user_id, t.content, p.username, p.display_name
       FROM catalog.place_community_tips t
       LEFT JOIN identity.user_profiles p ON p.user_id = t.user_id
       WHERE t.place_id = $1
       ORDER BY t.created_at DESC, t.id
       LIMIT ${LIMITE_DICAS}`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      userId: linha.user_id,
      username: linha.username,
      displayName: linha.display_name,
      content: linha.content,
    }));
  }
}

const baseLugar = `
  SELECT p.id, p.slug,
         COALESCE(t.name, p.name) AS name,
         COALESCE(t.description, p.description) AS description,
         p.latitude, p.longitude, p.website_url, p.phone,
         c.id AS city_id,
         COALESCE(tc.translated_name, c.name) AS city_name
  FROM catalog.places p
  LEFT JOIN catalog.place_translations t ON t.place_id = p.id AND t.locale = $1
  LEFT JOIN geography.cities c ON c.id = p.city_id
  LEFT JOIN geography.geographic_translations tc
    ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $1
  LEFT JOIN catalog.place_ratings_summary rs ON rs.place_id = p.id
`;

interface LinhaLugar {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  latitude: string | null;
  longitude: string | null;
  website_url: string | null;
  phone: string | null;
  city_id: string | null;
  city_name: string | null;
}

interface LinhaCategoria {
  place_id: string;
  id: string;
  slug: string;
  parent_id: string | null;
  name: string;
}

interface LinhaEndereco {
  id: string;
  line1: string | null;
  neighborhood: string | null;
  postal_code: string | null;
  city_id: string | null;
}

interface LinhaHorario {
  id: string;
  weekday: number;
  opening_time: string | null;
  closing_time: string | null;
  is_closed: boolean;
}

interface LinhaPreco {
  id: string;
  currency: string | null;
  price_level: number | string | null;
  minimum_price: string | null;
  maximum_price: string | null;
}

interface LinhaVisita {
  id: string;
  recommended_duration_minutes: number | string | null;
  best_time_to_visit: string | null;
  accessibility_information: string | null;
}

interface LinhaMidia {
  id: string;
  media_type: string;
  attribution: string | null;
  sort_order: number | string | null;
}

interface LinhaReferencia {
  id: string;
  provider: string;
  external_id: string;
  external_url: string | null;
  provider_metadata: unknown;
  last_synced_at: Date | string | null;
}

interface LinhaResumo {
  place_id: string;
  average_rating: string | null;
  total_reviews: number | string;
}

interface LinhaDica {
  id: string;
  user_id: string;
  content: string;
  username: string | null;
  display_name: string | null;
}

function paraBusca(
  linha: LinhaLugar,
  categories: CategoriaLida[],
  resumo: ResumoLido | undefined,
  midia: { count: number; coverId: string | null } | undefined,
): LugarBuscado {
  return {
    id: linha.id,
    slug: linha.slug,
    name: linha.name,
    cityId: linha.city_id,
    cityName: linha.city_name,
    categories,
    averageRating: resumo?.averageRating ?? null,
    totalReviews: resumo?.totalReviews ?? 0,
    mediaCount: midia?.count ?? 0,
    coverMediaId: midia?.coverId ?? null,
  };
}

function linhasDe<T>(resultado: unknown): T[] {
  if (Array.isArray(resultado) && Array.isArray(resultado[0])) return resultado[0] as T[];
  return resultado as T[];
}

function numero(valor: string | number | null): number | null {
  if (valor === null) return null;
  const lido = Number(valor);
  return Number.isFinite(lido) ? lido : null;
}

function inteiro(valor: string | number | null): number | null {
  return numero(valor);
}

function moeda(valor: string | null): string | null {
  if (valor === null) return null;
  const limpa = valor.trim();
  return limpa.length === 0 ? null : limpa;
}

function objeto(valor: unknown): Record<string, unknown> | null {
  if (valor === null || valor === undefined) return null;
  if (typeof valor === 'string') return JSON.parse(valor) as Record<string, unknown>;
  if (typeof valor === 'object') return valor as Record<string, unknown>;
  return null;
}

function instante(valor: Date | string | null): string | null {
  if (valor === null) return null;
  if (valor instanceof Date) return valor.toISOString();
  const lido = new Date(valor);
  return Number.isNaN(lido.getTime()) ? null : lido.toISOString();
}

function comoBusca(valor: string): string {
  return `%${valor.replace(/[\\%_]/g, (trecho) => `\\${trecho}`)}%`;
}
