import { createHash } from 'node:crypto';
import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import Redis from 'ioredis';
import { unsplashConfig } from '../../../config/unsplash.config';
import { redisConfig } from '../../../config/redis.config';
import { FotoUnsplash, UnsplashCliente } from '../domain/ports/unsplash.port';

type UnsplashSearchHit = {
  description?: string | null;
  alt_description?: string | null;
  urls?: { regular?: string; small?: string };
  tags?: Array<{ title?: string }>;
};

type UnsplashSearchResponse = {
  total?: number;
  results?: UnsplashSearchHit[];
};

@Injectable()
export class UnsplashHttpCliente implements UnsplashCliente, OnModuleDestroy {
  private readonly log = new Logger(UnsplashHttpCliente.name);
  private readonly redis: Redis | null;

  constructor(
    @Inject(unsplashConfig.KEY) private readonly unsplash: ConfigType<typeof unsplashConfig>,
    @Inject(redisConfig.KEY) redisCfg: ConfigType<typeof redisConfig>,
  ) {
    this.redis = redisCfg.url
      ? new Redis(redisCfg.url, { maxRetriesPerRequest: 1, enableOfflineQueue: false })
      : null;
    this.redis?.on('error', () => undefined);
  }

  async onModuleDestroy(): Promise<void> {
    this.redis?.disconnect();
  }

  async urlExata(termo: string): Promise<string | null> {
    const q = termo.trim();
    if (q.length < 2 || !this.unsplash.accessKey) return null;

    const chave = `unsplash:exact:v1:${hash(q.toLowerCase())}`;
    const cached = await this.lerCache(chave);
    if (cached !== undefined) return cached;

    const url = await this.buscarNaApi(q);
    await this.gravarCache(chave, url);
    return url;
  }

  async fotoExata(termo: string): Promise<FotoUnsplash | null> {
    const url = await this.urlExata(termo);
    if (!url) return null;
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'MayahTrip/1.0 (cover-fallback; https://mayahtrip.com)' },
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) return null;
      const mime = res.headers.get('content-type')?.split(';')[0]?.trim() || 'image/jpeg';
      if (!mime.startsWith('image/')) return null;
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 100) return null;
      return { bytes, mime };
    } catch (erro) {
      this.log.warn(`Unsplash download falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  private async buscarNaApi(termo: string): Promise<string | null> {
    const endpoint = new URL(`${this.unsplash.apiUrl}/search/photos`);
    // Aspas = preferência por match do termo exato (cidade ou lugar).
    endpoint.searchParams.set('query', `"${termo}"`);
    endpoint.searchParams.set('page', '1');
    endpoint.searchParams.set('per_page', '10');
    endpoint.searchParams.set('orientation', 'landscape');
    endpoint.searchParams.set('order_by', 'relevant');
    endpoint.searchParams.set('content_filter', 'high');

    try {
      const res = await fetch(endpoint, {
        headers: {
          Authorization: `Client-ID ${this.unsplash.accessKey}`,
          'Accept-Version': 'v1',
          'User-Agent': 'MayahTrip/1.0 (cover-fallback; https://mayahtrip.com)',
        },
        signal: AbortSignal.timeout(8_000),
      });
      if (!res.ok) {
        this.log.warn(`Unsplash HTTP ${res.status}`);
        return null;
      }
      const json = (await res.json()) as UnsplashSearchResponse;
      const hits = Array.isArray(json.results) ? json.results : [];
      const lower = termo.toLowerCase();
      for (const hit of hits) {
        if (!casaExato(hit, lower)) continue;
        const foto = hit.urls?.regular || hit.urls?.small;
        if (foto) return foto;
      }
      return null;
    } catch (erro) {
      this.log.warn(`Unsplash falhou: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  private async lerCache(chave: string): Promise<string | null | undefined> {
    if (!this.redis) return undefined;
    try {
      const raw = await this.redis.get(chave);
      if (raw === null) return undefined;
      if (raw === '') return null;
      return raw;
    } catch {
      return undefined;
    }
  }

  private async gravarCache(chave: string, url: string | null): Promise<void> {
    if (!this.redis) return;
    try {
      await this.redis.set(chave, url ?? '', 'EX', this.unsplash.cacheTtlSegundos);
    } catch {
      /* ignore */
    }
  }
}

function casaExato(hit: UnsplashSearchHit, lower: string): boolean {
  const campos: string[] = [];
  if (hit.description) campos.push(hit.description);
  if (hit.alt_description) campos.push(hit.alt_description);
  for (const tag of hit.tags ?? []) {
    if (tag.title) campos.push(tag.title);
  }
  return campos.some((c) => c.toLowerCase().includes(lower));
}

function hash(valor: string): string {
  return createHash('sha1').update(valor).digest('hex').slice(0, 24);
}
