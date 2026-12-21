import { createPublicKey, KeyObject } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { PerfilApple, ValidadorTokenApple } from '../../domain/ports/validador-token-apple.port';
import { kidDoJwt, validarJwtApple } from './apple-jwt';

const URL_JWKS = 'https://appleid.apple.com/auth/keys';
const TTL_MS = 60 * 60 * 1000;
const COOLDOWN_RECARGA_MS = 60 * 1000;

export interface JwkApple {
  kid?: string;
  kty?: string;
  n?: string;
  e?: string;
  alg?: string;
  use?: string;
}

export interface FonteJwksApple {
  chaves(forcarRecarga?: boolean): Promise<readonly JwkApple[]>;
}

/** JWKS da Apple com cache por processo, chaveado pelo kid, com recarga em rotação. */
export class FonteJwksAppleHttp implements FonteJwksApple {
  private cache: { ate: number; ultimaRecargaForcada: number; chaves: JwkApple[] } = {
    ate: 0,
    ultimaRecargaForcada: 0,
    chaves: [],
  };

  constructor(
    private readonly url = URL_JWKS,
    private readonly agoraMs: () => number = () => Date.now(),
  ) {}

  async chaves(forcarRecarga = false): Promise<readonly JwkApple[]> {
    const agora = this.agoraMs();
    const cacheValido = agora < this.cache.ate && this.cache.chaves.length > 0;
    if (cacheValido && !forcarRecarga) return this.cache.chaves;
    if (
      forcarRecarga &&
      agora - this.cache.ultimaRecargaForcada < COOLDOWN_RECARGA_MS &&
      this.cache.chaves.length > 0
    ) {
      return this.cache.chaves;
    }
    try {
      const resposta = await fetch(this.url, { signal: AbortSignal.timeout(8_000) });
      if (!resposta.ok) return this.cache.chaves;
      const corpo = (await resposta.json()) as { keys?: JwkApple[] };
      this.cache = {
        ate: agora + TTL_MS,
        ultimaRecargaForcada: forcarRecarga ? agora : this.cache.ultimaRecargaForcada,
        chaves: corpo.keys ?? [],
      };
      return this.cache.chaves;
    } catch {
      return this.cache.chaves;
    }
  }
}

@Injectable()
export class AppleValidadorTokenAdapter implements ValidadorTokenApple {
  private readonly logger = new Logger(AppleValidadorTokenAdapter.name);

  constructor(
    private readonly fonte: FonteJwksApple = new FonteJwksAppleHttp(),
    private readonly agoraMs: () => number = () => Date.now(),
  ) {}

  async validar(identityToken: string, nonce: string): Promise<PerfilApple | null> {
    const kid = kidDoJwt(identityToken);
    if (!kid) {
      this.logger.warn('Apple recusado: reason=malformed_token');
      return null;
    }
    const jwk = await this.chave(kid);
    if (!jwk) {
      this.logger.warn(`Apple recusado: reason=jwks_kid_not_found kid=${kid}`);
      return null;
    }

    let chave: KeyObject;
    try {
      chave = createPublicKey({ key: jwk, format: 'jwk' } as never);
    } catch {
      this.logger.warn('Apple recusado: reason=invalid_public_key');
      return null;
    }

    const resultado = validarJwtApple({
      token: identityToken,
      nonce,
      agoraSegundos: Math.floor(this.agoraMs() / 1000),
      audiencias: audienciasApple(),
      chavePublica: chave,
    });
    if (!resultado.ok || !resultado.perfil) {
      this.logger.warn(`Apple recusado: reason=${resultado.motivo ?? 'invalid_token'}`);
      return null;
    }
    return resultado.perfil;
  }

  private async chave(kid: string): Promise<JwkApple | null> {
    const chaves = await this.fonte.chaves(false);
    const encontrada = chaves.find((chave) => chave.kid === kid);
    if (encontrada) return encontrada;
    const atualizadas = await this.fonte.chaves(true);
    return atualizadas.find((chave) => chave.kid === kid) ?? null;
  }
}

export function audienciasApple(): string[] {
  return (process.env.APPLE_CLIENT_ID ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
