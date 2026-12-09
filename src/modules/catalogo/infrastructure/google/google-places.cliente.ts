import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import Redis from 'ioredis';
import { googlePlacesConfig } from '../../../../config/google-places.config';
import { redisConfig } from '../../../../config/redis.config';
import { avaliacaoDoGoogle } from '../../domain/categoria-lugar';
import {
  DetalheGooglePlace,
  GooglePlacesCliente,
  ResultadoGooglePlace,
} from '../../domain/ports/google-places.port';

type PlaceNovo = Record<string, unknown>;

type PaginaNova = {
  places: PlaceNovo[];
  nextPageToken?: string;
};

const FIELD_MASK_LISTA = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.types',
  'places.primaryType',
  'places.photos',
  'places.priceLevel',
  'places.businessStatus',
].join(',');

const FIELD_MASK_DETALHE = [
  'id',
  'displayName',
  'formattedAddress',
  'location',
  'rating',
  'userRatingCount',
  'types',
  'primaryType',
  'photos',
  'priceLevel',
  'businessStatus',
  'nationalPhoneNumber',
  'websiteUri',
  'editorialSummary',
  'regularOpeningHours',
  'reviews',
].join(',');

@Injectable()
export class GooglePlacesHttpCliente implements GooglePlacesCliente {
  private readonly log = new Logger(GooglePlacesHttpCliente.name);
  private readonly redis: Redis;

  constructor(
    @Inject(googlePlacesConfig.KEY) private readonly cfg: ConfigType<typeof googlePlacesConfig>,
    @Inject(redisConfig.KEY) private readonly redisCfg: ConfigType<typeof redisConfig>,
  ) {
    this.redis = new Redis(this.redisCfg.url, { maxRetriesPerRequest: 1, enableReadyCheck: false });
  }

  async nearby(opcoes: {
    lat: number;
    lng: number;
    idioma: string;
    page: number;
    pageSize: number;
    radiusM?: number;
  }): Promise<{ items: ResultadoGooglePlace[]; total: number; temMais: boolean }> {
    if (!this.cfg.apiKey) return { items: [], total: 0, temMais: false };
    const lote = await this.loteCompleto({
      modo: 'nearby',
      lat: opcoes.lat,
      lng: opcoes.lng,
      idioma: opcoes.idioma,
      radiusM: opcoes.radiusM,
    });
    return fatiar(lote, opcoes.page, opcoes.pageSize);
  }

  async textSearch(opcoes: {
    query: string;
    lat: number;
    lng: number;
    idioma: string;
    page: number;
    pageSize: number;
    includedType?: string;
  }): Promise<{ items: ResultadoGooglePlace[]; total: number; temMais: boolean }> {
    if (!this.cfg.apiKey || opcoes.query.trim().length < 1) {
      return { items: [], total: 0, temMais: false };
    }
    const lote = await this.loteCompleto({
      modo: 'text',
      query: opcoes.query.trim(),
      lat: opcoes.lat,
      lng: opcoes.lng,
      idioma: opcoes.idioma,
      includedType: opcoes.includedType,
    });
    return fatiar(lote, opcoes.page, opcoes.pageSize);
  }

  async detalhes(placeId: string, idioma: string): Promise<DetalheGooglePlace | null> {
    if (!this.cfg.apiKey || !placeId) return null;
    const idiomaEfetivo = idioma || this.cfg.language;
    const chave = `gplaces:details:v2:${placeId}:${idiomaEfetivo}`;
    const cached = await this.lerJson<DetalheGooglePlace>(chave);
    if (cached) return cached;

    const id = placeId.startsWith('places/') ? placeId.slice('places/'.length) : placeId;
    const url = new URL(`${this.cfg.apiUrl}/places/${encodeURIComponent(id)}`);
    url.searchParams.set('languageCode', idiomaEfetivo);

    const data = await this.getJson<PlaceNovo>(url, FIELD_MASK_DETALHE);
    if (!data || !data.id) {
      this.log.warn(`Places details ${placeId}: vazio`);
      return null;
    }
    const detalhe = mapearDetalhe(data);
    if (!detalhe) return null;
    await this.gravarJson(chave, detalhe);
    return detalhe;
  }

