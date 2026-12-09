import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Logger } from '@nestjs/common';
import { Conta } from '../../domain/entities/conta.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { EntrarComAppleUseCase } from './entrar-com-apple.use-case';

const AGORA = new Date('2026-12-09T12:00:00.000Z');
const TOKEN = 'identity-token-de-teste';
const NONCE = 'nonce-cru';

const conta = (extra: Record<string, unknown> = {}) =>
  Conta.reconstituir({
    id: 'c1',
    nome: 'Ana',
    email: new Email('ana@exemplo.com'),
    username: 'ana',
    hashSenha: '$argon2id$x',
    codigoVerificacao: null,
    estado: 'confirmada',
    criadaEm: AGORA,
    tentativasCodigo: 0,
    googleSub: null,
    origem: 'senha',
    ...extra,
  } as never);

const perfil = (extra: Record<string, unknown> = {}) => ({
  sub: 'apple-sub-1',
  email: 'ana@exemplo.com',
  emailVerificado: true,
  emailPrivado: false,
  ...extra,
});

describe('EntrarComAppleUseCase', () => {
  const repositorio = {
    buscarPorEmail: vi.fn(),
    buscarPorAppleSub: vi.fn(),
    salvar: vi.fn(),
    guardarRefreshApple: vi.fn(),
  };
  const validador = { validar: vi.fn() };
  const troca = { trocar: vi.fn() };
  const sessao = { emitir: vi.fn() };
  const relogio = { agora: () => AGORA };
  const envOriginal = { ...process.env };
  const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);

  const uc = () => new EntrarComAppleUseCase(repositorio as never, validador as never, troca as never, relogio, sessao as never);

  const entrada = (extra: Record<string, unknown> = {}) => ({
    identityToken: TOKEN,
    nonce: NONCE,
    manterConectado: true,
    ...extra,
  });

  beforeEach(() => {
    for (const mock of [...Object.values(repositorio), validador.validar, troca.trocar, sessao.emitir]) mock.mockReset();
    sessao.emitir.mockResolvedValue({ accessToken: 'a', refreshToken: 'r' });
    repositorio.salvar.mockImplementation(async (c: Conta) => c);
    process.env.APPLE_SIGN_IN_ENABLED = 'true';
    process.env.APPLE_CLIENT_ID = 'com.techmayahtrip.app';
    warn.mockClear();
  });

  afterEach(() => {
    process.env = { ...envOriginal };
  });

  it('flag desligada não valida o token', async () => {
    process.env.APPLE_SIGN_IN_ENABLED = 'false';
    expect(await uc().executar(entrada())).toEqual({ tipo: 'desabilitado' });
    expect(validador.validar).not.toHaveBeenCalled();
  });

  it('token inválido é recusado e o token não vai para o log', async () => {
    validador.validar.mockResolvedValue(null);
    expect(await uc().executar(entrada())).toEqual({ tipo: 'recusado' });
    expect(warn.mock.calls.flat().join(' ')).not.toContain(TOKEN);
    expect(warn.mock.calls.flat().join(' ')).not.toContain(NONCE);
  });

  it('cria conta no primeiro login e reentra na mesma conta pelo sub', async () => {
    validador.validar.mockResolvedValue(perfil({ givenName: undefined }));
    repositorio.buscarPorAppleSub.mockResolvedValueOnce(null);
    repositorio.buscarPorEmail.mockResolvedValueOnce(null);
    const primeira = await uc().executar(entrada({ givenName: 'Ana', familyName: 'Silva' }));
    expect(primeira.tipo).toBe('ok');
    const criada = repositorio.salvar.mock.calls[0][0] as Conta;
    expect(criada).toMatchObject({ estado: 'confirmada', origem: 'apple', appleSub: 'apple-sub-1', nome: 'Ana Silva' });
    expect(criada.temSenha).toBe(false);

    repositorio.buscarPorAppleSub.mockResolvedValueOnce(criada);
    const segunda = await uc().executar(entrada());
    expect(segunda).toMatchObject({ tipo: 'ok', userId: criada.id });
    expect(sessao.emitir).toHaveBeenLastCalledWith(criada.id, true);
  });

  it('e-mail relay cria conta nova e não vincula outra', async () => {
    validador.validar.mockResolvedValue(
      perfil({ email: 'abc@privaterelay.appleid.com', emailPrivado: true, emailVerificado: true }),
    );
    repositorio.buscarPorAppleSub.mockResolvedValue(null);
    repositorio.buscarPorEmail.mockResolvedValue(null);
    expect((await uc().executar(entrada())).tipo).toBe('ok');
    const criada = repositorio.salvar.mock.calls[0][0] as Conta;
    expect(criada.email.valor).toBe('abc@privaterelay.appleid.com');
    expect(criada.id).not.toBe('c1');
    expect(criada.nome).toBe('Viajante');
  });

  it('não vincula relay quando o e-mail já é de outra conta', async () => {
    validador.validar.mockResolvedValue(
      perfil({ email: 'abc@privaterelay.appleid.com', emailPrivado: true, emailVerificado: true }),
    );
    repositorio.buscarPorAppleSub.mockResolvedValue(null);
    repositorio.buscarPorEmail.mockResolvedValue(conta());
    expect(await uc().executar(entrada())).toEqual({ tipo: 'recusado' });
    expect(repositorio.salvar).not.toHaveBeenCalled();
  });

  it('vincula conta existente quando o e-mail é verificado e não é relay', async () => {
    validador.validar.mockResolvedValue(perfil());
    repositorio.buscarPorAppleSub.mockResolvedValue(null);
    repositorio.buscarPorEmail.mockResolvedValue(conta({ estado: 'pendente' }));
    const resultado = await uc().executar(entrada());
    expect(resultado).toMatchObject({ tipo: 'ok', userId: 'c1' });
    const salva = repositorio.salvar.mock.calls[0][0] as Conta;
    expect(salva.appleSub).toBe('apple-sub-1');
    expect(salva.estado).toBe('confirmada');
  });

  it('não vincula e-mail não verificado que já existe', async () => {
    validador.validar.mockResolvedValue(perfil({ emailVerificado: false }));
    repositorio.buscarPorAppleSub.mockResolvedValue(null);
    repositorio.buscarPorEmail.mockResolvedValue(conta());
    expect(await uc().executar(entrada())).toEqual({ tipo: 'recusado' });
    expect(repositorio.salvar).not.toHaveBeenCalled();
  });

  it('guarda o refresh e segue o login se a troca falhar', async () => {
    validador.validar.mockResolvedValue(perfil());
    repositorio.buscarPorAppleSub.mockResolvedValue(conta({ appleSub: 'apple-sub-1', origem: 'apple' }));
    troca.trocar.mockRejectedValueOnce(new Error('rede'));
    expect((await uc().executar(entrada({ authorizationCode: 'codigo' }))).tipo).toBe('ok');
    troca.trocar.mockResolvedValueOnce('refresh-1');
    expect((await uc().executar(entrada({ authorizationCode: 'codigo' }))).tipo).toBe('ok');
    expect(repositorio.guardarRefreshApple).toHaveBeenCalledWith('c1', 'apple-sub-1', 'refresh-1');
    expect(warn.mock.calls.flat().join(' ')).not.toContain('codigo');
    expect(warn.mock.calls.flat().join(' ')).not.toContain('refresh-1');
  });
});
