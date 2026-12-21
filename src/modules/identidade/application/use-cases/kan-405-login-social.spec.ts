import { createHash, createSign, generateKeyPairSync } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Conta } from '../../domain/entities/conta.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { EntrarComAppleUseCase } from './entrar-com-apple.use-case';
import { EntrarComGoogleUseCase } from './entrar.use-case';
import { AppleValidadorTokenAdapter, FonteJwksAppleHttp } from '../../infrastructure/security/apple-validador-token.adapter';

const AGORA = new Date('2026-12-21T10:00:00.000Z');

function assinarJwtApple(params: {
  kid: string;
  privateKey: ReturnType<typeof generateKeyPairSync>['privateKey'];
  payload: Record<string, unknown>;
}): string {
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: params.kid })).toString('base64url');
  const body = Buffer.from(JSON.stringify(params.payload)).toString('base64url');
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${body}`);
  const sig = signer.sign(params.privateKey).toString('base64url');
  return `${header}.${body}.${sig}`;
}

describe('KAN-405 Login social (Google e Apple)', () => {
  const envOriginal = { ...process.env };

  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    process.env = { ...envOriginal };
  });

  it('AC-O2: AppleValidadorTokenAdapter recarrega JWKS em rotação de kid e valida token', async () => {
    process.env.APPLE_CLIENT_ID = 'com.techmayahtrip.app';
    const parAntigo = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const parNovo = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const jwkAntigo = { ...(parAntigo.publicKey.export({ format: 'jwk' }) as Record<string, unknown>), kid: 'kid-old' };
    const jwkNovo = { ...(parNovo.publicKey.export({ format: 'jwk' }) as Record<string, unknown>), kid: 'kid-new' };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ keys: [jwkAntigo] }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ keys: [jwkAntigo, jwkNovo] }) });
    vi.stubGlobal('fetch', fetchMock);

    const agoraMs = AGORA.getTime();
    const agoraSeg = Math.floor(agoraMs / 1000);
    const nonce = 'nonce-aleatorio-405';
    const token = assinarJwtApple({
      kid: 'kid-new',
      privateKey: parNovo.privateKey,
      payload: {
        iss: 'https://appleid.apple.com',
        aud: 'com.techmayahtrip.app',
        sub: 'apple-sub-001',
        exp: agoraSeg + 600,
        iat: agoraSeg - 10,
        nonce: createHash('sha256').update(nonce).digest('hex'),
      },
    });

    const fonte = new FonteJwksAppleHttp('https://appleid.apple.com/auth/keys', () => agoraMs);
    const validador = new AppleValidadorTokenAdapter(fonte, () => agoraMs);
    const perfil = await validador.validar(token, nonce);
    expect(perfil).toEqual({
      sub: 'apple-sub-001',
      email: null,
      emailVerificado: false,
      emailPrivado: false,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('AC-O2: 2o login Apple sem email nem nome autentica pelo appleSub sem erro', async () => {
    process.env.APPLE_CLIENT_ID = 'com.techmayahtrip.app';
    const contaExistente = Conta.criarPorApple({
      id: 'u-apple-1',
      nome: 'Jean',
      email: new Email('xyz@privaterelay.appleid.com'),
      appleSub: 'apple-sub-001',
      criadaEm: AGORA,
    });
    const repo = {
      buscarPorAppleSub: vi.fn().mockResolvedValue(contaExistente),
      buscarPorEmail: vi.fn(),
      salvar: vi.fn(),
      guardarRefreshApple: vi.fn(),
    };
    const validador = {
      validar: vi.fn().mockResolvedValue({ sub: 'apple-sub-001', email: null, emailVerificado: false, emailPrivado: false }),
    };
    const troca = { trocar: vi.fn() };
    const sessao = { emitir: vi.fn().mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1' }) };

    const uc = new EntrarComAppleUseCase(repo as never, validador as never, troca as never, { agora: () => AGORA }, sessao as never);
    const res = await uc.executar({ identityToken: 'jwt', nonce: 'n', manterConectado: true });
    expect(res).toEqual({
      tipo: 'ok',
      tokens: { accessToken: 'a1', refreshToken: 'r1' },
      userId: 'u-apple-1',
      email: 'xyz@privaterelay.appleid.com',
    });
    expect(repo.buscarPorEmail).not.toHaveBeenCalled();
  });

  it('AC-O3: EntrarComGoogleUseCase habilita por GOOGLE_WEB_CLIENT_ID, vincula conta existente sem duplicar e repassa access_token', async () => {
    for (const k of ['GOOGLE_SIGN_IN_ENABLED', 'GOOGLE_CLIENT_ID', 'GOOGLE_IOS_CLIENT_ID', 'GOOGLE_ANDROID_CLIENT_ID']) delete process.env[k];
    process.env.GOOGLE_WEB_CLIENT_ID = 'web-id';
    const contaLocal = Conta.reconstituir({
      id: 'u-local-1',
      nome: 'Jean Local',
      email: new Email('jean@exemplo.com'),
      username: 'jean',
      hashSenha: '$argon2id$hash',
      codigoVerificacao: null,
      estado: 'confirmada',
      criadaEm: AGORA,
      tentativasCodigo: 0,
      googleSub: null,
      origem: 'senha',
    });
    const repo = {
      buscarPorGoogleSub: vi.fn().mockResolvedValue(null),
      buscarPorEmail: vi.fn().mockResolvedValue(contaLocal),
      salvar: vi.fn(),
    };
    const validador = {
      validar: vi.fn().mockResolvedValue({ sub: 'g-sub-99', email: 'jean@exemplo.com', nome: 'Jean Google' }),
    };
    const sessao = { emitir: vi.fn().mockResolvedValue({ accessToken: 'at', refreshToken: 'rt' }) };

    const uc = new EntrarComGoogleUseCase(repo as never, validador as never, { agora: () => AGORA }, sessao as never);
    const res = await uc.executar('web-access-token', true, 'access_token');
    expect(validador.validar).toHaveBeenCalledWith('web-access-token', 'access_token');
    expect(res).toEqual({
      tipo: 'ok',
      tokens: { accessToken: 'at', refreshToken: 'rt' },
      userId: 'u-local-1',
      email: 'jean@exemplo.com',
    });
    const salva = repo.salvar.mock.calls[0][0] as Conta;
    expect(salva.id).toBe('u-local-1');
    expect(salva.googleSub).toBe('g-sub-99');
  });
});
