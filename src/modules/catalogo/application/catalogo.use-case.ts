import { dicaDeCidade, dicaDeCidadeDeReferencias, nomeCidadeLocalizado } from '../domain/cidade-do-lugar';
import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { kafkaConfig } from '../../../config/kafka.config';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import {
  categoriaPorSlug,
  idEstavelCategoria,
  idEstavelGoogle,
  idEstavelOsm,
  slugDeTagsOsm,
  slugDeTypesGoogle,
} from '../domain/categoria-lugar';
import { nomeVisivel, textoCanonico } from '../domain/aliases-lugar';
import {
  classificarTipoEntidadeBusca,
  normalizarTermoBusca,
  ordenarPorRelevanciaBusca,
  rotuloTipoEntidadeBusca,
  TipoEntidadeBusca,
} from '../domain/relevancia-busca';
import { cidadesDaBusca, itensDasCidades, normalizarCidadesPedido } from '../domain/cidades-da-busca';
import { CACHE_BUSCA_CATALOGO, CacheBuscaCatalogo } from '../domain/ports/cache-busca.port';
import {
  CATALOGO,
  CatalogoRepositorio,
  DicaLida,
  DistribuicaoNota,
  IdiomaCatalogo,
  LugarBuscado,
  LugarLido,
  PaginaDeLugares,
  PayloadUpsertOsm,
  ReviewLida,
} from '../domain/ports/catalogo.port';
import { GOOGLE_PLACES, GooglePlacesCliente, ResultadoGooglePlace } from '../domain/ports/google-places.port';
import { OSM_BUSCA, OsmBuscaCliente, ResultadoOsm } from '../domain/ports/osm.port';
import { enriquecerUpsertGoogle } from './enriquecer-upsert-google';

/** Timeout curto na resolução de capa (KAN-160: Champ de Mars < 3 s). */
const CAPA_PASSO_MS = 2_500;

export type CapaResolvida = { bytes: Buffer; mime: string };
export class LugarAusenteError extends Error {
  constructor() {
    super('ausente');
    this.name = 'LugarAusenteError';
  }
}

export class DicaAusenteError extends Error {
  constructor() {
    super('dica');
    this.name = 'DicaAusenteError';
  }
}

export class NaoAutenticadoError extends Error {
  constructor() {
    super('auth');
    this.name = 'NaoAutenticadoError';
  }
}

