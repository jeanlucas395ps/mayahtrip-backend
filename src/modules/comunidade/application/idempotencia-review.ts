import Redis from 'ioredis';
import type { PublicacaoLida } from '../domain/comunidade.port';

export interface LojaIdempotencia {
  get(chave: string): Promise<string | null>;
  setNx(chave: string, valor: string, ttlSegundos: number): Promise<boolean>;
  set(chave: string, valor: string, ttlSegundos: number): Promise<void>;
  del(chave: string): Promise<void>;
}

const TTL_RESULTADO = 24 * 60 * 60;
const TTL_RESERVA = 120;
const MARCA_PENDENTE = '{"pendente":true}';

/** UUID ou token opaco curto. Chave inválida não trava o envio. */
export function chaveIdempotenciaValida(key: string | null | undefined): key is string {
  return typeof key === 'string' && /^[A-Za-z0-9_-]{8,128}$/.test(key);
}

export function chaveIdempotencia(userId: string, key: string): string {
  return `review:idem:v1:${userId}:${key}`;
}

function pronta(bruto: string | null): PublicacaoLida | null {
  if (!bruto || bruto === MARCA_PENDENTE) return null;
  try {
    const json = JSON.parse(bruto) as { pronta?: boolean; valor?: PublicacaoLida };
    if (json?.pronta && json.valor && typeof json.valor.id === 'string') return json.valor;
  } catch {
    return null;
  }
  return null;
}

/**
 * KAN-321: a mesma Idempotency-Key do usuário devolve o mesmo post.
 * Falha (string) ou exceção libera a chave para o reenvio corrigido.
 */
export async function executarIdempotente<T>(
  loja: LojaIdempotencia | null,
  userId: string,
  key: string | null | undefined,
  executar: () => Promise<T>,
): Promise<T> {
  if (!loja || !chaveIdempotenciaValida(key)) return executar();
  const chave = chaveIdempotencia(userId, key);
  const ja = pronta(await loja.get(chave));
  if (ja) return ja as T;
  const reservei = await loja.setNx(chave, MARCA_PENDENTE, TTL_RESERVA);
  if (!reservei) {
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 25));
      const achou = pronta(await loja.get(chave));
      if (achou) return achou as T;
    }
    return executar();
  }
  try {
    const resultado = await executar();
    if (typeof resultado === 'string') {
      await loja.del(chave);
      return resultado;
    }
    await loja.set(chave, JSON.stringify({ pronta: true, valor: resultado }), TTL_RESULTADO);
    return resultado;
  } catch (erro) {
    await loja.del(chave);
    throw erro;
  }
}

let substituta: LojaIdempotencia | null | undefined;
let cliente: Redis | null | undefined;

/** Testes injetam uma loja em memória. `undefined` volta ao Redis (ou nada). */
export function usarLojaIdempotencia(loja: LojaIdempotencia | null | undefined): void {
  substituta = loja;
}

export function lojaIdempotencia(): LojaIdempotencia | null {
  if (substituta !== undefined) return substituta;
  if (cliente !== undefined) return cliente ? lojaRedis(cliente) : null;
  const url = process.env.REDIS_URL;
  if (!url) {
    cliente = null;
    return null;
  }
  cliente = new Redis(url, { maxRetriesPerRequest: 1, enableReadyCheck: false, lazyConnect: true });
  return lojaRedis(cliente);
}

function lojaRedis(redis: Redis): LojaIdempotencia {
  return {
    get: (chave) => redis.get(chave),
    async setNx(chave, valor, ttl) {
      const ok = await redis.set(chave, valor, 'EX', ttl, 'NX');
      return ok === 'OK';
    },
    async set(chave, valor, ttl) {
      await redis.set(chave, valor, 'EX', ttl);
    },
    del: async (chave) => {
      await redis.del(chave);
    },
  };
}
