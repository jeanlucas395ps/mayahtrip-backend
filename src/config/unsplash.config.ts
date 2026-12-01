import { registerAs } from '@nestjs/config';

export interface UnsplashConfig {
  apiUrl: string;
  accessKey: string;
  /** Cache Redis das URLs exatas (segundos). Default 24h. */
  cacheTtlSegundos: number;
}

export const unsplashConfig = registerAs(
  'unsplash',
  (): UnsplashConfig => ({
    apiUrl: (process.env.UNSPLASH_API_URL || 'https://api.unsplash.com').replace(/\/$/, ''),
    accessKey: process.env.UNSPLASH_ACCESS_KEY || '',
    cacheTtlSegundos: Number(process.env.UNSPLASH_CACHE_TTL_SECONDS || 86_400),
  }),
);
