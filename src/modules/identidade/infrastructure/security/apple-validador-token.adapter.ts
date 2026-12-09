import { createPublicKey, KeyObject } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { PerfilApple, ValidadorTokenApple } from '../../domain/ports/validador-token-apple.port';
import { kidDoJwt, validarJwtApple } from './apple-jwt';

const URL_JWKS = 'https://appleid.apple.com/auth/keys';
const TTL_MS = 60 * 60 * 1000;

export interface JwkApple {
  kid?: string;
  kty?: string;
  n?: string;
  e?: string;
  alg?: string;
  use?: string;
}

export interface FonteJwksApple {
  chaves(): Promise<readonly JwkApple[]>;
}

/** JWKS da Apple com cache por processo, chaveado pelo `kid`. */
export class FonteJwksAppleHttp implements FonteJwksApple {
  private cache: { ate: number; chaves: JwkApple[] } = { ate: 0, chaves: [] };

  constructor(
    private readonly url = URL_JWKS,
    private readonly agoraMs: () => number = () => Date.now(),
  ) {}

  async chaves(): Promise<readonly JwkApple[]> {
    if (this.agoraMs() < this.cache.ate && this.cache.chaves.length > 0) return this.cache.chaves;
    try {
      const resposta = await fetch(this.url, { signal: AbortSignal.timeout(8_000) });
      if (!resposta.ok) return this.cache.chaves;
      const corpo = (await resposta.json()) as { keys?: JwkApple[] };
      this.cache = { ate: this.agoraMs() + TTL_MS, chaves: corpo.keys ?? [] };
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
      this.logger.warn('Apple recusado: token malformado');
      return null;
    }
    const jwk = await this.chave(kid);
    if (!jwk) {
      this.logger.warn('Apple recusado: kid ausente no JWKS');
      return null;
    }

    let chave: KeyObject;
    try {
      chave = createPublicKey({ key: jwk, format: 'jwk' } as never);
    } catch {
      this.logger.warn('Apple recusado: chave pública inválida');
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
      this.logger.warn(`Apple recusado: ${resultado.motivo ?? 'invalido'}`);
      return null;
    }
    return resultado.perfil;
  }

  private async chave(kid: string): Promise<JwkApple | null> {
    const chaves = await this.fonte.chaves();
    return chaves.find((chave) => chave.kid === kid) ?? null;
  }
}

export function audienciasApple(): string[] {
  return (process.env.APPLE_CLIENT_ID ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
