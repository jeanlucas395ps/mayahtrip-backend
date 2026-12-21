import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS, googlePlacesConfig } from '../../../config/google-places.config';
import { enriquecerUpsertGoogle } from '../../catalogo/application/enriquecer-upsert-google';
import { idEstavelGoogle, slugDeTypesGoogle } from '../../catalogo/domain/categoria-lugar';
import { CATALOGO, CatalogoRepositorio, PayloadUpsertOsm } from '../../catalogo/domain/ports/catalogo.port';
import { GOOGLE_PLACES, GooglePlacesCliente, ResultadoGooglePlace } from '../../catalogo/domain/ports/google-places.port';
import { CACHE_ROTEIRO_LUGAR, CacheRoteiroLugar } from '../domain/cache-roteiro-lugar.port';
import { normalizarChaveLugar } from '../domain/distribuicao-roteiro';
import { chaveCidade, mesmaCidade } from '../domain/normalizacao-dia';
import {
  CONCORRENCIA_RESOLUCAO,
  DISTANCIA_BD_MAX_M,
  RAIO_NEARBY_M,
  TIMEOUT_BUSCA_MS,
  TTL_CACHE_NEGATIVO_SEGUNDOS,
  chaveCacheRoteiroLugar,
  comTimeout,
  consultasDoLugar,
  contarTokensExtras,
  DISTANCIA_BATE_VOLTA_MAX_KM,
  distanciaMetros,
  ehCacheNegativo,
  lugarERelevante,
  lugarPertoDaCidade,
  tituloDeTransicao,
  mapearComLimite,
  parseCacheLugar,
  resultadoSoLocalidade,
  tokensDistintivos,
} from '../domain/resolucao-lugar';

export type FonteResolucao = 'redis' | 'catalog' | 'google' | 'not_found';

export type ResultadoResolucao = {
  stopId: string;
  placeId: string | null;
  fonte: FonteResolucao;
  buscasGoogle: number;
  /** KAN-153 (QA 10564): a parada foi apagada (o lugar só existe em outra cidade, longe do destino). */
  removida?: boolean;
};

type ParadaAlvo = {
  id: string;
  title: string | null;
  city: string | null;
  style: string | null;
  location_name: string | null;
  location_address: string | null;
  location_lat: string | number | null;
  location_lng: string | number | null;
  place_id: string | null;
  enrichment_status: string | null;
};

/** Mesmo critério de eParadaTransicao (geracao-dia.ts), em SQL. */
// KAN-192 (retrabalho 10456): também «Transição para…» com from = to ou sem origem/destino.
const SQL_E_TRANSICAO = `((COALESCE(btrim(s.from_city), '') <> '' AND COALESCE(btrim(s.to_city), '') <> ''
            AND (lower(COALESCE(s.style, '')) = 'transporte' OR lower(btrim(s.from_city)) <> lower(btrim(s.to_city))))
            OR COALESCE(s.title, '') ~* '^[[:space:]]*transi[cç][aã]o[[:space:]]+(para|de|entre)([^[:alnum:]]|$)')`;

type CidadeRef = { id: string; name: string; lat: number | null; lng: number | null };

/**
 * KAN-192: resolve place_id na ordem Redis → catalog.places → Google Places (API New).
 */
