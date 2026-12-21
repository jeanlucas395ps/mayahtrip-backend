import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import {
  LIMITE_DIARIO_VOZ_PADRAO,
  LimiteVozPort,
  ResultadoLimiteVoz,
} from '../../domain/ports/limite-voz.port';

const TTL_DIA_SEGUNDOS = 24 * 60 * 60;

@Injectable()
export class RedisLimiteVozAdapter implements LimiteVozPort, OnModuleDestroy {
  private readonly log = new Logger(RedisLimiteVozAdapter.name);
  private cliente: Redis | null = null;
  private readonly memoria = new Map<string, { contagem: number; expiraEm: number }>();

  private obterLimite(): number {
    const bruto = Number(process.env.VOICE_DRAFT_DAILY_LIMIT ?? LIMITE_DIARIO_VOZ_PADRAO);
    return Number.isFinite(bruto) && bruto > 0 ? Math.floor(bruto) : LIMITE_DIARIO_VOZ_PADRAO;
  }

  private obterCliente(): Redis | null {
    const url = (process.env.REDIS_URL ?? '').trim();
    if (!url) return null;
    if (!this.cliente) {
      this.cliente = new Redis(url, {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
      });
      this.cliente.on('error', () => {
        /* fallback em memória abaixo */
      });
    }
    return this.cliente;
  }

  async consumir(contaId: string, dataChave?: string): Promise<ResultadoLimiteVoz> {
    const limite = this.obterLimite();
    const dia = dataChave ?? new Date().toISOString().slice(0, 10);
    const chave = `mayahtrip:voz:limite:${contaId}:${dia}`;

    const redis = this.obterCliente();
    if (redis) {
      try {
        if (redis.status === 'wait') {
          await redis.connect();
        }
        const usados = await redis.incr(chave);
        if (usados === 1) {
          await redis.expire(chave, TTL_DIA_SEGUNDOS);
        }
        return {
          permitido: usados <= limite,
          usados,
          limite,
          restantes: Math.max(0, limite - usados),
        };
      } catch {
        this.log.warn('Redis indisponível para rate limit de voz; usando fallback em memória.');
      }
    }

    return this.consumirMemoria(chave, limite);
  }

  private consumirMemoria(chave: string, limite: number): ResultadoLimiteVoz {
    const agora = Date.now();
    const atual = this.memoria.get(chave);
    if (!atual || atual.expiraEm <= agora) {
      const usados = 1;
      this.memoria.set(chave, { contagem: usados, expiraEm: agora + TTL_DIA_SEGUNDOS * 1000 });
      return {
        permitido: usados <= limite,
        usados,
        limite,
        restantes: Math.max(0, limite - usados),
      };
    }
    atual.contagem += 1;
    return {
      permitido: atual.contagem <= limite,
      usados: atual.contagem,
      limite,
      restantes: Math.max(0, limite - atual.contagem),
    };
  }

  async onModuleDestroy(): Promise<void> {
    if (this.cliente) {
      try {
        await this.cliente.quit();
      } catch {
        this.cliente.disconnect();
      }
      this.cliente = null;
    }
  }
}
