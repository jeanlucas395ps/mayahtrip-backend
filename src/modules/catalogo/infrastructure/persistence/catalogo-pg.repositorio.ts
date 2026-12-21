import { idEstavelCategoria } from '../../domain/categoria-lugar';
import { normalizarTermoBusca, rotuloTipoEntidadeBusca, TipoEntidadeBusca } from '../../domain/relevancia-busca';
import { Inject, Injectable } from '@nestjs/common';
import { dicaDeCidade, dicaDeCidadeDeReferencias, escolherCidadeDoLugar, fallbackNomeCidadeSql } from '../../domain/cidade-do-lugar';
import { DataSource } from 'typeorm';
import { CATEGORIAS_LUGAR, idEstavelCategoria, idEstavelGoogle } from '../../domain/categoria-lugar';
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
  PayloadUpsertOsm,
  PrecoLido,
  ReferenciaLida,
  ResumoLido,
  ReviewLida,
  VisitaLida,
} from '../../domain/ports/catalogo.port';

const LIMITE_DICAS = 20;

/** KAN-359: nome da cidade em pt-BR/es quando o banco só tem «en». */
const FALLBACK_CIDADE_SQL = fallbackNomeCidadeSql('$1');
const FALLBACK_CIDADE_SQL_3 = fallbackNomeCidadeSql('$3');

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

    // city_id é opcional na lista (nearby/texto): preenche quando houver; não exclui sem cidade.
    const [contagem] = await this.dados.query<{ total: string }[]>(
      `SELECT COUNT(*)::int AS total
       FROM catalog.places p
       LEFT JOIN catalog.place_translations t ON t.place_id = p.id AND t.locale = $1
       LEFT JOIN geography.cities c ON c.id = p.city_id
       LEFT JOIN geography.geographic_translations tc
         ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $1
       WHERE p.status = 'active' AND p.is_listed = true ${filtroTexto('$2')}`,
      temBusca ? [idioma, comoBusca(texto)] : [idioma],
    );

    const listParams = temBusca
      ? [idioma, lat, lng, comoBusca(texto), pageSize, offset]
      : [idioma, lat, lng, pageSize, offset];

    // Sem texto: só catálogo local por proximidade. Com texto: distância + relevância.
    const ordenacao = temBusca
      ? `ORDER BY distance_km ASC, COALESCE(total_reviews, 0) DESC, name ASC, id ASC`
      : `ORDER BY distance_km ASC, COALESCE(total_reviews, 0) DESC, name ASC, id ASC`;

    const linhas = await this.dados.query<(LinhaLugar & { distance_km: string; total_reviews: string | null })[]>(
      `WITH base AS (
         SELECT p.id, p.slug,
                COALESCE(t.name, p.name) AS name,
                COALESCE(t.description, p.description) AS description,
                p.latitude, p.longitude, p.website_url, p.phone,
                c.id AS city_id,
                COALESCE(tc.translated_name, ${FALLBACK_CIDADE_SQL}, c.name) AS city_name,
                (${distanciaSql}) AS distance_km,
                COALESCE(rs.total_reviews, 0) AS total_reviews
         FROM catalog.places p
         LEFT JOIN catalog.place_translations t ON t.place_id = p.id AND t.locale = $1
         LEFT JOIN geography.cities c ON c.id = p.city_id
         LEFT JOIN geography.geographic_translations tc
           ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $1
         LEFT JOIN catalog.place_ratings_summary rs ON rs.place_id = p.id
         WHERE p.status = 'active' AND p.is_listed = true
           ${filtroTexto(qList ?? "''")}
       )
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
    // KAN-179 (QA 11157): lista local sem city_id usa a mesma resolução de cidade do detalhe.
    await this.preencherCidadesDaLista(linhas, idioma);
    return {
      items: linhas.map((linha) => {
        const item = paraBusca(linha, categorias.get(linha.id) ?? [], resumos.get(linha.id), midias.get(linha.id));
        const dist = Number(linha.distance_km);
        return {
          ...item,
          source: 'local' as const,
          skeleton: false,
          distanceKm: Number.isFinite(dist) && dist < 900000 ? Math.round(dist * 10) / 10 : null,
        };
      }),
      total: Number(contagem?.total ?? 0),
      page,
      pageSize,
    };
  }

  async idsPorOsm(externalIds: string[]): Promise<Map<string, string>> {
    const mapa = new Map<string, string>();
    if (externalIds.length === 0) return mapa;
    const linhas = await this.dados.query<{ external_id: string; place_id: string }[]>(
      `SELECT external_id, place_id
       FROM catalog.place_external_references
       WHERE provider = 'osm' AND external_id = ANY($1::text[])`,
      [externalIds],
    );
    for (const linha of linhas) mapa.set(linha.external_id, linha.place_id);
    return mapa;
  }

  async enfileirarUpsertOsm(payload: PayloadUpsertOsm, eventType: string): Promise<void> {
    await this.dados.query(
      `INSERT INTO platform.outbox_events (aggregate_type, aggregate_id, event_type, payload)
       SELECT 'place', $1::uuid, $2::varchar(150), $3::jsonb
       WHERE NOT EXISTS (
         SELECT 1 FROM platform.outbox_events
         WHERE aggregate_type = 'place'
           AND aggregate_id = $1::uuid
           AND event_type = $2::varchar(150)
           AND published_at IS NULL
       )`,
      [payload.placeId, eventType, JSON.stringify(payload)],
    );
  }

  async upsertDeOsm(payload: PayloadUpsertOsm): Promise<string> {
    const provider = payload.provider ?? 'osm';
    const externalId = payload.externalId;
    const existentes = await this.dados.query<{ place_id: string }[]>(
      `SELECT place_id FROM catalog.place_external_references
       WHERE provider = $1 AND external_id = $2`,
      [provider, externalId],
    );
    const placeId = existentes[0]?.place_id ?? payload.placeId;
    const slug =
      provider === 'google_places'
        ? `gplace-${externalId}`.slice(0, 180)
        : `osm-${payload.osmType}-${payload.osmId}`.slice(0, 180);
    const categoryId = idEstavelCategoria(payload.categorySlug);
    const externalUrl =
      provider === 'google_places'
        ? `https://www.google.com/maps/place/?q=place_id:${externalId}`
        : `https://www.openstreetmap.org/${payload.osmType}/${payload.osmId}`;
    const metadata = {
      osmType: payload.osmType,
      osmId: payload.osmId,
      displayName: payload.displayName,
      countryCode: payload.countryCode,
      googlePhotoReference: payload.googlePhotoReference ?? null,
      types: payload.types ?? [],
      businessStatus: payload.businessStatus ?? null,
      priceLevel: payload.priceLevel ?? null,
      openingHoursWeekdayText: payload.openingHoursWeekdayText ?? [],
      reviews: payload.reviews ?? [],
      detalhe: payload.googleDetalheBruto ?? null,
      fotosValidadas: (payload.fotosValidadas ?? []).map((f) => ({
        url: f.url,
        reference: f.reference ?? null,
        width: f.width ?? null,
        height: f.height ?? null,
      })),
    };

    // KAN-357: is_listed = true apenas se o lugar tem fotos ou categoria válida.
    const temFotos = (payload.fotosValidadas ?? []).length > 0;
    const temCategoria = !!payload.categorySlug && payload.categorySlug !== 'custom';
    const isListed = temFotos || temCategoria;

    await this.dados.query(
      `INSERT INTO catalog.places
         (id, city_id, slug, name, description, latitude, longitude, website_url, phone, status, is_listed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active', $10)
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             description = COALESCE(EXCLUDED.description, catalog.places.description),
             latitude = EXCLUDED.latitude,
             longitude = EXCLUDED.longitude,
             website_url = COALESCE(EXCLUDED.website_url, catalog.places.website_url),
             phone = COALESCE(EXCLUDED.phone, catalog.places.phone),
             city_id = COALESCE(EXCLUDED.city_id, catalog.places.city_id),
             is_listed = EXCLUDED.is_listed OR catalog.places.is_listed,
             updated_at = clock_timestamp()`,
      [
        placeId,
        payload.cityId ?? null,
        slug,
        payload.name,
        payload.description ?? null,
        payload.lat,
        payload.lng,
        payload.website ?? null,
        payload.phone ?? null,
        isListed,
      ],
    );

    // KAN-359: se city_id ainda é nulo após o upsert, geocodifica pelas coordenadas.
    if (!payload.cityId) {
      try {
        const cidade = await this.cidadeMaisProxima(
          payload.lat,
          payload.lng,
          'pt-BR',
          dicaDeCidade(payload.cityName, payload.displayName, payload.line1),
        );
        if (cidade) {
          await this.dados.query(
            `UPDATE catalog.places SET city_id = $1 WHERE id = $2 AND city_id IS NULL`,
            [cidade.id, placeId],
          );
        }
      } catch {
        // geocode opcional, falha silenciosa
      }
    }

    await this.dados.query(
      `INSERT INTO catalog.place_external_references
         (place_id, provider, external_id, external_url, provider_metadata, last_synced_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, clock_timestamp())
       ON CONFLICT (provider, external_id) DO UPDATE
         SET place_id = EXCLUDED.place_id,
             external_url = EXCLUDED.external_url,
             provider_metadata = EXCLUDED.provider_metadata,
             last_synced_at = clock_timestamp()`,
      [placeId, provider, externalId, externalUrl, JSON.stringify(metadata)],
    );

    await this.dados.query(
      `INSERT INTO catalog.place_translations (place_id, locale, name, description)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (place_id, locale) DO UPDATE
         SET name = EXCLUDED.name,
             description = COALESCE(EXCLUDED.description, catalog.place_translations.description)`,
      [placeId, payload.idioma, payload.name, payload.description ?? null],
    );

    await this.dados.query(
      `INSERT INTO catalog.place_categories (id, slug)
       VALUES ($1, $2)
       ON CONFLICT (slug) DO NOTHING`,
      [categoryId, payload.categorySlug],
    );
    await this.dados.query(
      `INSERT INTO catalog.place_category_relations (place_id, category_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [placeId, categoryId],
    );

    if (payload.line1 || payload.neighborhood) {
      const ja = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM catalog.place_addresses WHERE place_id = $1 LIMIT 1`,
        [placeId],
      );
      if (ja[0]) {
        await this.dados.query(
          `UPDATE catalog.place_addresses SET line1 = COALESCE($2, line1), neighborhood = COALESCE($3, neighborhood)
           WHERE id = $1`,
          [ja[0].id, payload.line1, payload.neighborhood],
        );
      } else {
        await this.dados.query(
          `INSERT INTO catalog.place_addresses (place_id, line1, neighborhood)
           VALUES ($1, $2, $3)`,
          [placeId, payload.line1, payload.neighborhood],
        );
      }
    }

    if (payload.rating != null || payload.userRatingsTotal != null) {
      await this.dados.query(
        `INSERT INTO catalog.place_ratings_summary (place_id, average_rating, total_reviews, updated_at)
         VALUES ($1, $2, COALESCE($3, 0), clock_timestamp())
         ON CONFLICT (place_id) DO UPDATE
           SET average_rating = COALESCE(EXCLUDED.average_rating, catalog.place_ratings_summary.average_rating),
               total_reviews = COALESCE(EXCLUDED.total_reviews, catalog.place_ratings_summary.total_reviews),
               updated_at = clock_timestamp()`,
        [placeId, payload.rating ?? null, payload.userRatingsTotal ?? 0],
      );
    }

    if (payload.priceLevel != null) {
      const precos = await this.dados.query<{ id: string }[]>(
        `SELECT id FROM catalog.place_price_information WHERE place_id = $1 LIMIT 1`,
        [placeId],
      );
      if (precos[0]) {
        await this.dados.query(
          `UPDATE catalog.place_price_information
           SET price_level = $2, updated_at = clock_timestamp()
           WHERE id = $1`,
          [precos[0].id, payload.priceLevel],
        );
      } else {
        await this.dados.query(
          `INSERT INTO catalog.place_price_information (place_id, price_level)
           VALUES ($1, $2)`,
          [placeId, payload.priceLevel],
        );
      }
    }

    if (payload.openingHoursPeriods && payload.openingHoursPeriods.length > 0) {
      await this.dados.query(`DELETE FROM catalog.place_opening_hours WHERE place_id = $1`, [placeId]);
      for (const periodo of payload.openingHoursPeriods) {
        const weekday = periodo.open.day;
        if (weekday < 0 || weekday > 6) continue;
        const opening = horaGoogle(periodo.open.time);
        const closing = periodo.close ? horaGoogle(periodo.close.time) : null;
        await this.dados.query(
          `INSERT INTO catalog.place_opening_hours (place_id, weekday, opening_time, closing_time, is_closed)
           VALUES ($1, $2, $3::time, $4::time, false)`,
          [placeId, weekday, opening, closing],
        );
      }
    }

    if (payload.fotosValidadas && payload.fotosValidadas.length > 0) {
      await this.dados.query(
        `DELETE FROM catalog.place_media
         WHERE place_id = $1
           AND external_url IS NOT NULL
           AND storage_key IS NULL
           AND attribution = 'Google Places'`,
        [placeId],
      );
      let ordem = 0;
      const refsSeen = new Set<string>();
      for (const foto of payload.fotosValidadas) {
        const ref = foto.reference ?? null;
        // KAN-357: deduplicar por referência Google para evitar a mesma foto repetida.
        if (ref && refsSeen.has(ref)) continue;
        if (ref) refsSeen.add(ref);
        const midiaId = idEstavelGoogle(`media:${externalId}:${foto.url}`);
        await this.dados.query(
          `INSERT INTO catalog.place_media
             (id, place_id, media_type, external_url, attribution, sort_order, google_photo_reference)
           VALUES ($1, $2, 'photo', $3, 'Google Places', $4, $5)
           ON CONFLICT (id) DO UPDATE
             SET external_url = EXCLUDED.external_url,
                 attribution = EXCLUDED.attribution,
                 sort_order = EXCLUDED.sort_order,
                 google_photo_reference = EXCLUDED.google_photo_reference`,
          [midiaId, placeId, foto.url, ordem++, ref],
        );
      }
    }

    return placeId;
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

  async urlExternaDeMidia(lugarId: string, midiaId: string): Promise<string | null> {
    const linhas = await this.dados.query<{ external_url: string }[]>(
      `SELECT m.external_url
       FROM catalog.place_media m
       JOIN catalog.places p ON p.id = m.place_id
       WHERE p.id = $1 AND p.status = 'active' AND m.id = $2 AND m.external_url IS NOT NULL`,
      [lugarId, midiaId],
    );
    return linhas[0]?.external_url ?? null;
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
    const linhas = await this.dados.query<(LinhaMidia & { external_url: string | null })[]>(
      `SELECT id, media_type, attribution, sort_order, external_url
       FROM catalog.place_media
       WHERE place_id = $1 AND (storage_key IS NOT NULL OR external_url IS NOT NULL)
       ORDER BY sort_order NULLS LAST, id`,
      [lugarId],
    );
    return linhas.map((linha) => ({
      id: linha.id,
      mediaType: linha.media_type,
      attribution: linha.attribution,
      sortOrder: inteiro(linha.sort_order),
      externalUrl: linha.external_url,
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
       WHERE place_id = ANY($1::uuid[])
         AND (storage_key IS NOT NULL OR external_url IS NOT NULL)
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

  /**
   * KAN-179/359: cidade do ponto (caixa de ±0,5°). Pega as 10 mais próximas e
   * escolhe com peso para as relevantes (escolherCidadeDoLugar); nome no idioma
   * pedido, com fallback do dicionário quando o banco só tem «en».
   */
  async cidadeMaisProxima(
    lat: number,
    lng: number,
    idioma: IdiomaCatalogo,
    enderecoGoogle?: string | null,
  ): Promise<{ id: string; name: string } | null> {
    const linhas = await this.dados.query<
      {
        id: string;
        name: string;
        canonico: string;
        latitude: string | number;
        longitude: string | number;
        is_relevant: boolean | null;
      }[]
    >(
      `SELECT c.id, COALESCE(tc.translated_name, ${FALLBACK_CIDADE_SQL_3}, c.name) AS name, c.name AS canonico,
              c.latitude, c.longitude, c.is_relevant
       FROM geography.cities c
       LEFT JOIN geography.geographic_translations tc
         ON tc.entity_type = 'city' AND tc.entity_id = c.id AND tc.locale = $3
       WHERE c.latitude BETWEEN $1::float8 - 0.5 AND $1::float8 + 0.5
         AND c.longitude BETWEEN $2::float8 - 0.5 AND $2::float8 + 0.5
       ORDER BY power(c.latitude - $1::float8, 2) + power((c.longitude - $2::float8) * cos(radians($1::float8)), 2)
       LIMIT 10`,
      [lat, lng, idioma],
    );
    const escolhida = escolherCidadeDoLugar(
      lat,
      lng,
      linhas.map((l) => ({
        id: l.id,
        name: l.name,
        latitude: Number(l.latitude),
        longitude: Number(l.longitude),
        isRelevant: l.is_relevant === true,
        canonico: l.canonico,
      })),
      enderecoGoogle,
    );
    return escolhida ? { id: escolhida.id, name: escolhida.name } : null;
  }

  /** KAN-179 (QA 11157): persiste city_id resolvido quando o registro estava NULL no banco. */
  async atualizarCidadeSeVazia(placeId: string, cityId: string): Promise<void> {
    await this.dados.query(
      "UPDATE catalog.places SET city_id = $1 WHERE id = $2 AND city_id IS NULL",
      [cityId, placeId],
    );
    await this.dados.query(
      "UPDATE catalog.place_addresses SET city_id = $1 WHERE place_id = $2 AND city_id IS NULL",
      [cityId, placeId],
    );
  }

  /** KAN-179 (QA 11157): mesma resolução de cidade do detalhe para itens locais sem city_id na lista. */
  private async preencherCidadesDaLista(linhas: LinhaLugar[], idioma: IdiomaCatalogo): Promise<void> {
    const semCidade = linhas.filter(
      (l) => !l.city_id && numero(l.latitude) != null && numero(l.longitude) != null,
    );
    if (semCidade.length === 0) return;
    const semIds = semCidade.map((l) => l.id);
    const [enderecosLinhas, refsLinhas] = await Promise.all([
      this.dados.query<
        { place_id: string; line1: string | null; neighborhood: string | null; postal_code: string | null }[]
      >(
        "SELECT place_id, line1, neighborhood, postal_code FROM catalog.place_addresses WHERE place_id = ANY($1::uuid[]) ORDER BY id",
        [semIds],
      ),
      this.dados.query<{ place_id: string; provider_metadata: unknown }[]>(
        "SELECT place_id, provider_metadata FROM catalog.place_external_references WHERE place_id = ANY($1::uuid[]) ORDER BY id",
        [semIds],
      ),
    ]);
    const endPorLugar = new Map<string, string[]>();
    for (const e of enderecosLinhas) {
      const lista = endPorLugar.get(e.place_id) ?? [];
      if (e.line1) lista.push(e.line1);
      if (e.neighborhood) lista.push(e.neighborhood);
      if (e.postal_code) lista.push(e.postal_code);
      endPorLugar.set(e.place_id, lista);
    }
    const refPorLugar = new Map<string, { providerMetadata: Record<string, unknown> | null }[]>();
    for (const r of refsLinhas) {
      const lista = refPorLugar.get(r.place_id) ?? [];
      lista.push({ providerMetadata: objeto(r.provider_metadata) });
      refPorLugar.set(r.place_id, lista);
    }
    for (const linha of semCidade) {
      const lat = numero(linha.latitude);
      const lng = numero(linha.longitude);
      if (lat == null || lng == null) continue;
      const dica = dicaDeCidade(
        ...(endPorLugar.get(linha.id) ?? []),
        ...dicaDeCidadeDeReferencias(refPorLugar.get(linha.id)),
      );
      try {
        const cidade = await this.cidadeMaisProxima(lat, lng, idioma, dica);
        if (cidade) {
          linha.city_id = cidade.id;
          linha.city_name = cidade.name;
          try { await this.atualizarCidadeSeVazia(linha.id, cidade.id); } catch {}
        }
      } catch {}
    }
  }

  /** KAN-357: arquivados (status <> active) ou não listados, por id ou por place_id externo. */
  async buscarEntidadesGeograficas(termo: string, idioma: IdiomaCatalogo): Promise<LugarBuscado[]> {
    const norm = normalizarTermoBusca(termo);
    if (norm.length < 2) return [];
    const padrao = `%${norm}%`;
    const normSql = (col: string) =>
      `translate(lower(${col}), 'áàãâäéèêëíìîïóòõôöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn')`;
    const linhas = await this.dados.query<{ id: string; nome: string; tipo: TipoEntidadeBusca; contexto: string | null }[]>(
      `(SELECT c.id, COALESCE(tr.translated_name, c.name) AS nome, 'pais'::text AS tipo, NULL::text AS contexto
        FROM geography.countries c
        LEFT JOIN geography.geographic_translations tr
          ON tr.entity_type = 'country' AND tr.entity_id = c.id AND tr.locale = $2
        WHERE ${normSql('COALESCE(tr.translated_name, c.name)')} LIKE $1 OR ${normSql('c.name')} LIKE $1
        LIMIT 5)
       UNION ALL
       (SELECT r.id, COALESCE(tr.translated_name, r.name) AS nome, 'estado'::text AS tipo, COALESCE(trc.translated_name, c.name) AS contexto
        FROM geography.regions r
        JOIN geography.countries c ON c.id = r.country_id
        LEFT JOIN geography.geographic_translations tr
          ON tr.entity_type = 'region' AND tr.entity_id = r.id AND tr.locale = $2
        LEFT JOIN geography.geographic_translations trc
          ON trc.entity_type = 'country' AND trc.entity_id = c.id AND trc.locale = $2
        WHERE ${normSql('COALESCE(tr.translated_name, r.name)')} LIKE $1 OR ${normSql('r.name')} LIKE $1
        LIMIT 5)
       UNION ALL
       (SELECT ci.id, COALESCE(tr.translated_name, ci.name) AS nome, 'cidade'::text AS tipo, COALESCE(trc.translated_name, c.name) AS contexto
        FROM geography.cities ci
        JOIN geography.countries c ON c.id = ci.country_id
        LEFT JOIN geography.geographic_translations tr
          ON tr.entity_type = 'city' AND tr.entity_id = ci.id AND tr.locale = $2
        LEFT JOIN geography.geographic_translations trc
          ON trc.entity_type = 'country' AND trc.entity_id = c.id AND trc.locale = $2
        WHERE ${normSql('COALESCE(tr.translated_name, ci.name)')} LIKE $1 OR ${normSql('ci.name')} LIKE $1
        LIMIT 8)`,
      [padrao, idioma],
    );
    return linhas.map((l) => {
      const rotulo = rotuloTipoEntidadeBusca(l.tipo, idioma);
      return {
        id: l.id,
        slug: `geo-${l.tipo}-${l.id}`,
        name: l.nome,
        cityId: l.tipo === 'cidade' ? l.id : null,
        cityName: l.contexto,
        categories: [{ id: idEstavelCategoria(l.tipo), slug: l.tipo, name: rotulo, parentId: null }],
        categorySlug: 'outros',
        averageRating: null,
        totalReviews: 0,
        mediaCount: 0,
        coverMediaId: null,
        distanceKm: null,
        source: 'local',
        entityType: l.tipo,
        entityTypeLabel: rotulo,
      };
    });
  }

  async ocultos(ids: string[], externos: string[]): Promise<{ ids: Set<string>; externos: Set<string> }> {
    const linhas = await this.dados.query<{ id: string; external_id: string | null }[]>(
      `SELECT p.id, r.external_id
         FROM catalog.places p
         LEFT JOIN catalog.place_external_references r ON r.place_id = p.id
        WHERE (p.status <> 'active' OR p.is_listed = false)
          AND (p.id::text = ANY($1::text[]) OR r.external_id = ANY($2::text[]))`,
      [ids, externos],
    );
    const pedidosExternos = new Set(externos);
    return {
      ids: new Set(linhas.map((l) => l.id)),
      externos: new Set(
        linhas.map((l) => l.external_id).filter((e): e is string => !!e && pedidosExternos.has(e)),
      ),
    };
  }

  /** KAN-358: salva ou remove o lugar dos favoritos do usuário. */
  async salvarLugar(userId: string, placeId: string, salvar: boolean): Promise<void> {
    if (salvar) {
      await this.dados.query(
        `INSERT INTO catalog.place_saved (user_id, place_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, placeId],
      );
    } else {
      await this.dados.query(
        `DELETE FROM catalog.place_saved WHERE user_id = $1 AND place_id = $2`,
        [userId, placeId],
      );
    }
  }

  /** KAN-358: retorna true se o usuário já salvou este lugar. */
  async isSalvo(userId: string, placeId: string): Promise<boolean> {
    const linhas = await this.dados.query<{ existe: boolean }[]>(
      `SELECT EXISTS (
         SELECT 1 FROM catalog.place_saved WHERE user_id = $1 AND place_id = $2
       ) AS existe`,
      [userId, placeId],
    );
    return linhas[0]?.existe === true;
  }

  /** KAN-358: ids dos lugares ativos salvos pelo usuário (mais recentes primeiro). */
  async idsSalvos(userId: string, page: number, pageSize: number): Promise<{ ids: string[]; total: number }> {
    const offset = (page - 1) * pageSize;
    const [contagem] = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total
       FROM catalog.place_saved s JOIN catalog.places p ON p.id = s.place_id AND p.status = 'active'
       WHERE s.user_id = $1`,
      [userId],
    );
    const linhas = await this.dados.query<{ place_id: string }[]>(
      `SELECT s.place_id
       FROM catalog.place_saved s JOIN catalog.places p ON p.id = s.place_id AND p.status = 'active'
       WHERE s.user_id = $1
       ORDER BY s.saved_at DESC, s.place_id
       LIMIT $2 OFFSET $3`,
      [userId, pageSize, offset],
    );
    return { ids: linhas.map((l) => l.place_id), total: Number(contagem?.total ?? 0) };
  }

  /** KAN-358: lista reviews da comunidade para o chip de reviews. */
  async reviewsDeLugar(placeId: string, page: number, pageSize: number): Promise<{ items: ReviewLida[]; total: number }> {
    const offset = (page - 1) * pageSize;
    const [contagem] = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::int AS total FROM community.place_reviews WHERE place_id = $1 AND status = 'published'`,
      [placeId],
    );
    const linhas = await this.dados.query<{
      id: string;
      user_id: string;
      username: string | null;
      display_name: string | null;
      rating: number | null;
      review_text: string | null;
      tags: string[] | null;
      created_at: string | null;
    }[]>(
      `SELECT r.id, r.user_id, p.username, p.display_name, r.rating, r.review_text, r.tags, r.created_at
       FROM community.place_reviews r
       LEFT JOIN identity.user_profiles p ON p.user_id = r.user_id
       WHERE r.place_id = $1 AND r.status = 'published'
       ORDER BY r.created_at DESC, r.id
       LIMIT $2 OFFSET $3`,
      [placeId, pageSize, offset],
    );
    return {
      items: linhas.map((r) => ({
        id: r.id,
        userId: r.user_id,
        username: r.username ?? null,
        displayName: r.display_name ?? null,
        rating: r.rating != null ? Number(r.rating) : null,
        text: r.review_text ?? null,
        tags: r.tags ?? [],
        createdAt: r.created_at ?? null,
      })),
      total: Number(contagem?.total ?? 0),
    };
  }
}

const baseLugar = `
  SELECT p.id, p.slug,
         COALESCE(t.name, p.name) AS name,
         COALESCE(t.description, p.description) AS description,
         p.latitude, p.longitude, p.website_url, p.phone,
         c.id AS city_id,
         COALESCE(tc.translated_name, ${FALLBACK_CIDADE_SQL}, c.name) AS city_name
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

const SLUGS_OFICIAIS = new Set<string>(CATEGORIAS_LUGAR.map((c) => c.slug));

const ALIAS_SLUG: Record<string, string> = {
  'ponto-turistico': 'monumento-e-historia',
  tourism: 'monumento-e-historia',
  attraction: 'monumento-e-historia',
};

/** KAN-359: remove sigla de província/estado no final do nome (ex.: "ROMA RM" → "Roma"). */
function normalizarCidade(nome: string | null): string | null {
  if (!nome) return nome;
  const limpo = nome.replace(/ [A-Z]{2}$/, '').trim();
  return limpo || nome;
}

function categorySlugDe(categories: CategoriaLida[]): string | null {
  const oficial = categories.find((c) => SLUGS_OFICIAIS.has(c.slug));
  if (oficial) return oficial.slug;
  for (const c of categories) {
    const alias = ALIAS_SLUG[c.slug];
    if (alias) return alias;
  }
  if (categories.length > 0) return 'outros';
  return 'outros';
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
    cityName: normalizarCidade(linha.city_name),
    categories,
    categorySlug: categorySlugDe(categories),
    averageRating: resumo?.averageRating ?? null,
    totalReviews: resumo?.totalReviews ?? 0,
    mediaCount: midia?.count ?? 0,
    coverMediaId: midia?.coverId ?? null,
    source: 'local',
    skeleton: false,
  };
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

/** Google envia `time` como "HHmm"; Postgres TIME aceita "HH:MM". */
function horaGoogle(valor: string): string | null {
  const limpo = valor.replace(/\D/g, '');
  if (limpo.length < 3) return null;
  const padded = limpo.padStart(4, '0').slice(0, 4);
  return `${padded.slice(0, 2)}:${padded.slice(2, 4)}`;
}