export class MidiaAusenteError extends Error {
  constructor() {
    super('ausente');
    this.name = 'MidiaAusenteError';
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDIOMAS = ['pt-BR', 'en', 'es'] as const;
/** Página padrão / máx.: 50 (Google Places). */
const PAGE_SIZE = 50;
const PAGE_SIZE_MAX = 50;

@Injectable()
export class CatalogoUseCase {
  private readonly log = new Logger(CatalogoUseCase.name);

  constructor(
    @Inject(CATALOGO) private readonly catalogo: CatalogoRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(GOOGLE_PLACES) private readonly google: GooglePlacesCliente,
    @Inject(OSM_BUSCA) private readonly osm: OsmBuscaCliente,
    @Inject(CACHE_BUSCA_CATALOGO) private readonly cache: CacheBuscaCatalogo,
    @Inject(kafkaConfig.KEY) private readonly kafka: ConfigType<typeof kafkaConfig>,
    @Inject(DataSource) private readonly dados: DataSource,
  ) {}

  /**
   * Lugares vêm do Google Places (cidades/países continuam em geography).
   * Sem `q`: nearby 50 mais próximos **só** restaurantes / atrações / históricos.
   * Com `q`: text search com bias de localização (qualquer tipo).
   * Com usuário autenticado e `q`, grava sinal para o feed “Para você”.
   */
  async buscar(
    texto: string | undefined,
    idioma: string | undefined,
    page: string | number | undefined,
    pageSize: string | number | undefined,
    lat?: string | number,
    lng?: string | number,
    userId?: string | null,
    city?: string | string[] | null,
    cities?: string[],
    tripId?: string,
    category?: string,
  ): Promise<PaginaDeLugares> {
    const pedidas = normalizarCidadesPedido(city, cities);
    let efetivas = pedidas;
    if (efetivas.length === 0 && tripId && userId) {
      efetivas = cidadesDaBusca([], await this.nomesDasCidadesDaViagem(tripId, userId));
    }
    if (efetivas.length > 1) {
      return this.buscarVarias(texto, idioma, page, pageSize, lat, lng, efetivas, category);
    }
    const cidadeTxt = (efetivas[0] ?? '').trim().slice(0, 80);
    const temCoord = coordenadaValida(lat, lng);
    // KAN-214: sem lat/lng, o fallback era São Paulo e «Porto» virava Porto Geral.
    const ancora = !temCoord && cidadeTxt ? await this.ancoraDaCidade(cidadeTxt) : null;
    const coordenadas = ancora
      ? { lat: ancora.lat, lng: ancora.lng }
      : coordenadasDe(lat, lng);
    const textoPedido = textoCanonico(texto?.trim().slice(0, 80) ?? '').slice(0, 80);
    const textoEfetivo =
      ancora && textoPedido.toLowerCase() === ancora.nome.toLowerCase() ? '' : textoPedido;
    const cidadeConsulta = ancora ? `${ancora.nome}, ${ancora.pais}` : cidadeTxt;
    const busca = consultaComCidade(textoEfetivo, cidadeConsulta);
    const idiomaOk = idiomaDe(idioma);
    const pagina = paginaDe(page);
    const tamanho = tamanhoDe(pageSize);

    // KAN-356: sem coordenadas válidas e sem texto, não há como fazer busca por proximidade.
    if (!coordenadas && busca.length === 0) {
      return { items: [], total: 0, page: pagina, pageSize: tamanho };
    }

    // Busca de texto sem localização: 0,0 só como parâmetro sem viés para o Google;
    // a distância é removida da resposta (KAN-356).
    const geo = coordenadas ?? { lat: 0, lng: 0 };

    if (userId && busca.length >= 2 && pagina === 1) {
      void this.registrarBusca(userId, busca, geo.lat, geo.lng);
    }

    const nomePedido = (ancora?.nome ?? cidadeTxt).trim();
    // KAN-356: sem coordenada não há distância (nunca calcular a partir de 0,0).
    const semDistancia = (pagina: PaginaDeLugares): PaginaDeLugares =>
      coordenadas ? pagina : { ...pagina, items: pagina.items.map((i) => ({ ...i, distanceKm: null })) };
    const soDaCidade = (paginaIn: PaginaDeLugares): PaginaDeLugares => {
      const pagina = semDistancia(paginaIn);
      if (!nomePedido) return pagina;
      const items = itensDaCidade(pagina.items, nomePedido);
      return items.length === pagina.items.length ? pagina : { ...pagina, items, total: items.length };
    };

    const chaveCache = hashBusca({
      src: 'google',
      q: busca,
      // v3: city_id/cityName opcionais na lista (preenche quando houver).
      // KAN-359 (QA 11094): v4 descarta páginas gravadas antes da cidade localizada (Rome → Roma).
      filtro: category === 'lodging' ? 'text-lodging-v2' : busca.length === 0 ? 'nearby-inicial-v4' : 'text-v5',
      idioma: idiomaOk,
      page: pagina,
      pageSize: tamanho,
      lat: geo.lat,
      lng: geo.lng,
    });
    const cached = await this.cache.ler(chaveCache);
    if (cached) {
      const base = soDaCidade(await this.semOcultos(apresentarPagina(localizarCidadesDaPagina(cached, idiomaOk))));
      return busca.length > 0 ? this.ordenarEEnriquecerBusca(base, textoPedido, idiomaOk, false) : base;
    }

    const googlePage =
      busca.length === 0
        ? await this.google.nearby({
            lat: geo.lat,
            lng: geo.lng,
            idioma: idiomaOk,
            page: pagina,
            pageSize: tamanho,
          })
        : await this.google.textSearch({
            query: busca,
            lat: geo.lat,
            lng: geo.lng,
            idioma: idiomaOk,
            page: pagina,
            pageSize: tamanho,
            includedType: category === 'lodging' ? 'lodging' : undefined,
          });

    if (googlePage.items.length === 0) {
      // Google sem billing/key/erro → OSM (digitação) ou base local (nearby vazio).
      if (busca.length > 0) {
        const osm = soDaCidade(await this.semOcultos(await this.buscarOsmFallback(busca, idiomaOk, pagina, tamanho, geo)));
        return this.ordenarEEnriquecerBusca(osm, textoPedido, idiomaOk, !nomePedido && category !== 'lodging' && pagina === 1);
      }
      const local = await this.catalogo.buscar({
        texto: '',
        idioma: idiomaOk,
        page: pagina,
        pageSize: tamanho,
        lat: geo.lat,
        lng: geo.lng,
      });
      const apresentado = soDaCidade(await this.semOcultos(apresentarPagina(local)));
      await this.cache.gravar(chaveCache, apresentado);
      return apresentado;
    }

    // KAN-357: o Google não sabe do arquivamento; tira arquivados/não listados
    // (por id estável e por place_id externo) antes de gravar e devolver.
    const ocultos = await this.lerOcultos(
      googlePage.items.map((h) => idEstavelGoogle(h.placeId)),
      googlePage.items.map((h) => h.placeId),
    );
    const items: LugarBuscado[] = [];
    for (const hit of googlePage.items) {
      if (ocultos.ids.has(idEstavelGoogle(hit.placeId)) || ocultos.externos.has(hit.placeId)) continue;
      items.push(await this.deGoogleHit(hit, idiomaOk, geo));
    }

    const paginaBase = soDaCidade(apresentarPagina(localizarCidadesDaPagina({
      items,
      total: items.length,
      page: pagina,
      pageSize: tamanho,
    }, idiomaOk)));
    const paginaOut = busca.length > 0
      ? await this.ordenarEEnriquecerBusca(paginaBase, textoPedido, idiomaOk, !nomePedido && category !== 'lodging' && pagina === 1)
      : paginaBase;
    await this.cache.gravar(chaveCache, paginaOut);
    return paginaOut;
  }

  /** KAN-408: enriquece com entidades geográficas (país/estado/cidade) e ordena por relevância hierárquica. */
  private async ordenarEEnriquecerBusca(
    pagina: PaginaDeLugares,
    termo: string,
    idioma: IdiomaCatalogo,
    incluirGeografia: boolean,
  ): Promise<PaginaDeLugares> {
    const termoOk = termo.trim();
    if (!termoOk) return pagina;
    const classificados: LugarBuscado[] = pagina.items.map((item) => {
      if (!item.name && !item.entityType) return item;
      const { entityType } = classificarTipoEntidadeBusca({
        entityType: item.entityType,
        categorySlug: item.categorySlug,
      });
      const catNome = item.categories?.[0]?.name ?? null;
      return {
        ...item,
        entityType,
        entityTypeLabel: item.entityTypeLabel ?? rotuloTipoEntidadeBusca(entityType, idioma, catNome, item.categorySlug),
      };
    });
    const combinados = [...classificados];
    if (incluirGeografia && termoOk.length >= 2) {
      const geoItems = await this.buscarEntidadesGeograficas(termoOk, idioma);
      const chaves = new Set(combinados.map((i) => `${i.entityType ?? ''}:${normalizarTermoBusca(i.name)}`));
      for (const g of geoItems) {
        const chave = `${g.entityType ?? ''}:${normalizarTermoBusca(g.name)}`;
        if (!chaves.has(chave)) {
          chaves.add(chave);
          combinados.push(g);
        }
      }
    }
    const ordenados = ordenarPorRelevanciaBusca(combinados, termoOk);
    return { ...pagina, items: ordenados, total: ordenados.length };
  }

  /** KAN-408: busca países, estados/regiões e cidades via repositório de catálogo. */
  private async buscarEntidadesGeograficas(termo: string, idioma: IdiomaCatalogo): Promise<LugarBuscado[]> {
    if (!this.catalogo.buscarEntidadesGeograficas) return [];
    try {
      return await this.catalogo.buscarEntidadesGeograficas(termo, idioma);
    } catch (erro) {
      this.log.warn(`buscarEntidadesGeograficas falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return [];
    }
  }

  /** KAN-357: ids/place_ids externos arquivados ou não listados no catálogo. */
  private async lerOcultos(ids: string[], externos: string[]): Promise<{ ids: Set<string>; externos: Set<string> }> {
    const vazio = { ids: new Set<string>(), externos: new Set<string>() };
    if (!this.catalogo.ocultos || (ids.length === 0 && externos.length === 0)) return vazio;
    try {
      return await this.catalogo.ocultos(ids, externos);
    } catch (erro) {
      this.log.warn(`ocultos falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return vazio;
    }
  }

  /** KAN-357: aplica o filtro de arquivados a uma página já montada (cache, OSM, base local). */
  private async semOcultos(pagina: PaginaDeLugares): Promise<PaginaDeLugares> {
    if (pagina.items.length === 0) return pagina;
    const ocultos = await this.lerOcultos(pagina.items.map((i) => i.id), []);
    if (ocultos.ids.size === 0) return pagina;
    const items = pagina.items.filter((i) => !ocultos.ids.has(i.id));
    return { ...pagina, items, total: Math.max(0, pagina.total - (pagina.items.length - items.length)) };
  }

  /** Várias cidades: uma busca por cidade e a união, sem lugar de cidade fora da lista. */
  private async buscarVarias(
    texto: string | undefined,
    idioma: string | undefined,
    page: string | number | undefined,
    pageSize: string | number | undefined,
    lat: string | number | undefined,
    lng: string | number | undefined,
    cidades: string[],
    category?: string,
  ): Promise<PaginaDeLugares> {
    const paginas: PaginaDeLugares[] = [];
    for (const nome of cidades) {
      paginas.push(await this.buscar(texto, idioma, page, pageSize, lat, lng, null, nome, undefined, undefined, category));
    }
    const porId = new Map<string, LugarBuscado>();
    for (const pagina of paginas) {
      for (const item of pagina.items) porId.set(item.id, item);
    }
    const items = itensDasCidades([...porId.values()], cidades);
    return {
      items,
      total: items.length,
      page: paginaDe(page),
      pageSize: tamanhoDe(pageSize),
    };
  }

  /** Cidades da viagem só para quem participa. Fora isso, lista vazia (não vaza destino). */
  private async nomesDasCidadesDaViagem(tripId: string, userId: string): Promise<string[]> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tripId)) return [];
    try {
      const linhas = await this.dados.query<{ nome: string | null }[]>(
        `SELECT COALESCE(ci.name, d.custom_name) AS nome
         FROM travel.trip_destinations d
         JOIN travel.trips t ON t.id = d.trip_id AND t.deleted_at IS NULL AND t.is_active
         LEFT JOIN travel.trip_participants p
           ON p.trip_id = t.id AND p.user_id = $2 AND p.removed_at IS NULL
         LEFT JOIN geography.cities ci ON ci.id = d.city_id
         WHERE d.trip_id = $1 AND (t.owner_user_id = $2 OR p.id IS NOT NULL)
         ORDER BY d.sort_order, d.id`,
        [tripId, userId],
      );
      return linhas.map((linha) => (linha.nome ?? '').trim()).filter(Boolean);
    } catch (erro) {
      this.log.warn(`nomesDasCidadesDaViagem falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return [];
    }
  }

  /**
   * Garante que o lugar exista em `catalog.places` (upsert a partir do pendente Redis).
   * Usado antes de review/post para evitar “Lugar não encontrado” com hits Google recentes.
   */
  async garantirNoBanco(id: string, idioma?: string): Promise<boolean> {
    if (!UUID.test(id)) return false;
    const idiomaOk = idiomaDe(idioma);
    const existente = await this.catalogo.lugar(id, idiomaOk);
    if (existente) return true;
    const pendente = await this.cache.lerPendente(id);
    if (!pendente) return false;
    const payload = pendente as unknown as PayloadUpsertOsm;
    try {
      const paraUpsert =
        payload.provider === 'google_places'
          ? await enriquecerUpsertGoogle(this.google, payload)
          : payload;
      await this.catalogo.upsertDeOsm(paraUpsert);
      await this.cache.apagarPendente(id);
    } catch (erro) {
      this.log.warn(`garantirNoBanco falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return false;
    }
    const depois = await this.catalogo.lugar(id, idiomaOk);
    return Boolean(depois);
  }

  async lugar(
    id: string,
    idioma: string | undefined,
    opcoes?: { refresh?: boolean; userId?: string | null },
  ): Promise<LugarLido> {
    if (!UUID.test(id)) throw new LugarAusenteError();
    const idiomaOk = idiomaDe(idioma);
    const userId = opcoes?.userId ?? null;
    const lugar = await this.catalogo.lugar(id, idiomaOk);
    if (lugar) {
      const ficha = await this.enriquecerFicha(await this.comCidade(lugar, idiomaOk), userId);
      if (!opcoes?.refresh) return ficha;
      return this.completarSobDemanda(ficha, idiomaOk, userId);
    }

    const pendente = await this.cache.lerPendente(id);
    if (pendente) {
      const payload = pendente as unknown as PayloadUpsertOsm;
      try {
        const paraUpsert =
          payload.provider === 'google_places'
            ? await enriquecerUpsertGoogle(this.google, payload)
            : payload;
        await this.catalogo.upsertDeOsm(paraUpsert);
        await this.cache.apagarPendente(id);
      } catch (erro) {
        this.log.warn(`Upsert síncrono falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      }
      const depois = await this.catalogo.lugar(id, idiomaOk);
      if (depois) return this.enriquecerFicha(depois, userId);

      if (payload.provider === 'google_places') {
        const detalhe = await this.google.detalhes(payload.externalId, idiomaOk);
        if (detalhe) return this.enriquecerFicha(fichaGoogle(payload.placeId, detalhe, idiomaOk), userId);
      }
      return this.enriquecerFicha(fichaSkeleton(payload, idiomaOk), userId);
    }

    throw new LugarAusenteError();
  }

  /**
   * KAN-179: lugar gravado sem `city_id` (seed/Google/OSM) vinha com cityName/cityId
   * nulos no detalhe, enquanto a lista mostrava a cidade. Resolve pela coordenada
   * (cidade mais próxima da geografia), sem gravar e sem inventar quando não há.
   */
  private async comCidade(lugar: LugarLido, idioma: IdiomaCatalogo): Promise<LugarLido> {
    if (lugar.cityId || lugar.latitude == null || lugar.longitude == null || !this.catalogo.cidadeMaisProxima) return lugar;
    let cidade: { id: string; name: string } | null = null;
    try {
      // KAN-179 (QA 11157): combina endereço local + displayName do provider_metadata (OSM/Google).
      const dica = dicaDeCidade(
        ...(lugar.addresses ?? []).flatMap((e) => [e.line1, e.neighborhood, e.postalCode]),
        ...dicaDeCidadeDeReferencias(lugar.externalReferences),
      );
      cidade = dica
        ? await this.catalogo.cidadeMaisProxima(lugar.latitude, lugar.longitude, idioma, dica)
        : await this.catalogo.cidadeMaisProxima(lugar.latitude, lugar.longitude, idioma);
    } catch (erro) {
      this.log.warn(`cidadeMaisProxima falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
    if (!cidade) return lugar;
    if (this.catalogo.atualizarCidadeSeVazia) {
      try {
        await this.catalogo.atualizarCidadeSeVazia(lugar.id, cidade.id);
      } catch {
        // persistência opcional
      }
    }
    return {
      ...lugar,
      cityId: cidade.id,
      cityName: cidade.name,
      addresses: (lugar.addresses ?? []).map((e) => (e.cityId ? e : { ...e, cityId: cidade.id })),
    };
  }

  /**
   * KAN-276. Sem endereço e sem horário, consulta o Places uma vez.
   * Falha ou vazio fica em cache negativo por 24 h e a ficha volta como está.
   */
  private async completarSobDemanda(
    lugar: LugarLido,
    idioma: IdiomaCatalogo,
    userId: string | null,
  ): Promise<LugarLido> {
    const semEndereco = !(lugar.addresses ?? []).some((item) => (item.line1 ?? '').trim().length > 0);
    const semHorario =
      (lugar.openingHoursWeekdayText ?? []).length === 0 && (lugar.openingHours ?? []).length === 0;
    if (!semEndereco || !semHorario) return lugar;

    const chave = `ficha-vazia:${lugar.id}`;
    const marca = await this.cache.lerPendente(chave);
    if (marca) return lugar;

    const googleId =
      lugar.googlePlaceId ??
      lugar.externalReferences?.find((ref) => ehProviderGoogle(ref.provider))?.externalId ??
      null;
    if (!googleId) {
      await this.cache.gravarPendente(chave, { vazio: true }, 24 * 60 * 60);
      return lugar;
    }

    try {
      const detalhe = await this.google.detalhes(googleId, idioma);
      const temEndereco = (detalhe?.address ?? '').trim().length > 0;
      const temHorario = (detalhe?.openingHoursWeekdayText?.length ?? 0) > 0;
      if (!detalhe || (!temEndereco && !temHorario)) {
        await this.cache.gravarPendente(chave, { vazio: true }, 24 * 60 * 60);
        return lugar;
      }
      await this.catalogo.upsertDeOsm({
        placeId: lugar.id,
        provider: 'google_places',
        externalId: googleId,
        osmType: 'google',
        osmId: googleId,
        name: detalhe.name || lugar.name,
        lat: lugar.latitude ?? detalhe.lat,
        lng: lugar.longitude ?? detalhe.lng,
        categorySlug: lugar.categorySlug ?? slugDeTypesGoogle(detalhe.types, detalhe.primaryType),
        cityId: lugar.cityId ?? null,
        cityName: lugar.cityName ?? null,
        countryCode: null,
        neighborhood: lugar.addresses?.[0]?.neighborhood ?? null,
        line1: detalhe.address ?? null,
        displayName: detalhe.address ?? lugar.name,
        idioma,
        googlePhotoReference: detalhe.photos[0]?.reference ?? detalhe.photoReference ?? lugar.googlePhotoReference,
        rating: detalhe.rating ?? lugar.averageRating,
        userRatingsTotal: detalhe.userRatingsTotal ?? lugar.totalReviews,
        description: detalhe.description ?? lugar.description,
        phone: detalhe.phone ?? lugar.phone,
        website: detalhe.website ?? lugar.websiteUrl,
        priceLevel: detalhe.priceLevel ?? null,
        businessStatus: detalhe.businessStatus ?? null,
        types: detalhe.types,
        openingHoursWeekdayText: detalhe.openingHoursWeekdayText ?? [],
        openingHoursPeriods: detalhe.openingHoursPeriods ?? [],
        reviews: detalhe.reviews ?? [],
      });
      const gravado = await this.catalogo.lugar(lugar.id, idioma);
      if (gravado) return this.enriquecerFicha(gravado, userId);
      return lugar;
    } catch (erro) {
      this.log.warn(
        `Enriquecimento sob demanda falhou: ${erro instanceof Error ? erro.message : String(erro)}`,
      );
      await this.cache.gravarPendente(chave, { vazio: true }, 24 * 60 * 60);
      return lugar;
    }
  }

  /**
   * Marca ou desmarca «Útil» numa dica local do lugar.
   * A segunda marcação não soma de novo. Dica de outro lugar ou do Google → 404.
   */
  async marcarUtil(
    userId: string | null,
    placeId: string,
    tipId: string,
    marcar: boolean,
  ): Promise<{ helpfulCount: number; markedHelpfulByMe: boolean }> {
    if (!userId) throw new NaoAutenticadoError();
    if (!UUID.test(placeId) || !UUID.test(tipId)) throw new DicaAusenteError();
    const dicas = await this.dados.query<{ id: string }[]>(
      `SELECT id FROM catalog.place_community_tips WHERE id = $1 AND place_id = $2
       UNION ALL
       SELECT id FROM community.place_reviews
       WHERE id = $1 AND place_id = $2 AND status = 'published'
       LIMIT 1`,
      [tipId, placeId],
    );
    if (dicas.length === 0) throw new DicaAusenteError();
    if (marcar) {
      await this.dados.query(
        `INSERT INTO catalog.place_tip_helpful (user_id, tip_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, tip_id) DO NOTHING`,
        [userId, tipId],
      );
    } else {
      await this.dados.query(
        `DELETE FROM catalog.place_tip_helpful WHERE user_id = $1 AND tip_id = $2`,
        [userId, tipId],
      );
    }
    return this.contagemUtil(tipId, userId);
  }

  /** KAN-358: salva ou remove o lugar dos favoritos do usuário. */
  async salvarLugar(userId: string | null, placeId: string, salvar: boolean): Promise<void> {
    if (!userId) throw new NaoAutenticadoError();
    if (!UUID.test(placeId)) throw new LugarAusenteError();
    await this.catalogo.salvarLugar(userId, placeId, salvar);
  }

  /**
   * KAN-358 (QA 11061): lugares salvos da conta, com a ficha no idioma pedido.
   * Lugares que deixaram de existir são ignorados (não falham a lista).
   */
  async lugaresSalvos(
    userId: string | null,
    idioma: string | undefined,
    page: string | number | undefined,
    pageSize: string | number | undefined,
  ): Promise<{ items: LugarLido[]; total: number; page: number; pageSize: number }> {
    if (!userId) throw new NaoAutenticadoError();
    const p = Math.max(1, Math.min(1000, Number(page) || 1));
    const ps = Math.max(1, Math.min(50, Number(pageSize) || 20));
    if (!this.catalogo.idsSalvos) return { items: [], total: 0, page: p, pageSize: ps };
    const { ids, total } = await this.catalogo.idsSalvos(userId, p, ps);
    const fichas = await Promise.allSettled(ids.map((id) => this.lugar(id, idioma, { refresh: false, userId })));
    const items = fichas
      .filter((f): f is PromiseFulfilledResult<LugarLido> => f.status === 'fulfilled')
      .map((f) => ({ ...f.value, isSaved: true }));
    return { items, total, page: p, pageSize: ps };
  }

  /** KAN-358: lista reviews da comunidade para o chip de reviews. */
  async reviewsDoLugar(
    placeId: string,
    page: string | number | undefined,
    pageSize: string | number | undefined,
  ): Promise<{ items: ReviewLida[]; total: number; page: number; pageSize: number }> {
    if (!UUID.test(placeId)) throw new LugarAusenteError();
    const p = Math.max(1, Math.min(100, Number(page) || 1));
    const ps = Math.max(1, Math.min(50, Number(pageSize) || 20));
    const result = await this.catalogo.reviewsDeLugar(placeId, p, ps);
    return { ...result, page: p, pageSize: ps };
  }

  /** Completa ficha com reviews/horários Google em metadata + galeria conforme reviews locais. */
  private async enriquecerFicha(lugar: LugarLido, userId: string | null = null): Promise<LugarLido> {
    const refs = lugar.externalReferences ?? [];
    const midias = lugar.media ?? [];
    const tipsAtuais = lugar.communityTips ?? [];
    const googleRef = refs.find((r) => ehProviderGoogle(r.provider));
    const meta = (googleRef?.providerMetadata ?? {}) as Record<string, unknown>;
    const detalheMeta = (meta.detalhe ?? {}) as Record<string, unknown>;
    const reviewsMeta = (Array.isArray(meta.reviews) ? meta.reviews : []) as {
      authorName?: string | null;
      rating?: number | null;
      text?: string | null;
      relativeTime?: string | null;
    }[];
    const weekdayText = (
      Array.isArray(meta.openingHoursWeekdayText)
        ? meta.openingHoursWeekdayText
        : Array.isArray(detalheMeta.openingHoursWeekdayText)
          ? detalheMeta.openingHoursWeekdayText
          : []
    ) as string[];

    let localReviewsCount = lugar.localReviewsCount ?? 0;
    let ratingDistribution = distribuicaoZerada();
    let tipsLocais = tipsAtuais.filter((t) => t.source === 'mayahtrip');
    try {
      const locais = await this.dados.query<
        {
          id: string;
          user_id: string;
          rating: number | string;
          review_text: string | null;
          username: string | null;
          display_name: string | null;
        }[]
      >(
        `SELECT r.id, r.user_id, r.rating, r.review_text, p.username, p.display_name
         FROM community.place_reviews r
         LEFT JOIN identity.user_profiles p ON p.user_id = r.user_id
         WHERE r.place_id = $1 AND r.status = 'published' AND COALESCE(r.review_text, '') <> ''
         ORDER BY r.created_at DESC, r.id
         LIMIT 5`,
        [lugar.id],
      );
      const contagem = await this.dados.query<{ n: string }[]>(
        `SELECT count(*)::text AS n FROM community.place_reviews
         WHERE place_id = $1 AND status = 'published'`,
        [lugar.id],
      );
      localReviewsCount = Math.max(localReviewsCount, Number(contagem[0]?.n ?? 0) || 0);
      const grupos = await this.dados.query<{ estrelas: number | string; total: number | string }[]>(
        `SELECT r.rating::int AS estrelas, count(*)::int AS total
         FROM community.place_reviews r
         WHERE r.place_id = $1 AND r.status = 'published' AND r.rating BETWEEN 1 AND 5
         GROUP BY r.rating`,
        [lugar.id],
      );
      ratingDistribution = distribuicaoDe(grupos);
      if (locais.length > 0) {
        tipsLocais = locais.map((r) => ({
          id: r.id,
          userId: r.user_id,
          username: r.username,
          displayName: r.display_name,
          content: r.review_text ?? '',
          rating: Number(r.rating) || null,
          relativeTime: null,
          source: 'mayahtrip' as const,
        }));
      }
    } catch (erro) {
      this.log.debug(`Reviews locais: ${erro instanceof Error ? erro.message : String(erro)}`);
    }

    let tips = tipsLocais.length > 0 ? tipsLocais : tipsAtuais;
    if (tips.length === 0 && reviewsMeta.length > 0) {
      tips = reviewsMeta
        .filter((r) => (r.text ?? '').trim().length > 0)
        .slice(0, 5)
        .map((r, i) => ({
          id: idEstavelGoogle(`review:${googleRef?.externalId ?? lugar.id}:${i}`),
          userId: idEstavelGoogle(`reviewer:${googleRef?.externalId ?? lugar.id}:${i}`),
          username: null,
          displayName: r.authorName ?? null,
          content: (r.text ?? '').trim(),
          rating: r.rating ?? null,
          relativeTime: r.relativeTime ?? null,
          source: 'google_places' as const,
        }));
    }

    const googleMedia = midias.filter((m) => m.attribution === 'Google Places');
    const outrasMedia = midias.filter((m) => m.attribution !== 'Google Places');
    const galleryMedia =
      localReviewsCount > 0
        ? outrasMedia
        : outrasMedia.length > 0
          ? [...outrasMedia, ...googleMedia].slice(0, 12)
          : googleMedia.slice(0, 12);

    let isSaved = false;
    if (userId) {
      try {
        isSaved = await this.catalogo.isSalvo(userId, lugar.id);
      } catch {
        // isSaved permanece false se a consulta falhar
      }
    }

    return {
      ...lugar,
      isSaved,
      externalReferences: refs,
      media: midias,
      source: googleRef ? 'google_places' : lugar.source,
      googlePlaceId: googleRef?.externalId ?? lugar.googlePlaceId ?? null,
      googlePhotoReference:
        fotoRefDeMeta(meta) ?? lugar.googlePhotoReference ?? null,
      openingHoursWeekdayText: weekdayText.length > 0 ? weekdayText : lugar.openingHoursWeekdayText,
      communityTips: await this.anexaUtil(tips, userId),
      localReviewsCount,
      ratingDistribution,
      galleryMedia,
      mediaCount: Math.max(lugar.mediaCount ?? 0, galleryMedia.length),
    };
  }

  /** Contagem «Útil» só nas dicas locais. Review do Google fica sem o campo. */
  private async anexaUtil(tips: DicaLida[], userId: string | null): Promise<DicaLida[]> {
    const locais = tips.filter((t) => t.source !== 'google_places');
    if (locais.length === 0) return tips;
    const mapa = new Map<string, { n: number; mine: boolean }>();
    try {
      const linhas = await this.dados.query<{ tip_id: string; n: number | string; mine: boolean }[]>(
        `SELECT h.tip_id, count(*)::int AS n,
                bool_or($2::uuid IS NOT NULL AND h.user_id = $2::uuid) AS mine
         FROM catalog.place_tip_helpful h
         WHERE h.tip_id = ANY($1::uuid[])
         GROUP BY h.tip_id`,
        [locais.map((t) => t.id), userId],
      );
      for (const linha of linhas ?? []) {
        if (!linha?.tip_id) continue;
        const n = Number(linha.n);
        if (!Number.isFinite(n)) continue;
        mapa.set(linha.tip_id, { n, mine: linha.mine === true });
      }
    } catch (erro) {
      this.log.debug(`Útil das dicas: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
    return tips.map((t) =>
      t.source === 'google_places'
        ? t
        : {
            ...t,
            helpfulCount: mapa.get(t.id)?.n ?? 0,
            markedHelpfulByMe: mapa.get(t.id)?.mine ?? false,
          },
    );
  }

  private async contagemUtil(
    tipId: string,
    userId: string,
  ): Promise<{ helpfulCount: number; markedHelpfulByMe: boolean }> {
    const linhas = await this.dados.query<{ n: number | string; mine: boolean }[]>(
      `SELECT count(*)::int AS n, bool_or(user_id = $2::uuid) AS mine
       FROM catalog.place_tip_helpful
       WHERE tip_id = $1`,
      [tipId, userId],
    );
    const n = Number(linhas[0]?.n ?? 0);
    return { helpfulCount: Number.isFinite(n) ? n : 0, markedHelpfulByMe: linhas[0]?.mine === true };
  }

  async midia(lugarId: string, midiaId: string): Promise<{ bytes: Buffer; mime: string }> {
    if (!UUID.test(lugarId) || !UUID.test(midiaId)) throw new MidiaAusenteError();
    const chave = await this.catalogo.chaveDeMidia(lugarId, midiaId);
    if (chave) {
      const arquivo = await this.arquivos.ler(chave);
      if (arquivo) return arquivo;
    }
    const externa = await this.catalogo.urlExternaDeMidia(lugarId, midiaId);
    if (externa) {
      const baixada = await baixarUrlImagem(externa);
      if (baixada) return baixada;
    }
    throw new MidiaAusenteError();
  }

  /**
   * Capa (KAN-160): mídia local/externa → foto Google (se chave existir).
   * Sem foto real → 404 explícito (fallback visual fica no app). Nunca o PNG
   * placeholder partilhado de 39.752 bytes. Sem Unsplash (latência / chave 3ª).
   */
  async capa(lugarId: string, idioma: string | undefined): Promise<CapaResolvida> {
    if (!UUID.test(lugarId)) throw new MidiaAusenteError();

    let googlePlaceId: string | null = null;
    let photoRef: string | null = null;

    try {
      const lugar = await this.lugar(lugarId, idioma);
      googlePlaceId = lugar.googlePlaceId ?? null;
      photoRef = lugar.googlePhotoReference ?? null;
      const coverId = lugar.coverMediaId ?? lugar.media?.[0]?.id ?? null;
      if (coverId) {
        const arquivo = await comTimeout(this.midia(lugarId, coverId), CAPA_PASSO_MS);
        if (arquivo) return { bytes: arquivo.bytes, mime: arquivo.mime };
      }
      const externaCapa = lugar.media?.find((m) => m.externalUrl)?.externalUrl;
      if (externaCapa) {
        const baixada = await baixarUrlImagem(externaCapa, CAPA_PASSO_MS);
        if (baixada) return baixada;
      }
      const refExterna = lugar.externalReferences?.find((r) => ehProviderGoogle(r.provider));
      if (refExterna) googlePlaceId = refExterna.externalId;
      const meta = (refExterna?.providerMetadata ?? {}) as Record<string, unknown>;
      photoRef = fotoRefDeMeta(meta) ?? photoRef;
    } catch {
      const pendente = await this.cache.lerPendente(lugarId);
      if (pendente) {
        const p = pendente as unknown as PayloadUpsertOsm;
        if (ehProviderGoogle(p.provider)) {
          googlePlaceId = p.externalId;
          photoRef = p.googlePhotoReference ?? null;
        }
      } else {
        throw new MidiaAusenteError();
      }
    }

    if (!photoRef && googlePlaceId) {
      const detalhe = await comTimeout(this.google.detalhes(googlePlaceId, idiomaDe(idioma)), CAPA_PASSO_MS);
      photoRef = detalhe?.photos[0]?.reference ?? detalhe?.photoReference ?? null;
    }

    if (photoRef) {
      const foto = await comTimeout(this.google.foto(photoRef, 800), CAPA_PASSO_MS);
      if (foto) return foto;
    }

    throw new MidiaAusenteError();
  }

  /** Catálogo não tinha o lugar: busca no Google Places e ingere em catalog.places. */
  async ingerirLugarPorNome(nome: string, cidade: string | null): Promise<string | null> {
    const consulta = [nome.trim(), cidade?.trim()].filter((parte) => !!parte).join(', ');
    if (!consulta) return null;
    const ancora = cidade ? await this.ancoraDaCidade(cidade) : null;
    let pagina: { items: ResultadoGooglePlace[] };
    try {
      pagina = await this.google.textSearch({
        query: consulta,
        lat: ancora?.lat ?? 0,
        lng: ancora?.lng ?? 0,
        idioma: 'pt-BR',
        page: 1,
        pageSize: 5,
      });
    } catch {
      return null;
    }
    const hit = pagina.items.find((item) => item.name?.trim());
    if (!hit) return null;
    try {
      const ficha = await this.deGoogleHit(hit, 'pt-BR', { lat: hit.lat || ancora?.lat || 0, lng: hit.lng || ancora?.lng || 0 });
      return ficha.id;
    } catch {
      return null;
    }
  }

  private async deGoogleHit(
    hit: ResultadoGooglePlace,
    idioma: IdiomaCatalogo,
    coordenadas: { lat: number; lng: number },
  ): Promise<LugarBuscado> {
    const placeId = idEstavelGoogle(hit.placeId);
    const categorySlug = slugDeTypesGoogle(hit.types, hit.primaryType);
    const catMeta = categoriaPorSlug(categorySlug);
    const { entityType } = classificarTipoEntidadeBusca({
      googleTypes: hit.types,
      primaryType: hit.primaryType,
      categorySlug,
    });
    const entityTypeLabel = rotuloTipoEntidadeBusca(entityType, idioma, catMeta.nomes[idioma], categorySlug);
    const categoryId = idEstavelCategoria(categorySlug);
    const dist = distanciaKm(coordenadas.lat, coordenadas.lng, hit.lat, hit.lng);
    const cidade = await this.resolverCidade(hit.lat, hit.lng, idioma, hit.address ?? null);

    const payload: PayloadUpsertOsm = {
      placeId,
      provider: 'google_places',
      externalId: hit.placeId,
      osmType: 'google',
      osmId: hit.placeId,
      name: hit.name,
      lat: hit.lat,
      lng: hit.lng,
      categorySlug,
      cityId: cidade?.id ?? null,
      cityName: cidade?.name ?? null,
      countryCode: null,
      neighborhood: null,
      line1: hit.address ?? null,
      displayName: hit.address ?? hit.name,
      idioma,
      googlePhotoReference: hit.photoReference ?? null,
      rating: hit.rating ?? null,
      userRatingsTotal: hit.userRatingsTotal ?? null,
    };

    await this.cache.gravarPendente(placeId, payload as unknown as Record<string, unknown>);
    // Persistência síncrona: review / ficha não podem depender só do Kafka.
    try {
      await this.catalogo.upsertDeOsm(payload);
    } catch (erro) {
      this.log.warn(`Upsert síncrono Google Places falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
    try {
      await this.catalogo.enfileirarUpsertOsm(payload, this.kafka.topicPlaceUpsert);
    } catch (erro) {
      this.log.warn(`Outbox Google Places falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
    }

    return {
      id: placeId,
      slug: `gplace-${hit.placeId}`.slice(0, 180),
      name: hit.name,
      cityId: cidade?.id ?? null,
      cityName: cidade?.name ?? null,
      categories: [
        {
          id: categoryId,
          slug: categorySlug,
          name: catMeta.nomes[idioma],
          parentId: null,
        },
      ],
      categorySlug,
      averageRating: hit.rating ?? null,
      totalReviews: hit.userRatingsTotal ?? 0,
      mediaCount: hit.photoReference ? 1 : 0,
      coverMediaId: null,
      distanceKm: dist,
      source: 'google_places',
      skeleton: false,
      googlePlaceId: hit.placeId,
      googlePhotoReference: hit.photoReference ?? null,
      entityType,
      entityTypeLabel,
    };
  }

  /** Cidade do dia → centro geográfico, para não herdar o viés de São Paulo. */
  private async ancoraDaCidade(nome: string): Promise<{ nome: string; pais: string; lat: number; lng: number } | null> {
    try {
      const linhas = await this.dados.query<
        { nome: string; pais: string; latitude: string | number | null; longitude: string | number | null }[]
      >(
        `SELECT c.name AS nome, p.name AS pais, c.latitude, c.longitude
         FROM geography.cities c
         JOIN geography.countries p ON p.id = c.country_id
         WHERE lower(c.name) = lower($1)
         ORDER BY c.is_relevant DESC, c.relevant_sort ASC, c.is_popular DESC
         LIMIT 1`,
        [nome],
      );
      const linha = linhas[0];
      const lat = Number(linha?.latitude);
      const lng = Number(linha?.longitude);
      if (!linha || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return { nome: linha.nome, pais: linha.pais, lat, lng };
    } catch (erro) {
      this.log.warn(`ancoraDaCidade falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  /** Preenche cidade quando a geografia tem match; nearby/lista não exigem. */
  private async resolverCidade(
    lat: number,
    lng: number,
    idioma: IdiomaCatalogo,
    enderecoGoogle: string | null = null,
  ): Promise<{ id: string; name: string } | null> {
    if (!this.catalogo.cidadeMaisProxima) return null;
    try {
      return await this.catalogo.cidadeMaisProxima(lat, lng, idioma, enderecoGoogle);
    } catch (erro) {
      this.log.warn(`cidadeMaisProxima falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  private async buscarOsmFallback(
    busca: string,
    idiomaOk: IdiomaCatalogo,
    pagina: number,
    tamanho: number,
    coordenadas: { lat: number; lng: number },
  ): Promise<PaginaDeLugares> {
    if (pagina > 1) {
      return this.catalogo.buscar({
        texto: busca,
        idioma: idiomaOk,
        page: pagina,
        pageSize: tamanho,
        lat: coordenadas.lat,
        lng: coordenadas.lng,
      });
    }
    const [osmHits, local] = await Promise.all([
      this.osm.buscar(busca, {
        lat: coordenadas.lat,
        lng: coordenadas.lng,
        idioma: idiomaOk,
        limite: Math.max(tamanho, 15),
      }),
      this.catalogo.buscar({
        texto: busca,
        idioma: idiomaOk,
        page: 1,
        pageSize: tamanho,
        lat: coordenadas.lat,
        lng: coordenadas.lng,
      }),
    ]);
    return this.mesclarComOsm(local, osmHits, {
      idioma: idiomaOk,
      lat: coordenadas.lat,
      lng: coordenadas.lng,
      pageSize: tamanho,
    });
  }

  private async mesclarComOsm(
    local: PaginaDeLugares,
    osmHits: ResultadoOsm[],
    ctx: { idioma: IdiomaCatalogo; lat: number; lng: number; pageSize: number },
  ): Promise<PaginaDeLugares> {
    if (osmHits.length === 0) return local;

    const externalIds = osmHits.map((h) => `${h.osmType}/${h.osmId}`);
    const jaNoBanco = await this.catalogo.idsPorOsm(externalIds);
    const itensLocais = local.items.map((i) => ({ ...i }));
    const porIdLocal = new Map(itensLocais.map((i) => [i.id, i]));
    const idsLocais = new Set(porIdLocal.keys());

    const extras: LugarBuscado[] = [];
    for (const hit of osmHits) {
      const externalId = `${hit.osmType}/${hit.osmId}`;
      const placeIdExistente = jaNoBanco.get(externalId);
      if (placeIdExistente && idsLocais.has(placeIdExistente)) {
        const existente = porIdLocal.get(placeIdExistente);
        if (existente && !existente.cityId) {
          const cidade = await this.resolverCidade(hit.lat, hit.lng, ctx.idioma, dicaDeCidade(hit.cityName, hit.displayName));
          if (cidade) {
            existente.cityId = cidade.id;
            existente.cityName = cidade.name;
            if (this.catalogo.atualizarCidadeSeVazia) {
              try { await this.catalogo.atualizarCidadeSeVazia(existente.id, cidade.id); } catch {}
            }
          }
        }
        continue;
      }

      const placeId = placeIdExistente ?? idEstavelOsm(hit.osmType, hit.osmId);
      if (idsLocais.has(placeId) || extras.some((e) => e.id === placeId)) continue;

      const categorySlug = slugDeTagsOsm(hit.classe, hit.tipo);
      const catMeta = categoriaPorSlug(categorySlug);
      const categoryId = idEstavelCategoria(categorySlug);
      const dist = distanciaKm(ctx.lat, ctx.lng, hit.lat, hit.lng);
      // KAN-179 (QA 10579): o município do Nominatim decide entre cidades vizinhas.
      const cidade = await this.resolverCidade(hit.lat, hit.lng, ctx.idioma, dicaDeCidade(hit.cityName, hit.displayName));
      const cityName = cidade?.name ?? hit.cityName ?? null;

      const item: LugarBuscado = {
        id: placeId,
        slug: `osm-${hit.osmType}-${hit.osmId}`.slice(0, 180),
        name: hit.name,
        cityId: cidade?.id ?? null,
        cityName,
        categories: [
          {
            id: categoryId,
            slug: categorySlug,
            name: catMeta.nomes[ctx.idioma],
            parentId: null,
          },
        ],
        categorySlug,
        averageRating: null,
        totalReviews: 0,
        mediaCount: 0,
        coverMediaId: null,
        distanceKm: dist,
        source: 'osm',
        skeleton: true,
      };
      extras.push(item);

      const payload: PayloadUpsertOsm = {
        placeId,
        provider: 'osm',
        externalId,
        osmType: hit.osmType,
        osmId: hit.osmId,
        name: hit.name,
        lat: hit.lat,
        lng: hit.lng,
        categorySlug,
        cityId: cidade?.id ?? null,
        cityName,
        countryCode: hit.countryCode ?? null,
        neighborhood: hit.neighborhood ?? null,
        line1: hit.line1 ?? null,
        displayName: hit.displayName ?? null,
        idioma: ctx.idioma,
      };

      await this.cache.gravarPendente(placeId, payload as unknown as Record<string, unknown>);
      try {
        await this.catalogo.upsertDeOsm(payload);
      } catch (erro) {
        this.log.warn(`Upsert síncrono OSM falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      }
      try {
        await this.catalogo.enfileirarUpsertOsm(payload, this.kafka.topicPlaceUpsert);
      } catch (erro) {
        this.log.warn(`Outbox OSM falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      }
    }

    const items = [...local.items, ...extras]
      .sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999))
      .slice(0, ctx.pageSize);

    return apresentarPagina({
      items,
      total: Math.max(local.total, local.total + extras.length),
      page: local.page,
      pageSize: local.pageSize,
    });
  }

  private async registrarBusca(userId: string, query: string, lat: number | null, lng: number | null): Promise<void> {
    try {
      await this.dados.query(
        `INSERT INTO catalog.user_search_events (user_id, query, lat, lng) VALUES ($1, $2, $3, $4)`,
        [userId, query, lat, lng],
      );
    } catch (erro) {
      this.log.debug(`Busca não gravada (sinais Para você): ${erro instanceof Error ? erro.message : String(erro)}`);
    }
  }
}

function fichaGoogle(
  placeId: string,
  detalhe: {
    placeId: string;
    name: string;
    address?: string | null;
    lat: number;
    lng: number;
    rating?: number | null;
    userRatingsTotal?: number | null;
    types: string[];
    primaryType?: string | null;
    phone?: string | null;
    website?: string | null;
    description?: string | null;
    photoReference?: string | null;
    photos: { reference: string }[];
    openingHoursWeekdayText?: string[];
    reviews?: { authorName: string | null; rating: number | null; text: string | null; relativeTime: string | null }[];
  },
  idioma: IdiomaCatalogo,
): LugarLido {
  const categorySlug = slugDeTypesGoogle(detalhe.types, detalhe.primaryType);
  const cat = categoriaPorSlug(categorySlug);
  const categoryId = idEstavelCategoria(categorySlug);
  const tips =
    detalhe.reviews
      ?.filter((r) => (r.text ?? '').trim().length > 0)
      .slice(0, 5)
      .map((r, i) => ({
        id: idEstavelGoogle(`review:${detalhe.placeId}:${i}`),
        userId: idEstavelGoogle(`reviewer:${detalhe.placeId}:${i}`),
        username: null,
        displayName: r.authorName,
        content: r.text ?? '',
        rating: r.rating ?? null,
        relativeTime: r.relativeTime ?? null,
        source: 'google_places' as const,
      })) ?? [];

  return {
    id: placeId,
    slug: `gplace-${detalhe.placeId}`.slice(0, 180),
    name: detalhe.name,
    cityId: null,
    cityName: null,
    categories: [{ id: categoryId, slug: categorySlug, name: cat.nomes[idioma], parentId: null }],
    categorySlug,
    averageRating: detalhe.rating ?? null,
    totalReviews: detalhe.userRatingsTotal ?? 0,
    mediaCount: detalhe.photos.length,
    coverMediaId: null,
    source: 'google_places',
    skeleton: false,
    googlePlaceId: detalhe.placeId,
    googlePhotoReference: detalhe.photos[0]?.reference ?? detalhe.photoReference ?? null,
    description: detalhe.description ?? null,
    latitude: detalhe.lat,
    longitude: detalhe.lng,
    websiteUrl: detalhe.website ?? null,
    phone: detalhe.phone ?? null,
    addresses: detalhe.address
      ? [
          {
            id: idEstavelGoogle(`addr:${detalhe.placeId}`),
            line1: detalhe.address,
            neighborhood: null,
            postalCode: null,
            cityId: null,
          },
        ]
      : [],
    openingHours: [],
    openingHoursWeekdayText: detalhe.openingHoursWeekdayText ?? [],
    prices: [],
    visitInformation: [],
    media: [],
    galleryMedia: [],
    localReviewsCount: 0,
    externalReferences: [
      {
        id: idEstavelGoogle(`ref:${detalhe.placeId}`),
        provider: 'google_places',
        externalId: detalhe.placeId,
        externalUrl: `https://www.google.com/maps/place/?q=place_id:${detalhe.placeId}`,
        providerMetadata: {
          googlePhotoReference: detalhe.photos[0]?.reference ?? null,
          reviews: detalhe.reviews ?? [],
          openingHoursWeekdayText: detalhe.openingHoursWeekdayText ?? [],
        },
        lastSyncedAt: null,
      },
    ],
    communityTips: tips,
  };
}

function fichaSkeleton(payload: PayloadUpsertOsm, idioma: IdiomaCatalogo): LugarLido {
  const cat = categoriaPorSlug(payload.categorySlug);
  const categoryId = idEstavelCategoria(payload.categorySlug);
  const isGoogle = payload.provider === 'google_places';
  return {
    id: payload.placeId,
    slug: isGoogle
      ? `gplace-${payload.externalId}`.slice(0, 180)
      : `osm-${payload.osmType}-${payload.osmId}`.slice(0, 180),
    name: payload.name,
    cityId: null,
    cityName: payload.cityName,
    categories: [{ id: categoryId, slug: payload.categorySlug, name: cat.nomes[idioma], parentId: null }],
    categorySlug: payload.categorySlug,
    averageRating: payload.rating ?? null,
    totalReviews: payload.userRatingsTotal ?? 0,
    mediaCount: payload.googlePhotoReference ? 1 : 0,
    coverMediaId: null,
    source: isGoogle ? 'google_places' : 'osm',
    skeleton: !isGoogle,
    googlePlaceId: isGoogle ? payload.externalId : null,
    googlePhotoReference: payload.googlePhotoReference ?? null,
    description: payload.description ?? null,
    latitude: payload.lat,
    longitude: payload.lng,
    websiteUrl: payload.website ?? null,
    phone: payload.phone ?? null,
    addresses: payload.line1 || payload.neighborhood
      ? [
          {
            id: idEstavelOsm('addr', payload.placeId),
            line1: payload.line1,
            neighborhood: payload.neighborhood,
            postalCode: null,
            cityId: null,
          },
        ]
      : [],
    openingHours: [],
    prices: [],
    visitInformation: [],
    media: [],
    externalReferences: [
      {
        id: idEstavelOsm('ref', payload.externalId),
        provider: payload.provider,
        externalId: payload.externalId,
        externalUrl: isGoogle
          ? `https://www.google.com/maps/place/?q=place_id:${payload.externalId}`
          : `https://www.openstreetmap.org/${payload.osmType}/${payload.osmId}`,
        providerMetadata: {
          googlePhotoReference: payload.googlePhotoReference ?? null,
        },
        lastSyncedAt: null,
      },
    ],
    communityTips: [],
  };
}

function idiomaDe(valor: string | undefined): IdiomaCatalogo {
  if (valor && (IDIOMAS as readonly string[]).includes(valor)) return valor as IdiomaCatalogo;
  return 'pt-BR';
}

function paginaDe(valor: string | number | undefined): number {
  const n = Number(valor ?? 1);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

function tamanhoDe(valor: string | number | undefined): number {
  const n = Number(valor ?? PAGE_SIZE);
  if (!Number.isFinite(n) || n < 1) return PAGE_SIZE;
  return Math.min(Math.floor(n), PAGE_SIZE_MAX);
}

function coordenadaValida(lat: string | number | undefined, lng: string | number | undefined): boolean {
  const la = Number(lat);
  const lo = Number(lng);
  return Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;
}

/** Mantém a cidade pedida. Cidade vazia no item continua (a API às vezes não nomeia). */
function itensDaCidade(items: LugarBuscado[], nome: string): LugarBuscado[] {
  const pedido = nome.trim().toLowerCase();
  return items.filter((item) => {
    const cidade = (item.cityName ?? '').trim().toLowerCase();
    return !cidade || cidade === pedido;
  });
}

function coordenadasDe(
  lat: string | number | undefined,
  lng: string | number | undefined,
): { lat: number; lng: number } | null {
  const la = Number(lat);
  const lo = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) {
    return null;
  }
  return { lat: la, lng: lo };
}

function hashBusca(partes: Record<string, string | number>): string {
  return createHash('sha1').update(JSON.stringify(partes)).digest('hex').slice(0, 32);
}

function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  return Math.round(km * 10) / 10;
}

async function baixarUrlImagem(
  url: string,
  timeoutMs = 20_000,
): Promise<{ bytes: Buffer; mime: string } | null> {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'MayahTrip/1.0 (place-media)' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const mime = res.headers.get('content-type')?.split(';')[0] || 'image/jpeg';
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length < 32) return null;
    return { bytes, mime };
  } catch {
    return null;
  }
}

function distribuicaoZerada(): DistribuicaoNota {
  return { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
}

function distribuicaoDe(
  linhas: { estrelas?: number | string; total?: number | string }[] | null | undefined,
): DistribuicaoNota {
  const d = distribuicaoZerada();
  for (const linha of linhas ?? []) {
    const estrela = Number(linha?.estrelas);
    const n = Number(linha?.total);
    if (!Number.isInteger(estrela) || estrela < 1 || estrela > 5 || !Number.isFinite(n)) continue;
    d[String(estrela) as keyof DistribuicaoNota] = n;
  }
  return d;
}

function categoriaUtil(item: LugarBuscado): boolean {
  const slug = (item.categorySlug ?? '').toLowerCase();
  if (slug && !['outros', 'other', 'unidentified'].includes(slug)) return true;
  return item.categories.some((c) => {
    const nome = c.name.toLowerCase();
    return nome.length > 0 && !nome.includes('outros') && !nome.includes('não identific') && !nome.includes('nao identific') && nome !== 'other';
  });
}

function pontuacaoCatalogo(item: LugarBuscado): number {
  const temFoto = Boolean(item.coverMediaId || item.googlePhotoReference || item.mediaCount > 0);
  const temNota = (item.averageRating ?? 0) > 0;
  return (temFoto ? 4 : 0) + (temNota ? 2 : 0) + (categoriaUtil(item) ? 1 : 0);
}

function entradaIncompleta(item: LugarBuscado): boolean {
  const semFoto = !item.coverMediaId && !item.googlePhotoReference && item.mediaCount === 0;
  return semFoto && (item.averageRating ?? 0) <= 0 && !categoriaUtil(item);
}

function chaveCatalogo(item: LugarBuscado): string {
  const nome = (item.name ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
  if (!nome) return `id:${item.id}`;
  const cidade = (item.cityName ?? '').trim().toLowerCase();
  return `${nome}|${cidade}`;
}

/** KAN-223: um resultado por nome+cidade, o mais completo; incompletos vão para o fim. */
export function apresentarCatalogo(items: LugarBuscado[]): LugarBuscado[] {
  const porChave = new Map<string, LugarBuscado>();
  for (const bruto of items) {
    const item = typeof bruto.name === 'string' ? { ...bruto, name: nomeVisivel(bruto.name) } : bruto;
    const chave = chaveCatalogo(item);
    const atual = porChave.get(chave);
    if (!atual || pontuacaoCatalogo(item) > pontuacaoCatalogo(atual)) porChave.set(chave, item);
  }
  const unicos = [...porChave.values()];
  return [...unicos.filter((item) => !entradaIncompleta(item)), ...unicos.filter(entradaIncompleta)];
}

/**
 * KAN-359 (QA 11094): nome da cidade no idioma pedido também na lista (itens do
 * Google e páginas em cache), não só no detalhe — «Rome» vira «Roma» em pt-BR/es.
 */
export function localizarCidadesDaPagina(pagina: PaginaDeLugares, idioma: string): PaginaDeLugares {
  return {
    ...pagina,
    items: pagina.items.map((i) => (i.cityName ? { ...i, cityName: nomeCidadeLocalizado(i.cityName, idioma) } : i)),
  };
}

function apresentarPagina(pagina: PaginaDeLugares): PaginaDeLugares {
  const items = apresentarCatalogo(pagina.items);
  return { ...pagina, items, total: items.length };
}

/** KAN-214: a cidade do dia entra na consulta. Sem texto, a busca é a própria cidade. */
export function consultaComCidade(texto: string, cidade: string): string {
  const busca = texto.trim();
  const city = cidade.trim();
  if (!city) return busca;
  if (!busca) return city;
  if (busca.toLowerCase().includes(city.toLowerCase())) return busca.slice(0, 80);
  return `${busca} ${city}`.slice(0, 80);
}

function ehProviderGoogle(provider: string | null | undefined): boolean {
  return provider === 'google_places' || provider === 'google-places';
}

function fotoRefDeMeta(meta: Record<string, unknown>): string | null {
  if (typeof meta.googlePhotoReference === 'string' && meta.googlePhotoReference) return meta.googlePhotoReference;
  if (typeof meta.photo_reference === 'string' && meta.photo_reference) return meta.photo_reference;
  return null;
}

async function comTimeout<T>(pedido: Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      pedido,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), ms);
      }),
    ]);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
