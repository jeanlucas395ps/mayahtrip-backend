import { Inject, Injectable, Logger, OnModuleDestroy, Optional } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import Redis from 'ioredis';
import { redisConfig } from '../../../../config/redis.config';
import { CacheRoteiroLugar } from '../../domain/cache-roteiro-lugar.port';

@Injectable()
export class RedisCacheRoteiroLugar implements CacheRoteiroLugar, OnModuleDestroy {
  private readonly log = new Logger(RedisCacheRoteiroLugar.name);
  private readonly cliente: Redis | null;

  constructor(@Optional() @Inject(redisConfig.KEY) config?: ConfigType<typeof redisConfig>) {
    const url = config?.url?.trim();
    if (!url) {
      this.cliente = null;
      return;
    }
    this.cliente = new Redis(url, { maxRetriesPerRequest: 1, enableOfflineQueue: false });
    this.cliente.on('error', () => undefined);
  }

  async get(chave: string): Promise<string | null> {
    if (!this.cliente) return null;
    try {
      return await this.cliente.get(chave);
    } catch (erro) {
      this.log.warn(`Redis ler lugar: ${erro instanceof Error ? erro.message : String(erro)}`);
      return null;
    }
  }

  async set(chave: string, valor: string, ttlSegundos: number): Promise<void> {
    if (!this.cliente) return;
    try {
      const ttl = Number.isFinite(ttlSegundos) && ttlSegundos > 0 ? Math.floor(ttlSegundos) : 1;
      await this.cliente.set(chave, valor, 'EX', ttl);
    } catch (erro) {
      this.log.warn(`Redis gravar lugar: ${erro instanceof Error ? erro.message : String(erro)}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    this.cliente?.disconnect();
  }
}