@Injectable()
export class ResolucaoLugarService {
  private readonly log = new Logger(ResolucaoLugarService.name);

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Optional() @Inject(GOOGLE_PLACES) private readonly google?: GooglePlacesCliente,
    @Optional() @Inject(CATALOGO) private readonly catalogo?: CatalogoRepositorio,
    @Optional() @Inject(CACHE_ROTEIRO_LUGAR) private readonly cache?: CacheRoteiroLugar,
    @Optional() @Inject(googlePlacesConfig.KEY) private readonly placesCfg?: ConfigType<typeof googlePlacesConfig>,
  ) {}

  get ttlPositivoSegundos(): number {
    const ttl = Number(this.placesCfg?.cacheTtlSegundos);
    return Number.isFinite(ttl) && ttl > 0 ? Math.floor(ttl) : GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS;
  }

  get idioma(): string {
    return (this.placesCfg?.language || 'pt-BR').trim() || 'pt-BR';
  }

  /** Google só é consultado com cliente injetado e chave configurada (nome da variável, nunca o valor). */
  get googleConfigurado(): boolean {
    return Boolean(this.google) && Boolean((this.placesCfg?.apiKey ?? '').trim());
  }

  async resolverDoRoteiro(itineraryId: string): Promise<ResultadoResolucao[]> {
    if (!this.googleConfigurado) {
      this.log.warn(
        `Resolução ${itineraryId}: Google Places desligado (${this.google ? 'chave ausente: GOOGLE_PLACES_API_KEY ou GOOGLE_MAPS_API_KEY' : 'cliente GOOGLE_PLACES não injetado'}); só Redis e catalog.places.`,
      );
    }
    const destinos = await this.cidadesDoRoteiro(itineraryId);
    // KAN-194 (retrabalho AC-O2): transição não é lugar. Fica pronta sem place_id
    // e nunca vai ao Google (antes virava «Divisão de Trânsito do Porto»).
    await this.dados.query(
      `UPDATE itinerary.itinerary_stops s
          SET enrichment_status = 'ready', place_id = NULL
         FROM itinerary.itinerary_days d
        WHERE d.id = s.itinerary_day_id AND d.itinerary_id = $1
          AND ${SQL_E_TRANSICAO}
          AND (s.place_id IS NOT NULL OR s.enrichment_status <> 'ready')`,
      [itineraryId],
    );
    const paradas = await this.dados.query<ParadaAlvo[]>(
      `SELECT s.id, s.title, s.city, s.style,
              s.location_name, s.location_address, s.location_lat, s.location_lng,
              s.place_id, s.enrichment_status
       FROM itinerary.itinerary_stops s
       JOIN itinerary.itinerary_days d ON d.id = s.itinerary_day_id
       WHERE d.itinerary_id = $1
         AND (s.place_id IS NULL OR s.enrichment_status IN ('skeleton', 'not_found'))
         AND NOT ${SQL_E_TRANSICAO}
       ORDER BY d.day_number, s.sort_order, s.id`,
      [itineraryId],
    );
    const resultados = await mapearComLimite(paradas, CONCORRENCIA_RESOLUCAO, (parada) =>
      this.resolverParada(parada, destinos),
    );
    const contar = (f: FonteResolucao) => resultados.filter((r) => r.fonte === f).length;
    this.log.log(
      JSON.stringify({
        evento: 'resolucao_roteiro',
        itineraryId,
        paradas: resultados.length,
        redis: contar('redis'),
        catalog: contar('catalog'),
        google: contar('google'),
        notFound: contar('not_found'),
        buscasGoogle: resultados.reduce((s, r) => s + r.buscasGoogle, 0),
        googleConfigurado: this.googleConfigurado,
      }),
    );
    return resultados;
  }

  /** Cidades (com coordenadas) dos destinos da viagem do roteiro: viés e city_id de fallback. */
  private async cidadesDoRoteiro(itineraryId: string): Promise<CidadeRef[]> {
    try {
      const linhas = await this.dados.query<{ id: string; name: string; latitude: string | number | null; longitude: string | number | null }[]>(
        `SELECT c.id, c.name, c.latitude, c.longitude
         FROM itinerary.trip_itineraries i
         JOIN travel.trip_destinations td ON td.trip_id = i.trip_id
         JOIN geography.cities c ON c.id = td.city_id
         WHERE i.id = $1
         ORDER BY td.sort_order, td.id`,
        [itineraryId],
      );
      return linhas.map((c) => ({ id: c.id, name: c.name, lat: numero(c.latitude), lng: numero(c.longitude) }));
    } catch {
      return [];
    }
  }

  async resolverParada(parada: ParadaAlvo, destinos: CidadeRef[] = []): Promise<ResultadoResolucao> {
    const nome = (parada.location_name || parada.title || '').trim();
    if (!nome) return this.marcarNaoEncontrada(parada, 0, 'sem nome');
    // KAN-192 (retrabalho 10456): transição não é lugar — nunca consulta Redis, catálogo nem Google.
    if (tituloDeTransicao(parada.title)) {
      this.loggar(parada.id, 'not_found', 0, false);
      await this.dados.query(
        `UPDATE itinerary.itinerary_stops SET place_id = NULL, enrichment_status = 'ready' WHERE id = $1`,
        [parada.id],
      );
      return { stopId: parada.id, placeId: null, fonte: 'not_found', buscasGoogle: 0 };
    }

    const lat = numero(parada.location_lat);
    const lng = numero(parada.location_lng);
    const cidade = await this.resolverCidade(parada.city, destinos);
    const chave = chaveCacheRoteiroLugar({
      nome,
      cityId: cidade?.id ?? null,
      lat,
      lng,
      idioma: this.idioma,
    });

    // Centro da cidade do dia (ou, sem ela, as coordenadas da própria parada): referência de proximidade.
    const referencia = cidade && cidade.lat != null && cidade.lng != null ? { lat: cidade.lat, lng: cidade.lng } : lat != null && lng != null ? { lat, lng } : null;
    const nomeCidade = cidade?.name ?? parada.city;
    const alvosNome = [nome, parada.title ?? ''].filter((s) => s.trim());

    const doCache = parseCacheLugar(await this.lerCache(chave));
    if (doCache) {
      if (ehCacheNegativo(doCache)) {
        this.loggar(parada.id, 'not_found', 0, true);
        await this.atualizarParada(parada.id, null, 'not_found');
        return { stopId: parada.id, placeId: null, fonte: 'not_found', buscasGoogle: 0 };
      }
      // A mesma exigência do Google vale para o hit do Redis: nome relevante e na cidade do dia.
      if (await this.lugarConfere(doCache.placeId, alvosNome, nomeCidade, referencia)) {
        this.loggar(parada.id, 'redis', 0, true);
        await this.atualizarParada(parada.id, doCache.placeId, 'ready');
        return { stopId: parada.id, placeId: doCache.placeId, fonte: 'redis', buscasGoogle: 0 };
      }
      this.log.warn(`Cache de lugar ${parada.id}: place ${doCache.placeId} não confere com «${nome}»; ignorado.`);
    }

    const doBd = await this.buscarNoCatalogo(nome, cidade?.id ?? null, lat, lng, referencia, nomeCidade);
    if (doBd) {
      await this.gravarCache(chave, { placeId: doBd.placeId, googlePlaceId: doBd.googlePlaceId }, this.ttlPositivoSegundos);
      this.loggar(parada.id, 'catalog', 0, false);
      await this.atualizarParada(parada.id, doBd.placeId, 'ready', lat == null || lng == null ? { lat: doBd.lat, lng: doBd.lng } : null);
      return { stopId: parada.id, placeId: doBd.placeId, fonte: 'catalog', buscasGoogle: 0 };
    }

    const consultas = consultasDoLugar({
      locationName: parada.location_name,
      title: parada.title,
      cidade: cidade?.name ?? parada.city,
    });
    const alvos = alvosNome;
    const google = await this.buscarNoGoogle(consultas, alvos, lat, lng, cidade, parada.city, referencia);
    // KAN-153 (QA 10564): a parada não tem coordenadas e o Google só conhece esse lugar a mais de
    // DISTANCIA_BATE_VOLTA_MAX_KM da cidade declarada (ex.: «Cervejaria Ramiro», Lisboa, marcada como Porto).
    // O modelo atribuiu ao destino um lugar de outra cidade: não fica parada órfã no roteiro.
    const referenciaDaCidade = !!cidade && cidade.lat != null && cidade.lng != null;
    if (!google.lugar && google.soLonge && referenciaDaCidade && (lat == null || lng == null)) {
      try {
        await this.removerParada(parada.id);
        this.log.log(JSON.stringify({ evento: 'parada_de_outra_cidade', stopId: parada.id, nome, cidade: nomeCidade }));
        this.loggar(parada.id, 'not_found', google.buscas, false);
        return { stopId: parada.id, placeId: null, fonte: 'not_found', buscasGoogle: google.buscas, removida: true };
      } catch (erro) {
        this.log.warn(`Remover parada ${parada.id}: ${erro instanceof Error ? erro.message : String(erro)}`);
      }
    }
    if (google.lugar && this.catalogo) {
      try {
        const placeId = await this.persistirDoGoogle(google.lugar, cidade?.id ?? null);
        await this.gravarCache(chave, { placeId, googlePlaceId: google.lugar.placeId }, this.ttlPositivoSegundos);
        this.loggar(parada.id, 'google', google.buscas, false);
        await this.atualizarParada(parada.id, placeId, 'ready', lat == null || lng == null ? { lat: google.lugar.lat ?? null, lng: google.lugar.lng ?? null } : null);
        return { stopId: parada.id, placeId, fonte: 'google', buscasGoogle: google.buscas };
      } catch (erro) {
        this.log.warn(`Upsert lugar ${parada.id}: ${erro instanceof Error ? erro.message : String(erro)}`);
      }
    }

    const coordsArea =
      google.coordsFallback ??
      (lat == null || lng == null
        ? cidade && cidade.lat != null && cidade.lng != null
          ? { lat: cidade.lat, lng: cidade.lng }
          : null
        : null);
    await this.gravarCache(chave, { notFound: true }, TTL_CACHE_NEGATIVO_SEGUNDOS);
    this.loggar(parada.id, 'not_found', google.buscas, false);
    await this.atualizarParada(parada.id, null, 'not_found', coordsArea);
    return { stopId: parada.id, placeId: null, fonte: 'not_found', buscasGoogle: google.buscas };
  }

  /** O place gravado (cache) ainda é um bom casamento para esta parada? Lugar inexistente → não. */
  private async lugarConfere(
    placeId: string,
    alvos: string[],
    nomeCidade: string | null,
    referencia: { lat: number | null; lng: number | null } | null,
  ): Promise<boolean> {
    try {
      const linhas = await this.dados.query<{ name: string; latitude: string | number | null; longitude: string | number | null }[]>(
        `SELECT name, latitude, longitude FROM catalog.places WHERE id = $1`,
        [placeId],
      );
      const lugar = linhas?.[0];
      if (!lugar) return false;
      return (
        alvos.some((alvo) => lugarERelevante(alvo, lugar.name, nomeCidade)) &&
        lugarPertoDaCidade(referencia, { lat: numero(lugar.latitude), lng: numero(lugar.longitude) })
      );
    } catch {
      return false;
    }
  }

  private async buscarNoCatalogo(
    nome: string,
    cityId: string | null,
    lat: number | null,
    lng: number | null,
    referencia: { lat: number | null; lng: number | null } | null = null,
    nomeCidade: string | null = null,
  ): Promise<{ placeId: string; googlePlaceId: string | null; lat: number | null; lng: number | null } | null> {
    const chaveNome = normalizarChaveLugar(nome);
    if (!chaveNome) return null;
    const linhas = await this.listarCandidatosCatalogo(nome, cityId, nomeCidade);
    // KAN-192 (QA 10545) + KAN-335: nome exato > menos tokens extras > proximidade.
    const equivalentes = linhas
      .filter((l) => lugarERelevante(nome, l.name, nomeCidade))
      .filter((l) => lugarPertoDaCidade(referencia, { lat: numero(l.latitude), lng: numero(l.longitude) }))
      .sort((a, b) => {
        const ex = Number(normalizarChaveLugar(b.name) === chaveNome) - Number(normalizarChaveLugar(a.name) === chaveNome);
        if (ex !== 0) return ex;
        return contarTokensExtras(nome, a.name, nomeCidade) - contarTokensExtras(nome, b.name, nomeCidade);
      });
    const comDistancia = equivalentes.filter((l) => {
      if (lat == null || lng == null) return true;
      const plat = numero(l.latitude);
      const plng = numero(l.longitude);
      if (plat == null || plng == null) return true;
      return distanciaMetros(lat, lng, plat, plng) <= DISTANCIA_BD_MAX_M;
    });
    const exato = (l: { name: string }) => normalizarChaveLugar(l.name) === chaveNome;
    const escolhido = (lat != null && lng != null
      ? [...comDistancia].sort((a, b) => {
          const da = distanciaOpcional(lat, lng, a.latitude, a.longitude);
          const db = distanciaOpcional(lat, lng, b.latitude, b.longitude);
          return (
            Number(exato(b)) - Number(exato(a)) ||
            contarTokensExtras(nome, a.name, nomeCidade) - contarTokensExtras(nome, b.name, nomeCidade) ||
            da - db
          );
        })
      : comDistancia)[0];
    if (!escolhido) return null;
    return {
      placeId: escolhido.id,
      googlePlaceId: escolhido.google_place_id,
      lat: numero(escolhido.latitude),
      lng: numero(escolhido.longitude),
    };
  }

  private async listarCandidatosCatalogo(
    nome: string,
    cityId: string | null,
    nomeCidade: string | null = null,
  ): Promise<{ id: string; name: string; latitude: string | number | null; longitude: string | number | null; google_place_id: string | null }[]> {
    type Linha = { id: string; name: string; latitude: string | number | null; longitude: string | number | null; google_place_id: string | null };
    const sqlBase = `
      SELECT p.id, p.name, p.latitude, p.longitude, r.external_id AS google_place_id
      FROM catalog.places p
      LEFT JOIN catalog.place_external_references r
        ON r.place_id = p.id AND r.provider = 'google_places'
      WHERE p.status = 'active'
        AND p.name NOT LIKE '[%'`;
    const filtroCidade = cityId ? ' AND p.city_id = $1' : '';
    const base = cityId ? [cityId] : [];
    const n = base.length;
    if (cityId) {
      try {
        const porUnaccent = await this.dados.query<Linha[]>(
          `${sqlBase} AND p.city_id = $1 AND lower(unaccent(p.name)) = lower(unaccent($2)) LIMIT 20`,
          [cityId, nome.slice(0, 255)],
        );
        if (porUnaccent.length > 0) return porUnaccent;
        // KAN-282: o catálogo tem lugares com city_id nulo. O nome exato vale antes do Google.
        const semCidade = await this.dados.query<Linha[]>(
          `${sqlBase} AND p.city_id IS NULL AND lower(unaccent(p.name)) = lower(unaccent($1)) LIMIT 20`,
          [nome.slice(0, 255)],
        );
        if (semCidade.length > 0) return semCidade;
      } catch {
        /* unaccent pode não existir */
      }
    }
    // KAN-192 (QA 10545): candidatos pelas palavras distintivas do nome (não pelos 80 primeiros por ordem alfabética).
    const padroes = tokensDistintivos(nome, nomeCidade).slice(0, 6).map((tk) => `%${tk}%`);
    if (padroes.length > 0) {
      try {
        const porToken = await this.dados.query<Linha[]>(
          `${sqlBase}${filtroCidade} AND lower(unaccent(p.name)) LIKE ANY($${n + 1}::text[]) ORDER BY p.name LIMIT 200`,
          [...base, padroes],
        );
        if (porToken.length > 0) return porToken;
      } catch {
        try {
          const porTokenSimples = await this.dados.query<Linha[]>(
            `${sqlBase}${filtroCidade} AND lower(p.name) LIKE ANY($${n + 1}::text[]) ORDER BY p.name LIMIT 200`,
            [...base, padroes],
          );
          if (porTokenSimples.length > 0) return porTokenSimples;
        } catch {
          /* segue para a listagem simples */
        }
      }
    }
    return this.dados.query(`${sqlBase}${filtroCidade} ORDER BY p.name LIMIT 80`, base);
  }

  /**
   * KAN-192 (retrabalho AC-O5): até [MAX_BUSCAS_TEXTO] textSearch (nome do lugar,
   * núcleo + cidade, título). O nearby de 200 m só entra quando a 1.ª busca vem vazia.
   * Entre os relevantes prefere o que tem foto.
   */
  private async buscarNoGoogle(
    consultas: string[],
    alvos: string[],
    lat: number | null,
    lng: number | null,
    cidade: CidadeRef | null,
    cidadeDaParada: string | null,
    referencia: { lat: number | null; lng: number | null } | null = null,
  ): Promise<{ lugar: ResultadoGooglePlace | null; buscas: number; soLonge?: boolean; coordsFallback?: { lat: number; lng: number } | null }> {
    if (!this.google || consultas.length === 0) return { lugar: null, buscas: 0 };
    const biasLat = lat ?? cidade?.lat ?? null;
    const biasLng = lng ?? cidade?.lng ?? null;
    if (biasLat == null || biasLng == null) return { lugar: null, buscas: 0 };
    const nomeCidade = cidade?.name ?? cidadeDaParada;
    // KAN-153 (QA 10564): resultados com o nome certo, mas longe; só conta se TODOS ficam além do bate-volta.
    let relevantesLonge = 0;
    let relevantesNaoLonge = 0;
    const escolher = (items: ResultadoGooglePlace[]): ResultadoGooglePlace | null => {
      const comNome = items
        .filter((item) => !resultadoSoLocalidade(item.types))
        .filter((item) => alvos.some((alvo) => lugarERelevante(alvo, item.name, nomeCidade)));
      // KAN-192 (retrabalho 10456): na cidade do dia (exclui «Aeroporto de Belém» do Pará).
      const relevantes = comNome.filter((item) => lugarPertoDaCidade(referencia, { lat: item.lat ?? null, lng: item.lng ?? null }));
      for (const item of comNome) {
        if (relevantes.includes(item)) continue;
        const longe =
          !!referencia && referencia.lat != null && referencia.lng != null && item.lat != null && item.lng != null &&
          distanciaMetros(referencia.lat, referencia.lng, item.lat, item.lng) > DISTANCIA_BATE_VOLTA_MAX_KM * 1000;
        if (longe) relevantesLonge += 1;
        else relevantesNaoLonge += 1;
      }
      if (relevantes.length === 0) return null;
      const ordenados = [...relevantes].sort((a, b) => {
        const ea = Math.min(...alvos.map((alvo) => contarTokensExtras(alvo, a.name, nomeCidade)));
        const eb = Math.min(...alvos.map((alvo) => contarTokensExtras(alvo, b.name, nomeCidade)));
        if (ea !== eb) return ea - eb;
        const fa = a.photoReference ? 1 : 0;
        const fb = b.photoReference ? 1 : 0;
        if (fa !== fb) return fb - fa;
        return (b.userRatingsTotal ?? 0) - (a.userRatingsTotal ?? 0);
      });
      return ordenados[0] ?? null;
    };
    let coordsFallback: { lat: number; lng: number } | null = null;

    let buscas = 0;
    for (const [indice, query] of consultas.entries()) {
      buscas += 1;
      const texto = await comTimeout(
        this.google.textSearch({
          query,
          lat: biasLat,
          lng: biasLng,
          idioma: this.idioma,
          page: 1,
          pageSize: 5,
        }),
        TIMEOUT_BUSCA_MS,
      );
      const items = (texto?.items ?? []) as ResultadoGooglePlace[];
      if (!coordsFallback) {
        const geoNaCidade = items.find(
          (item) =>
            item.lat != null &&
            item.lng != null &&
            lugarPertoDaCidade(referencia, { lat: item.lat, lng: item.lng }),
        );
        if (geoNaCidade && geoNaCidade.lat != null && geoNaCidade.lng != null) {
          coordsFallback = { lat: geoNaCidade.lat, lng: geoNaCidade.lng };
        }
      }
      const achado = escolher(items);
      if (achado) return { lugar: achado, buscas };
      if (indice === 0 && items.length === 0) {
        buscas += 1;
        const perto = await comTimeout(
          this.google.nearby({
            lat: biasLat,
            lng: biasLng,
            idioma: this.idioma,
            page: 1,
            pageSize: 5,
            radiusM: RAIO_NEARBY_M,
          }),
          TIMEOUT_BUSCA_MS,
        );
        const pertoAchado = escolher((perto?.items ?? []) as ResultadoGooglePlace[]);
        if (pertoAchado) return { lugar: pertoAchado, buscas };
      }
    }
    return { lugar: null, buscas, soLonge: relevantesLonge > 0 && relevantesNaoLonge === 0, coordsFallback };
  }

  /** KAN-153 (QA 10564): apaga a parada e as transferências que a referenciam. */
  private async removerParada(stopId: string): Promise<void> {
    await this.dados.query(
      `DELETE FROM itinerary.itinerary_transfers WHERE from_stop_id = $1 OR to_stop_id = $1`,
      [stopId],
    );
    await this.dados.query(`DELETE FROM itinerary.itinerary_stops WHERE id = $1`, [stopId]);
  }

  private async persistirDoGoogle(hit: ResultadoGooglePlace, cityId: string | null): Promise<string> {
    const base: PayloadUpsertOsm = {
      placeId: idEstavelGoogle(hit.placeId),
      provider: 'google_places',
      externalId: hit.placeId,
      osmType: 'google',
      osmId: hit.placeId,
      name: hit.name,
      lat: hit.lat,
      lng: hit.lng,
      categorySlug: slugDeTypesGoogle(hit.types),
      cityName: null,
      countryCode: null,
      neighborhood: null,
      line1: hit.address ?? null,
      displayName: hit.address ?? hit.name,
      idioma: this.idioma === 'en' || this.idioma === 'es' ? this.idioma : 'pt-BR',
      googlePhotoReference: hit.photoReference ?? null,
      rating: hit.rating ?? null,
      userRatingsTotal: hit.userRatingsTotal ?? null,
      types: hit.types,
    };
    const enriquecido = this.google ? await enriquecerUpsertGoogle(this.google, base) : base;
    const placeId = await this.catalogo!.upsertDeOsm(enriquecido);
    if (cityId) {
      await this.dados.query(`UPDATE catalog.places SET city_id = COALESCE(city_id, $2) WHERE id = $1`, [
        placeId,
        cityId,
      ]);
    }
    try {
      await this.catalogo!.enfileirarUpsertOsm(enriquecido, 'catalog.place_upsert');
    } catch {
      /* outbox/Kafka opcional */
    }
    return placeId;
  }

  private async resolverCidade(nome: string | null, destinos: CidadeRef[] = []): Promise<CidadeRef | null> {
    const chave = normalizarChaveLugar(nome ?? '');
    const doDestino = chave ? destinos.find((d) => normalizarChaveLugar(d.name) === chave || mesmaCidade(d.name, nome)) : undefined;
    if (doDestino) return doDestino;
    const fallback = destinos.find((d) => d.lat != null && d.lng != null) ?? destinos[0] ?? null;
    // Parada sem cidade: o destino principal da viagem.
    if (!chave) return fallback;
    // KAN-192 (QA 10545): cidade fora dos destinos (bate-volta) procura-se em geography.cities por nome.
    // Se não for resolvida NÃO herda o destino: «Castelo de São Jorge» (Lisboa) não pode casar com um lugar do Porto.
    return this.cidadePorNome(nome as string);
  }

  /** Procura a cidade por nome (sem acento, com alias Lisbon/Lisboa), sem listar as N primeiras; entre homónimos, a primeira. */
  private async cidadePorNome(nome: string): Promise<CidadeRef | null> {
    const chaves = [...new Set([normalizarChaveLugar(nome), chaveCidade(nome)].filter(Boolean))];
    type Linha = { id: string; name: string; latitude: string | number | null; longitude: string | number | null };
    let linhas: Linha[] = [];
    try {
      linhas = await this.dados.query<Linha[]>(
        `SELECT id, name, latitude, longitude FROM geography.cities WHERE lower(unaccent(name)) = ANY($1::text[]) LIMIT 10`,
        [chaves],
      );
    } catch {
      try {
        linhas = await this.dados.query<Linha[]>(
          `SELECT id, name, latitude, longitude FROM geography.cities WHERE lower(name) = ANY($1::text[]) LIMIT 10`,
          [chaves],
        );
      } catch {
        linhas = [];
      }
    }
    const hit = (linhas ?? []).find((c) => chaves.includes(normalizarChaveLugar(c.name)) || mesmaCidade(c.name, nome));
    if (!hit) return null;
    return { id: hit.id, name: hit.name, lat: numero(hit.latitude), lng: numero(hit.longitude) };
  }

  private async atualizarParada(
    id: string,
    placeId: string | null,
    status: 'ready' | 'not_found',
    coords?: { lat: number | null; lng: number | null } | null,
  ): Promise<void> {
    if (coords && coords.lat != null && coords.lng != null) {
      await this.dados.query(
        `UPDATE itinerary.itinerary_stops
            SET place_id = $2,
                enrichment_status = $3,
                location_lat = COALESCE(location_lat, $4),
                location_lng = COALESCE(location_lng, $5)
          WHERE id = $1`,
        [id, placeId, status, coords.lat, coords.lng],
      );
      return;
    }
    await this.dados.query(
      `UPDATE itinerary.itinerary_stops
          SET place_id = $2, enrichment_status = $3
        WHERE id = $1`,
      [id, placeId, status],
    );
  }

  private async marcarNaoEncontrada(parada: ParadaAlvo, buscas: number, _motivo: string): Promise<ResultadoResolucao> {
    this.loggar(parada.id, 'not_found', buscas, false);
    await this.atualizarParada(parada.id, null, 'not_found');
    return { stopId: parada.id, placeId: null, fonte: 'not_found', buscasGoogle: buscas };
  }

  private async lerCache(chave: string): Promise<string | null> {
    if (!this.cache) return null;
    return this.cache.get(chave);
  }

  private async gravarCache(chave: string, valor: object, ttl: number): Promise<void> {
    if (!this.cache) return;
    await this.cache.set(chave, JSON.stringify(valor), ttl);
  }

  private loggar(stopId: string, fonte: FonteResolucao, buscasGoogle: number, cacheHit: boolean): void {
    this.log.log(
      JSON.stringify({
        stopId,
        fonte,
        buscasGoogle,
        cacheHit,
        ttlCache: fonte === 'not_found' && !cacheHit ? TTL_CACHE_NEGATIVO_SEGUNDOS : this.ttlPositivoSegundos,
      }),
    );
  }
}

function numero(valor: string | number | null | undefined): number | null {
  if (valor == null || valor === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

function distanciaOpcional(
  lat: number,
  lng: number,
  plat: string | number | null,
  plng: string | number | null,
): number {
  const a = numero(plat);
  const b = numero(plng);
  if (a == null || b == null) return Number.POSITIVE_INFINITY;
  return distanciaMetros(lat, lng, a, b);
}
