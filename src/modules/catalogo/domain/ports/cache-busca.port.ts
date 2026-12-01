import { PaginaDeLugares } from './catalogo.port';

export const CACHE_BUSCA_CATALOGO = Symbol('CACHE_BUSCA_CATALOGO');

export const TTL_BUSCA_SEGUNDOS = 24 * 60 * 60;

export interface CacheBuscaCatalogo {
  ler(chave: string): Promise<PaginaDeLugares | null>;
  gravar(chave: string, pagina: PaginaDeLugares, ttlSegundos?: number): Promise<void>;
  lerPendente(placeId: string): Promise<Record<string, unknown> | null>;
  gravarPendente(placeId: string, payload: Record<string, unknown>, ttlSegundos?: number): Promise<void>;
  apagarPendente(placeId: string): Promise<void>;
}
