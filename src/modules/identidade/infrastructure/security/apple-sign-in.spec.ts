import { createHash, createSign, createVerify, generateKeyPairSync } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { assinarEs256 } from './apple-troca-codigo.adapter';
import { cifrarRefreshApple, decifrarRefreshApple } from './apple-refresh-cofre';
import { AppleValidadorTokenAdapter, JwkApple } from './apple-validador-token.adapter';

const AGORA_MS = 1_700_000_000_000;
const NONCE = 'nonce-cru-de-teste';
const AUD = 'com.techmayahtrip.app';
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const outraChave = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
const jwk = publicKey.export({ format: 'jwk' }) as JwkApple;
jwk.kid = 'kid-teste';

const envOriginal = { ...process.env };

function hashNonce(nonce: string): string {
  return createHash('sha256').update(nonce).digest('hex');
}

function token(payload: Record<string, unknown>, chave = privateKey): string {
  const cabecalho = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'kid-teste' })).toString('base64url');
  const corpo = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signer = createSign('RSA-SHA256');
  signer.update(`${cabecalho}.${corpo}`);
  return `${cabecalho}.${corpo}.${signer.sign(chave).toString('base64url')}`;
}

function claims(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    iss: 'https://appleid.apple.com',
    aud: AUD,
    exp: AGORA_MS / 1000 + 600,
    iat: AGORA_MS / 1000,
    sub: 'apple-sub-1',
    email: 'ana@example.com',
    email_verified: 'true',
    nonce: hashNonce(NONCE),
    ...extra,
  };
}

function validador(): AppleValidadorTokenAdapter {
  return new AppleValidadorTokenAdapter({ chaves: async () => [jwk] }, () => AGORA_MS);
}

describe('Sign in with Apple — JWT local', () => {
  afterEach(() => {
    process.env = { ...envOriginal };
  });

  it('aceita token válido e devolve o perfil sem o token', async () => {
    process.env.APPLE_CLIENT_ID = AUD;
    const jwt = token(claims());
    const perfil = await validador().validar(jwt, NONCE);
    expect(perfil).toEqual({
      sub: 'apple-sub-1',
      email: 'ana@example.com',
      emailVerificado: true,
      emailPrivado: false,
    });
    expect(JSON.stringify(perfil)).not.toContain(jwt);
  });

  it.each([
    ['expirado', { exp: AGORA_MS / 1000 - 120 }],
    ['aud errado', { aud: 'com.outro.app' }],
    ['nonce errado', { nonce: 'nao-e-o-hash' }],
    ['iss errado', { iss: 'https://evil.example' }],
  ])('recusa %s', async (_nome, extra) => {
    process.env.APPLE_CLIENT_ID = AUD;
    expect(await validador().validar(token(claims(extra)), NONCE)).toBeNull();
  });

  it('recusa assinatura inválida', async () => {
    process.env.APPLE_CLIENT_ID = AUD;
    expect(await validador().validar(token(claims(), outraChave), NONCE)).toBeNull();
  });

  it('marca e-mail relay', async () => {
    process.env.APPLE_CLIENT_ID = `${AUD},com.example.service`;
    const perfil = await validador().validar(
      token(claims({ email: 'abc@privaterelay.appleid.com', is_private_email: 'true' })),
      NONCE,
    );
    expect(perfil).toMatchObject({ emailPrivado: true, emailVerificado: true });
  });
});

describe('cofre do refresh Apple', () => {
  it('cifra e decifra sem guardar o texto puro', () => {
    const pacote = cifrarRefreshApple('refresh-secreto', 'chave-p8');
    expect(pacote).not.toContain('refresh-secreto');
    expect(decifrarRefreshApple(pacote, 'chave-p8')).toBe('refresh-secreto');
  });
});

describe('client_secret ES256', () => {
  it('produz assinatura P-1363 conferível', () => {
    const par = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const conteudo = 'cabecalho.payload';
    const assinatura = assinarEs256(conteudo, par.privateKey);
    const verifier = createVerify('SHA256');
    verifier.update(conteudo);
    expect(
      verifier.verify({ key: par.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(assinatura, 'base64url')),
    ).toBe(true);
  });
});
