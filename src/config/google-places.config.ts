import { registerAs } from '@nestjs/config';

/** 30 dias — padrão para todas as respostas Google Places no Redis. */
export const GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS = 30 * 24 * 60 * 60;

export const googlePlacesConfig = registerAs('googlePlaces', () => ({
  apiKey: (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '').trim(),
  apiUrl: (process.env.GOOGLE_PLACES_API_URL || 'https://places.googleapis.com/v1').replace(/\/$/, ''),
  language: (process.env.GOOGLE_PLACES_LANGUAGE || 'pt-BR').trim(),
  /** Raio nearby (metros). */
  nearbyRadiusM: Number(process.env.GOOGLE_PLACES_NEARBY_RADIUS_M || 5000),
  /** Raio de bias no text search (metros). */
  textRadiusM: Number(process.env.GOOGLE_PLACES_TEXT_RADIUS_M || 50000),
  /** TTL Redis (nearby, text, details, photo) em segundos. Default: 30 dias. */
  cacheTtlSegundos: Number(
    process.env.GOOGLE_PLACES_CACHE_TTL_SECONDS || GOOGLE_PLACES_CACHE_TTL_PADRAO_SEGUNDOS,
  ),
}));
