import { Injectable, Logger } from '@nestjs/common';
import { OsmBuscaCliente, ResultadoOsm } from '../../domain/ports/osm.port';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'MayahTrip/1.0 (places-search; https://mayahtrip.com)';

type NominatimItem = {
  osm_type?: string;
  osm_id?: number | string;
  display_name?: string;
  name?: string;
  lat?: string;
  lon?: string;
  /** jsonv2 usa `category`; json clássico usa `class`. */
  category?: string;
  class?: string;
  type?: string;
  addresstype?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    suburb?: string;
    neighbourhood?: string;
    road?: string;
    house_number?: string;
    country_code?: string;
    country?: string;
    state?: string;
  };
};

/** Só POIs / estabelecimentos / monumentos / atividades. */
const CATEGORIAS_POI = new Set([
  'tourism',
  'historic',
  'amenity',
  'leisure',
  'shop',
  'natural',
  'building',
  'craft',
  'club',
]);

/** Tipos de amenity que não são “lugar pra visitar”. */
const AMENITY_EXCLUIR = new Set([
  'parking',
  'parking_space',
  'parking_entrance',
  'bicycle_parking',
  'motorcycle_parking',
  'toilets',
  'bench',
  'atm',
  'bank',
  'bureau_de_change',
  'waste_basket',
  'recycling',
  'vending_machine',
  'post_box',
  'telephone',
  'charging_station',
  'fuel',
  'car_wash',
  'car_rental',
  'taxi',
  'bus_station',
  'ferry_terminal',
  'drinking_water',
  'shelter',
  'clock',
  'parcel_locker',
  'police',
  'fire_station',
  'townhall',
  'courthouse',
  'embassy',
  'prison',
  'grave_yard',
  'crematorium',
]);

/** building só entra se for tipicamente visitável. */
const BUILDING_POI = new Set([
  'church',
  'cathedral',
  'chapel',
  'mosque',
  'synagogue',
  'temple',
  'monastery',
  'castle',
  'fort',
  'ruins',
  'amphitheatre',
  'stadium',
  'museum',
  'hotel',
  'retail',
  'commercial',
  'public',
  'civic',
]);

/** natural só praia / costa / vista. */
const NATURAL_POI = new Set(['beach', 'bay', 'cape', 'cliff', 'peak', 'volcano', 'hot_spring']);

/** place/boundary/highway etc. — nunca. */
const ADDRESSTYPE_EXCLUIR = new Set([
  'country',
  'state',
  'region',
  'province',
  'county',
  'city',
  'town',
  'village',
  'municipality',
  'suburb',
  'neighbourhood',
  'quarter',
  'district',
  'borough',
  'hamlet',
  'continent',
  'road',
  'pedestrian',
  'path',
  'residential',
  'postcode',
  'house',
  'building', // addresstype=building sem category útil
]);

@Injectable()
export class NominatimCliente implements OsmBuscaCliente {
  private readonly log = new Logger(NominatimCliente.name);

  async buscar(
    texto: string,
    opcoes: { lat: number; lng: number; idioma: string; limite: number },
  ): Promise<ResultadoOsm[]> {
    const q = texto.trim();
    if (q.length < 1) return [];

    const limite = Math.min(Math.max(opcoes.limite, 1), 25);
    // Pedimos mais e filtramos — Nominatim mistura estrada/cidade no ranking.
    const url = new URL(NOMINATIM);
    url.searchParams.set('q', q);
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('limit', String(Math.min(limite * 3, 30)));
    url.searchParams.set('accept-language', opcoes.idioma || 'pt-BR');
    url.searchParams.set('viewbox', viewbox(opcoes.lat, opcoes.lng, 0.8));
    url.searchParams.set('bounded', '0');

    try {
      const res = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': USER_AGENT,
        },
        signal: AbortSignal.timeout(8_000),
      });
      if (!res.ok) {
        this.log.warn(`Nominatim HTTP ${res.status}`);
        return [];
      }
      const json = (await res.json()) as NominatimItem[];
      if (!Array.isArray(json)) return [];

      const pois = json
        .map(mapear)
        .filter((item): item is ResultadoOsm => item !== null);

      return pois
        .sort((a, b) => {
          const da = distanciaKm(opcoes.lat, opcoes.lng, a.lat, a.lng);
          const db = distanciaKm(opcoes.lat, opcoes.lng, b.lat, b.lng);
          if (da !== db) return da - db;
          return pesoCategoria(b.classe) - pesoCategoria(a.classe);
        })
        .slice(0, limite);
    } catch (erro) {
      this.log.warn(`Nominatim falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return [];
    }
  }
}

function mapear(item: NominatimItem): ResultadoOsm | null {
  const osmType = (item.osm_type ?? '').toLowerCase();
  const osmId = item.osm_id != null ? String(item.osm_id) : '';
  const lat = Number(item.lat);
  const lng = Number(item.lon);
  const name = (item.name || item.display_name?.split(',')[0] || '').trim();
  const classe = (item.category || item.class || '').toLowerCase();
  const tipo = (item.type || '').toLowerCase();
  const addresstype = (item.addresstype || '').toLowerCase();

  if (!osmType || !osmId || !name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (!ehPoi(classe, tipo, addresstype)) return null;

  const addr = item.address ?? {};
  const cityName = addr.city || addr.town || addr.village || addr.municipality || null;
  const line1 = [addr.road, addr.house_number].filter(Boolean).join(', ') || null;

  return {
    osmType,
    osmId,
    name,
    lat,
    lng,
    classe,
    tipo,
    cityName,
    countryCode: addr.country_code?.toUpperCase() ?? null,
    neighborhood: addr.suburb || addr.neighbourhood || null,
    line1,
    displayName: item.display_name ?? null,
    raw: item as unknown as Record<string, unknown>,
  };
}

function ehPoi(classe: string, tipo: string, addresstype: string): boolean {
  if (ADDRESSTYPE_EXCLUIR.has(addresstype) && !CATEGORIAS_POI.has(classe)) return false;
  if (!CATEGORIAS_POI.has(classe)) return false;

  if (classe === 'amenity') {
    if (AMENITY_EXCLUIR.has(tipo)) return false;
    return true;
  }
  if (classe === 'building') return BUILDING_POI.has(tipo);
  if (classe === 'natural') return NATURAL_POI.has(tipo);
  if (classe === 'tourism' || classe === 'historic' || classe === 'leisure' || classe === 'shop') {
    return true;
  }
  if (classe === 'craft' || classe === 'club') return true;
  return false;
}

function pesoCategoria(classe: string | undefined): number {
  switch ((classe ?? '').toLowerCase()) {
    case 'tourism':
    case 'historic':
      return 4;
    case 'amenity':
    case 'leisure':
    case 'shop':
      return 3;
    case 'natural':
    case 'building':
      return 2;
    default:
      return 1;
  }
}

function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** viewbox = left,top,right,bottom (~0.8° ≈ 80 km). */
function viewbox(lat: number, lng: number, delta: number): string {
  return `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;
}
