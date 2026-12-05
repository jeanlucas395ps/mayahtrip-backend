export const CACHE_ROTEIRO_LUGAR = Symbol('CACHE_ROTEIRO_LUGAR');

export interface CacheRoteiroLugar {
  get(chave: string): Promise<string | null>;
  set(chave: string, valor: string, ttlSegundos: number): Promise<void>;
}
