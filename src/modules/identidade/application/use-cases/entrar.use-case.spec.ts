import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Conta } from '../../domain/entities/conta.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { EntrarComGoogleUseCase, EntrarComSenhaUseCase } from './entrar.use-case';

const AGORA = new Date('2026-11-16T15:00:00.000Z');
const conta = (extra: Record<string, unknown> = {}) =>
  Conta.reconstituir({
    id: 'c1', nome: 'Ana', email: new Email('ana@exemplo.com'), username: 'ana', hashSenha: '$argon2id$x', codigoVerificacao: null,
    estado: 'confirmada', criadaEm: AGORA, tentativasCodigo: 0, googleSub: null, origem: 'senha', ...extra,
  } as never);

describe('entrar', () => {
  const repositorio = { buscarPorEmail: vi.fn(), buscarPorGoogleSub: vi.fn(), salvar: vi.fn() };
  const hash = { conferir: vi.fn() };
  const sessao = { emitir: vi.fn() };
  const validador = { validar: vi.fn() };
  const relogio = { agora: () => AGORA };
  const envOriginal = { ...process.env };

  beforeEach(() => {
    for (const m of [...Object.values(repositorio), hash.conferir, sessao.emitir, validador.validar]) m.mockReset();
    sessao.emitir.mockResolvedValue({ accessToken: 'a', refreshToken: 'r' });
  });
  afterEach(() => {
    process.env = { ...envOriginal };
  });

  describe('com senha', () => {
    const uc = () => new EntrarComSenhaUseCase(repositorio as never, hash as never, sessao as never);

    it('recusa conta inexistente, pendente, sem senha ou com senha errada', async () => {
      repositorio.buscarPorEmail.mockResolvedValueOnce(null);
      expect(await uc().executar('a@b.co', 's', false)).toEqual({ tipo: 'recusado' });
      repositorio.buscarPorEmail.mockResolvedValueOnce(conta({ estado: 'pendente' }));
      expect(await uc().executar('a@b.co', 's', false)).toEqual({ tipo: 'recusado' });
      repositorio.buscarPorEmail.mockResolvedValueOnce(conta({ hashSenha: null }));
      expect(await uc().executar('a@b.co', 's', false)).toEqual({ tipo: 'recusado' });
      repositorio.buscarPorEmail.mockResolvedValueOnce(conta());
      hash.conferir.mockResolvedValueOnce(false);
      expect(await uc().executar('a@b.co', 's', false)).toEqual({ tipo: 'recusado' });
    });

    it('emite os tokens quando a senha confere', async () => {
      repositorio.buscarPorEmail.mockResolvedValue(conta());
      hash.conferir.mockResolvedValue(true);
      expect(await uc().executar('a@b.co', 's', true)).toEqual({ tipo: 'ok', tokens: { accessToken: 'a', refreshToken: 'r' } });
      expect(sessao.emitir).toHaveBeenCalledWith('c1', true);
    });
  });

  describe('com Google', () => {
    const uc = () => new EntrarComGoogleUseCase(repositorio as never, validador as never, relogio, sessao as never);
    const perfilGoogle = { sub: 'sub1', email: 'ana@exemplo.com', nome: 'Ana' };

    beforeEach(() => {
      for (const k of ['GOOGLE_SIGN_IN_ENABLED', 'GOOGLE_CLIENT_ID', 'GOOGLE_IOS_CLIENT_ID', 'GOOGLE_ANDROID_CLIENT_ID']) delete process.env[k];
    });

    it('recusa quando o sign-in está desligado no ambiente', async () => {
      expect(await uc().executar('t', false)).toEqual({ tipo: 'recusado' });
      process.env.GOOGLE_CLIENT_ID = 'x';
      process.env.GOOGLE_SIGN_IN_ENABLED = 'false';
      expect(await uc().executar('t', false)).toEqual({ tipo: 'recusado' });
      process.env.GOOGLE_SIGN_IN_ENABLED = '0';
      expect(await uc().executar('t', false)).toEqual({ tipo: 'recusado' });
      expect(validador.validar).not.toHaveBeenCalled();
    });

    it.each(['GOOGLE_CLIENT_ID', 'GOOGLE_IOS_CLIENT_ID', 'GOOGLE_ANDROID_CLIENT_ID'])('habilita por %s e recusa token inválido', async (chave) => {
      process.env[chave] = 'id';
      validador.validar.mockResolvedValue(null);
      expect(await uc().executar('t', false)).toEqual({ tipo: 'recusado' });
      expect(validador.validar).toHaveBeenCalledWith('t');
    });

    it('cria conta nova confirmada e sem senha', async () => {
      process.env.GOOGLE_SIGN_IN_ENABLED = 'true';
      validador.validar.mockResolvedValue(perfilGoogle);
      repositorio.buscarPorGoogleSub.mockResolvedValue(null);
      repositorio.buscarPorEmail.mockResolvedValue(null);
      expect(await uc().executar('t', true)).toMatchObject({ tipo: 'ok' });
      const salva = repositorio.salvar.mock.calls[0][0] as Conta;
      expect(salva).toMatchObject({ estado: 'confirmada', origem: 'google', googleSub: 'sub1' });
    });

    it('vincula e confirma conta existente por sub ou por e-mail', async () => {
      process.env.GOOGLE_SIGN_IN_ENABLED = '1';
      validador.validar.mockResolvedValue(perfilGoogle);
      repositorio.buscarPorGoogleSub.mockResolvedValueOnce(conta({ estado: 'pendente' }));
      await uc().executar('t', false);
      expect((repositorio.salvar.mock.calls[0][0] as Conta).estado).toBe('confirmada');
      repositorio.buscarPorGoogleSub.mockResolvedValueOnce(null);
      repositorio.buscarPorEmail.mockResolvedValueOnce(conta({ estado: 'pendente' }));
      await uc().executar('t', false);
      expect((repositorio.salvar.mock.calls[1][0] as Conta).googleSub).toBe('sub1');
    });
  });
});
