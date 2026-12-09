import { createPrivateKey, createPublicKey, createSign, KeyObject } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { IdentidadeAppleTrocada, TrocaCodigoApple } from '../../domain/ports/troca-codigo-apple.port';
import { kidDoJwt, validarJwtApple } from './apple-jwt';
import { audienciasApple, FonteJwksAppleHttp } from './apple-validador-token.adapter';

const URL_TOKEN = 'https://appleid.apple.com/auth/token';
const URL_REVOKE = 'https://appleid.apple.com/auth/revoke';

@Injectable()
export class AppleTrocaCodigoAdapter implements TrocaCodigoApple {
  private readonly logger = new Logger(AppleTrocaCodigoAdapter.name);
  private readonly jwks = new FonteJwksAppleHttp();

  async trocar(authorizationCode: string): Promise<string | null> {
    const json = await this.pedirToken(authorizationCode);
    return json?.refresh ?? null;
  }

  async identificar(authorizationCode: string): Promise<IdentidadeAppleTrocada | null> {
    const json = await this.pedirToken(authorizationCode);
    if (!json?.idToken) return null;
    const sub = await this.subDoIdToken(json.idToken);
    if (!sub) return null;
    return { sub, refresh: json.refresh };
  }

  async revogar(refreshToken: string): Promise<boolean> {
    const segredo = segredoDeCliente();
    const clientId = audienciasApple()[0];
    if (!segredo || !clientId || !refreshToken.trim()) {
      this.logger.warn('Apple: revogação ignorada (credencial ausente)');
      return false;
    }
    const corpo = new URLSearchParams({
      client_id: clientId,
      client_secret: segredo,
      token: refreshToken,
      token_type_hint: 'refresh_token',
    });
    try {
      const resposta = await fetch(URL_REVOKE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: corpo,
        signal: AbortSignal.timeout(8_000),
      });
      if (!resposta.ok) {
        this.logger.warn(`Apple: revogação HTTP ${resposta.status}`);
        return false;
      }
      return true;
    } catch {
      this.logger.warn('Apple: falha de rede ao revogar');
      return false;
    }
  }

  private async pedirToken(authorizationCode: string): Promise<{ refresh: string | null; idToken: string | null } | null> {
    const segredo = segredoDeCliente();
    const clientId = audienciasApple()[0];
    if (!segredo || !clientId || !authorizationCode.trim()) {
      this.logger.warn('Apple: troca de authorization code ignorada (credencial ausente)');
      return null;
    }
    const corpo = new URLSearchParams({
      grant_type: 'authorization_code',
      code: authorizationCode,
      client_id: clientId,
      client_secret: segredo,
    });
    try {
      const resposta = await fetch(URL_TOKEN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: corpo,
        signal: AbortSignal.timeout(8_000),
      });
      if (!resposta.ok) {
        this.logger.warn(`Apple: troca de authorization code HTTP ${resposta.status}`);
        return null;
      }
      const json = (await resposta.json()) as { refresh_token?: unknown; id_token?: unknown };
      const refresh = typeof json.refresh_token === 'string' && json.refresh_token.trim() ? json.refresh_token : null;
      const idToken = typeof json.id_token === 'string' && json.id_token.trim() ? json.id_token : null;
      return { refresh, idToken };
    } catch {
      this.logger.warn('Apple: falha de rede ao trocar authorization code');
      return null;
    }
  }

  private async subDoIdToken(idToken: string): Promise<string | null> {
    const kid = kidDoJwt(idToken);
    if (!kid) return null;
    const chaves = await this.jwks.chaves();
    const jwk = chaves.find((chave) => chave.kid === kid);
    if (!jwk) return null;
    try {
      const chave = createPublicKey({ key: jwk, format: 'jwk' } as never);
      const resultado = validarJwtApple({
        token: idToken,
        nonce: '',
        agoraSegundos: Math.floor(Date.now() / 1000),
        audiencias: audienciasApple(),
        chavePublica: chave,
        exigirNonce: false,
      });
      return resultado.ok ? (resultado.perfil?.sub ?? null) : null;
    } catch {
      return null;
    }
  }
}

/** client_secret ES256 (JWT) exigido pela Apple. Sem a chave .p8, devolve null. */
export function segredoDeCliente(agoraSegundos = Math.floor(Date.now() / 1000)): string | null {
  const pem = (process.env.APPLE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n').trim();
  const kid = (process.env.APPLE_KEY_ID ?? '').trim();
  const team = (process.env.APPLE_TEAM_ID ?? '').trim();
  const clientId = audienciasApple()[0];
  if (!pem || !kid || !team || !clientId) return null;

  const cabecalho = Buffer.from(JSON.stringify({ alg: 'ES256', kid })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: team,
      iat: agoraSegundos,
      exp: agoraSegundos + 300,
      aud: 'https://appleid.apple.com',
      sub: clientId,
    }),
  ).toString('base64url');
  const unsigned = `${cabecalho}.${payload}`;
  try {
    const chave = createPrivateKey(pem);
    return `${unsigned}.${assinarEs256(unsigned, chave)}`;
  } catch {
    return null;
  }
}

export function assinarEs256(conteudo: string, chave: KeyObject): string {
  const signer = createSign('SHA256');
  signer.update(conteudo);
  return derParaP1363(signer.sign(chave)).toString('base64url');
}

/** ECDSA P-256: JOSE usa R||S (64 bytes), o Node devolve DER. */
export function derParaP1363(der: Buffer): Buffer {
  let offset = 2;
  if (der[1] & 0x80) offset = 2 + (der[1] & 0x7f);
  const r = lerInteiro(der, offset);
  const s = lerInteiro(der, r.proximo);
  return Buffer.concat([r.bytes, s.bytes]);
}

function lerInteiro(der: Buffer, offset: number): { bytes: Buffer; proximo: number } {
  if (der[offset] !== 0x02) throw new Error('assinatura DER inválida');
  const tamanho = der[offset + 1];
  let valor = der.subarray(offset + 2, offset + 2 + tamanho);
  if (valor.length > 32 && valor[0] === 0) valor = valor.subarray(1);
  if (valor.length < 32) valor = Buffer.concat([Buffer.alloc(32 - valor.length), valor]);
  if (valor.length > 32) valor = valor.subarray(valor.length - 32);
  return { bytes: valor, proximo: offset + 2 + tamanho };
}