  async foto(photoReference: string, maxWidth = 800): Promise<{ bytes: Buffer; mime: string } | null> {
    if (!this.cfg.apiKey || !photoReference) return null;
    const width = Math.min(Math.max(maxWidth, 100), 1600);
    const refHash = createHash('sha1').update(photoReference).digest('hex').slice(0, 24);
    const chave = `gplaces:photo:v2:${refHash}:${width}`;
    const cached = await this.lerJson<{ mime: string; b64: string }>(chave);
    if (cached?.b64) {
      const bytes = Buffer.from(cached.b64, 'base64');
      if (bytes.length >= 32) return { bytes, mime: cached.mime || 'image/jpeg' };
    }

    const url = this.urlPhotoApi(photoReference, width);
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        headers: this.headers(),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) return null;
      const mime = res.headers.get('content-type')?.split(';')[0] || 'image/jpeg';
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 32) return null;
      await this.gravarJson(chave, { mime, b64: bytes.toString('base64') });
      return { bytes, mime };
    } catch (erro) {
      this.log.warn(`Places photo fail: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  async capaCidade(opcoes: {
    cityId: string;
    query: string;
    lat: number | null;
    lng: number | null;
    idioma: string;
  }): Promise<{ bytes: Buffer; mime: string } | null> {
    if (!this.cfg.apiKey || !opcoes.cityId || !opcoes.query.trim()) return null;
    const chaveMapa = `gplaces:city-cover:v2:${opcoes.cityId}`;
    const cached = await this.lerJson<{ photoRef: string | null }>(chaveMapa);
    if (cached && 'photoRef' in cached) {
      if (!cached.photoRef) return null;
      return this.foto(cached.photoRef, 800);
    }

    const lat = Number.isFinite(opcoes.lat) ? Number(opcoes.lat) : 0;
    const lng = Number.isFinite(opcoes.lng) ? Number(opcoes.lng) : 0;
    const hits = await this.buscarBrutoIncluindoLocalidade({
      query: opcoes.query.trim(),
      lat,
      lng,
      idioma: opcoes.idioma || this.cfg.language,
    });
    const comFoto = hits.find((h) => h.photoReference) ?? null;
    const photoRef = comFoto?.photoReference ?? null;
    await this.gravarJson(chaveMapa, { photoRef });
    if (!photoRef) return null;
    return this.foto(photoRef, 800);
  }

  async urlFotoSeOk(photoReference: string, maxWidth = 800): Promise<string | null> {
    if (!this.cfg.apiKey || !photoReference) return null;
    const width = Math.min(Math.max(maxWidth, 100), 1600);
    const refHash = createHash('sha1').update(photoReference).digest('hex').slice(0, 24);
    const chave = `gplaces:photo-url:v2:${refHash}:${width}`;
    const cached = await this.lerJson<{ url: string | null }>(chave);
    if (cached && 'url' in cached) return cached.url;

    const inicio = this.urlPhotoApi(photoReference, width);
    try {
      const finalUrl = await seguirRedirectAteOk(inicio, this.headers());
      await this.gravarJson(chave, { url: finalUrl });
      return finalUrl;
    } catch (erro) {
      this.log.warn(`Places photo URL fail: ${erro instanceof Error ? erro.message : String(erro)}`);
      await this.gravarJson(chave, { url: null });
      return null;
    }
  }

  private urlPhotoApi(photoReference: string, maxWidth: number): URL {
    const nome = photoReference.startsWith('places/')
      ? photoReference
      : photoReference.includes('/')
        ? photoReference
        : `places/unknown/photos/${photoReference}`;
    const url = new URL(`${this.cfg.apiUrl}/${nome}/media`);
    url.searchParams.set('maxWidthPx', String(maxWidth));
    return url;
  }

  /** Acumula até 3 páginas (~60) e cacheia o lote. */
  private async loteCompleto(opcoes: {
    modo: 'nearby' | 'text';
    query?: string;
    lat: number;
    lng: number;
    idioma: string;
    radiusM?: number;
    includedType?: string;
  }): Promise<ResultadoGooglePlace[]> {
    const hash = createHash('sha1')
      .update(
        JSON.stringify({
          m: opcoes.modo,
          q: opcoes.query ?? '',
          lat: arred(opcoes.lat),
          lng: arred(opcoes.lng),
          lang: opcoes.idioma,
          // Nearby inicial: filtro de tipos (restaurante / atração / histórico).
          tipos: opcoes.modo === 'nearby' ? TIPOS_NEARBY_INICIAL.join(',') : (opcoes.includedType ?? ''),
          // Só entra no hash quando o chamador pede um raio explícito (ex.: 200 m).
          r: opcoes.radiusM,
        }),
      )
      .digest('hex')
      .slice(0, 24);
    const chave = `gplaces:lote:v3:${hash}`;
    const cached = await this.lerJson<ResultadoGooglePlace[]>(chave);
    if (cached) return cached;

    const acumulado: ResultadoGooglePlace[] = [];
    let token: string | undefined;
    for (let i = 0; i < 3; i++) {
      const pagina = await this.paginaGoogle({ ...opcoes, pageToken: token });
      if (!pagina) break;
      for (const raw of pagina.places) {
        const item = mapearResultado(raw);
        if (!item) continue;
        const aceito =
          opcoes.modo === 'nearby' ? ehPoiNearbyInicial(item.types) : opcoes.includedType === 'lodging' ? ehHospedagem(item.types) : ehPoiUtil(item.types);
        if (!aceito) continue;
        if (acumulado.some((a) => a.placeId === item.placeId)) continue;
        acumulado.push(item);
      }
      token = pagina.nextPageToken;
      if (!token) break;
    }

    acumulado.sort(
      (a, b) =>
        haversineKm(opcoes.lat, opcoes.lng, a.lat, a.lng) - haversineKm(opcoes.lat, opcoes.lng, b.lat, b.lng),
    );

    await this.gravarJson(chave, acumulado);
    return acumulado;
  }

  private get ttlSegundos(): number {
    const ttl = Number(this.cfg.cacheTtlSegundos);
    return Number.isFinite(ttl) && ttl > 0 ? Math.floor(ttl) : 30 * 24 * 60 * 60;
  }

  private async lerJson<T>(chave: string): Promise<T | null> {
    try {
      const cached = await this.redis.get(chave);
      if (!cached) return null;
      return JSON.parse(cached) as T;
    } catch {
      return null;
    }
  }

  private async gravarJson(chave: string, valor: unknown): Promise<void> {
    try {
      await this.redis.set(chave, JSON.stringify(valor), 'EX', this.ttlSegundos);
    } catch (erro) {
      this.log.warn(`Redis gravar ${chave}: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
  }

  private headers(fieldMask?: string): Record<string, string> {
    const h: Record<string, string> = {
      'User-Agent': 'MayahTrip/1.0 (google-places)',
      'X-Goog-Api-Key': this.cfg.apiKey,
      'Content-Type': 'application/json',
    };
    if (fieldMask) h['X-Goog-FieldMask'] = fieldMask;
    return h;
  }

  /** Uma página de text search sem filtrar locality (capa de cidade). */
  private async buscarBrutoIncluindoLocalidade(opcoes: {
    query: string;
    lat: number;
    lng: number;
    idioma: string;
  }): Promise<ResultadoGooglePlace[]> {
    const pagina = await this.paginaGoogle({
      modo: 'text',
      query: opcoes.query,
      lat: opcoes.lat,
      lng: opcoes.lng,
      idioma: opcoes.idioma,
    });
    if (!pagina) return [];
    const items: ResultadoGooglePlace[] = [];
    for (const raw of pagina.places) {
      const item = mapearResultado(raw);
      if (item) items.push(item);
    }
    return items;
  }

  private async paginaGoogle(opcoes: {
    modo: 'nearby' | 'text';
    query?: string;
    lat: number;
    lng: number;
    idioma: string;
    radiusM?: number;
    pageToken?: string;
    includedType?: string;
  }): Promise<PaginaNova | null> {
    const languageCode = opcoes.idioma || this.cfg.language;
    const path = opcoes.modo === 'nearby' ? 'places:searchNearby' : 'places:searchText';
    const url = new URL(`${this.cfg.apiUrl}/${path}`);

    const corpo: Record<string, unknown> = {
      languageCode,
      maxResultCount: 20,
    };
    if (opcoes.pageToken) corpo.pageToken = opcoes.pageToken;

    if (opcoes.modo === 'nearby') {
      // Sem digitar: só restaurantes, atrações e pontos históricos (Table A).
      corpo.includedTypes = [...TIPOS_NEARBY_INICIAL];
      corpo.rankPreference = 'DISTANCE';
      corpo.locationRestriction = {
        circle: {
          center: { latitude: opcoes.lat, longitude: opcoes.lng },
          radius: opcoes.radiusM ?? this.cfg.nearbyRadiusM,
        },
      };
    } else {
      corpo.textQuery = opcoes.query ?? '';
      if (opcoes.includedType) corpo.includedType = opcoes.includedType;
      corpo.locationBias = {
        circle: {
          center: { latitude: opcoes.lat, longitude: opcoes.lng },
          radius: this.cfg.textRadiusM,
        },
      };
    }

    const data = await this.postJson<PaginaNova & { error?: { message?: string; status?: string } }>(
      url,
      corpo,
      FIELD_MASK_LISTA,
    );
    if (!data) return null;
    if (data.error) {
      this.log.warn(`Places ${path}: ${data.error.status ?? 'erro'} ${data.error.message ?? ''}`);
      return null;
    }
    return { places: data.places ?? [], nextPageToken: data.nextPageToken };
  }

  private async getJson<T>(url: URL, fieldMask: string): Promise<T | null> {
    try {
      const res = await fetch(url, {
        headers: this.headers(fieldMask),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        this.log.warn(`Places GET ${res.status}`);
        return null;
      }
      return (await res.json()) as T;
    } catch (erro) {
      this.log.warn(`Places HTTP fail: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  private async postJson<T>(url: URL, corpo: unknown, fieldMask: string): Promise<T | null> {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: this.headers(fieldMask),
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) {
        const texto = await res.text().catch(() => '');
        this.log.warn(`Places POST ${res.status} ${texto.slice(0, 200)}`);
        return null;
      }
      return (await res.json()) as T;
    } catch (erro) {
      this.log.warn(`Places HTTP fail: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }
}

function fatiar(
  lote: ResultadoGooglePlace[],
  page: number,
  pageSize: number,
): { items: ResultadoGooglePlace[]; total: number; temMais: boolean } {
  const p = Math.max(1, page);
  const size = Math.min(Math.max(pageSize, 1), 50);
  const inicio = (p - 1) * size;
  const items = lote.slice(inicio, inicio + size);
  return { items, total: lote.length, temMais: inicio + items.length < lote.length };
}

function mapearResultado(raw: PlaceNovo): ResultadoGooglePlace | null {
  const placeId = String(raw.id ?? '').replace(/^places\//, '');
  const display = raw.displayName as { text?: string } | undefined;
  const name = String(display?.text ?? '').trim();
  const loc = raw.location as { latitude?: number; longitude?: number } | undefined;
  const lat = Number(loc?.latitude);
  const lng = Number(loc?.longitude);
  if (!placeId || !name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const photos = raw.photos as { name?: string }[] | undefined;
  return {
    placeId,
    name,
    address: (raw.formattedAddress as string) ?? null,
    lat,
    lng,
    ...avaliacaoDoGoogle(raw.rating, raw.userRatingCount),
    types: Array.isArray(raw.types) ? (raw.types as string[]) : [],
    primaryType: typeof raw.primaryType === 'string' ? raw.primaryType : null,
    photoReference: photos?.[0]?.name ?? null,
    priceLevel: mapearPreco(raw.priceLevel),
    businessStatus: (raw.businessStatus as string) ?? null,
  };
}

function mapearDetalhe(raw: PlaceNovo): DetalheGooglePlace | null {
  const base = mapearResultado(raw);
  if (!base) return null;
  const photosRaw = (raw.photos as { name?: string; widthPx?: number; heightPx?: number }[]) ?? [];
  const reviewsRaw =
    (raw.reviews as {
      authorAttribution?: { displayName?: string };
      rating?: number;
      text?: { text?: string };
      relativePublishTimeDescription?: string;
    }[]) ?? [];
  const editorial = raw.editorialSummary as { text?: string; overview?: string } | undefined;
  const hours = raw.regularOpeningHours as {
    weekdayDescriptions?: string[];
    periods?: {
      open?: { day?: number; hour?: number; minute?: number };
      close?: { day?: number; hour?: number; minute?: number };
    }[];
  } | undefined;
  const periods =
    hours?.periods
      ?.filter((p) => typeof p.open?.day === 'number')
      .map((p) => ({
        open: { day: p.open!.day!, time: hhmm(p.open!.hour, p.open!.minute) },
        close:
          typeof p.close?.day === 'number'
            ? { day: p.close.day, time: hhmm(p.close.hour, p.close.minute) }
            : undefined,
      })) ?? [];
  return {
    ...base,
    phone: (raw.nationalPhoneNumber as string) ?? null,
    website: (raw.websiteUri as string) ?? null,
    description: editorial?.text ?? editorial?.overview ?? null,
    openingHoursWeekdayText: hours?.weekdayDescriptions ?? [],
    openingHoursPeriods: periods,
    reviews: reviewsRaw.slice(0, 10).map((r) => ({
      authorName: r.authorAttribution?.displayName ?? null,
      rating: r.rating ?? null,
      text: r.text?.text ?? null,
      relativeTime: r.relativePublishTimeDescription ?? null,
    })),
    photos: photosRaw
      .filter((p) => p.name)
      .slice(0, 8)
      .map((p) => ({ reference: p.name!, width: p.widthPx, height: p.heightPx })),
  };
}

function hhmm(hour?: number, minute?: number): string {
  const h = String(Math.max(0, Math.min(23, hour ?? 0))).padStart(2, '0');
  const m = String(Math.max(0, Math.min(59, minute ?? 0))).padStart(2, '0');
  return `${h}${m}`;
}

function mapearPreco(valor: unknown): number | null {
  if (typeof valor === 'number') return valor;
  if (typeof valor !== 'string') return null;
  const mapa: Record<string, number> = {
    PRICE_LEVEL_FREE: 0,
    PRICE_LEVEL_INEXPENSIVE: 1,
    PRICE_LEVEL_MODERATE: 2,
    PRICE_LEVEL_EXPENSIVE: 3,
    PRICE_LEVEL_VERY_EXPENSIVE: 4,
  };
  return mapa[valor] ?? null;
}

/** Segue redirects manuais e só devolve a URL final se o destino responder 200. */
async function seguirRedirectAteOk(
  inicio: URL,
  headers: Record<string, string>,
): Promise<string | null> {
  let atual: string = inicio.toString();
  for (let i = 0; i < 6; i++) {
    const res = await fetch(atual, {
      redirect: 'manual',
      headers,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return null;
      atual = new URL(loc, atual).toString();
      continue;
    }
    if (!res.ok) return null;
    try {
      await res.body?.cancel();
    } catch {
      /* ignore */
    }
    return limparUrlFoto(atual);
  }
  return null;
}

function limparUrlFoto(url: string): string {
  try {
    const u = new URL(url);
    u.searchParams.delete('key');
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * Tipos Google Places (New / Table A) no nearby **sem digitar**:
 * restaurantes, atrações e pontos históricos.
 */
export const TIPOS_NEARBY_INICIAL = [
  'restaurant',
  'tourist_attraction',
  'historical_landmark',
  'museum',
] as const;

const TIPOS_NEARBY_INICIAL_SET = new Set<string>(TIPOS_NEARBY_INICIAL);

function ehPoiNearbyInicial(types: string[]): boolean {
  return types.some((t) => TIPOS_NEARBY_INICIAL_SET.has(t.toLowerCase()));
}

function ehHospedagem(types: string[]): boolean {
  const tipos = new Set(['lodging', 'hotel', 'guest_house', 'hostel', 'campground', 'motel', 'resort_hotel', 'bed_and_breakfast', 'cottage']);
  return types.length === 0 || types.some((tipo) => tipos.has(tipo));
}

function ehPoiUtil(types: string[]): boolean {
  const uteis = new Set([
    'establishment',
    'point_of_interest',
    'restaurant',
    'cafe',
    'bar',
    'museum',
    'art_gallery',
    'tourist_attraction',
    'historical_landmark',
    'park',
    'church',
    'place_of_worship',
    'shopping_mall',
    'store',
    'natural_feature',
    'aquarium',
    'zoo',
    'amusement_park',
    'night_club',
    'bakery',
    'food',
  ]);
  if (types.some((t) => uteis.has(t))) return true;
  const soGenerico =
    (types.includes('locality') || types.includes('political') || types.includes('country')) &&
    types.length <= 3;
  return !soGenerico;
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function arred(n: number): number {
  return Math.round(n * 1000) / 1000;
}
