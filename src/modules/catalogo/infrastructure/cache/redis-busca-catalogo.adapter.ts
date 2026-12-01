import { Inject, Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import Redis from 'ioredis';
import { redisConfig } from '../../../../config/redis.config';
import { CacheBuscaCatalogo, TTL_BUSCA_SEGUNDOS } from '../../domain/ports/cache-busca.port';
import { PaginaDeLugares } from '../../domain/ports/catalogo.port';

@Injectable()
export class RedisBuscaCatalogo implements CacheBuscaCatalogo, OnModuleDestroy {
  private readonly log = new Logger(RedisBuscaCatalogo.name);
  private readonly cliente: Redis;

  constructor(@Inject(redisConfig.KEY) config: ConfigType<typeof redisConfig>) {
    this.cliente = new Redis(config.url, { maxRetriesPerRequest: 1, enableOfflineQueue: false });
    this.cliente.on('error', () => undefined);
  }

  async ler(chave: string): Promise<PaginaDeLugares | null> {
    try {
      const raw = await this.cliente.get(prefixoBusca(chave));
      if (!raw) return null;
      return JSON.parse(raw) as PaginaDeLugares;
    } catch (erro) {
      this.log.warn(`Redis ler busca: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  async gravar(chave: string, pagina: PaginaDeLugares, ttlSegundos = TTL_BUSCA_SEGUNDOS): Promise<void> {
    try {
      await this.cliente.set(prefixoBusca(chave), JSON.stringify(pagina), 'EX', ttlSegundos);
    } catch (erro) {
      this.log.warn(`Redis gravar busca: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
  }

  async lerPendente(placeId: string): Promise<Record<string, unknown> | null> {
    try {
      const raw = await this.cliente.get(prefixoPendente(placeId));
      if (!raw) return null;
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return null;
    }
  }

  async gravarPendente(
    placeId: string,
    payload: Record<string, unknown>,
    ttlSegundos = TTL_BUSCA_SEGUNDOS,
  ): Promise<void> {
    try {
      await this.cliente.set(prefixoPendente(placeId), JSON.stringify(payload), 'EX', ttlSegundos);
    } catch (erro) {
      this.log.warn(`Redis gravar pendente: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
  }

  async apagarPendente(placeId: string): Promise<void> {
    try {
      await this.cliente.del(prefixoPendente(placeId));
    } catch {
      /* ignore */
    }
  }

  async onModuleDestroy(): Promise<void> {
    this.cliente.disconnect();
  }
}

function prefixoBusca(chave: string): string {
  return `catalog:search:v1:${chave}`;
}

function prefixoPendente(placeId: string): string {
  return `catalog:osm:pending:${placeId}`;
}
