import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { NotificacaoUseCase } from '../../../../notificacao/application/notificacao.use-case';
import { SessaoDeAcesso } from '../../../application/sessao-de-acesso';
import { ConfirmarContaUseCase, ReenviarCodigoUseCase } from '../../../application/use-cases/confirmar-conta.use-case';
import { CriarContaUseCase } from '../../../application/use-cases/criar-conta.use-case';
import { EntrarComAppleUseCase } from '../../../application/use-cases/entrar-com-apple.use-case';
import { EntrarComGoogleUseCase, EntrarComSenhaUseCase } from '../../../application/use-cases/entrar.use-case';
import { EmitirHandoffUseCase, TrocarHandoffUseCase } from '../../../application/use-cases/handoff.use-case';
import { ConferirCodigoDeSenhaUseCase, PedirCodigoDeSenhaUseCase, RedefinirSenhaUseCase } from '../../../application/use-cases/recuperar-senha.use-case';
import { VerificarEmailDisponivelUseCase } from '../../../application/use-cases/verificar-email-disponivel.use-case';
import { VerificarUsernameDisponivelUseCase } from '../../../application/use-cases/verificar-username-disponivel.use-case';
import { UsernameEmUsoError } from '../../../domain/ports/perfil-repositorio.port';
import { UsernameInvalidoError } from '../../../domain/value-objects/username.vo';
import { AccessTokenGuard } from '../guards/access-token.guard';
import { AuthController } from './auth.controller';

const tokens = { accessToken: 'a', refreshToken: 'r' };
const cadastro = { nome: 'Ana', usuario: '@ana', email: 'ana@x.com', senha: 'senha-segura', aceitouTermos: true };

describe('AuthController (HTTP)', () => {
  const m = {
    criarConta: { executar: vi.fn() },
    confirmarConta: { executar: vi.fn() },
    reenviarCodigo: { executar: vi.fn() },
    entrarComSenha: { executar: vi.fn() },
    entrarComGoogle: { executar: vi.fn() },
    entrarComApple: { executar: vi.fn() },
    sessao: { renovar: vi.fn(), encerrarLocal: vi.fn() },
    emitirHandoff: { executar: vi.fn() },
    trocarHandoff: { executar: vi.fn() },
    pedirSenha: { executar: vi.fn(), reenviar: vi.fn() },
    conferirSenha: { executar: vi.fn() },
    redefinirSenha: { executar: vi.fn() },
    verificarEmail: { executar: vi.fn() },
    verificarUsername: { executar: vi.fn() },
    avisos: { vincularConvitesPendentesDoEmail: vi.fn() },
  };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());
  const ambiente = process.env.NODE_ENV;

  beforeEach(async () => {
    for (const grupo of Object.values(m)) for (const mock of Object.values(grupo)) mock.mockReset();
    m.avisos.vincularConvitesPendentesDoEmail.mockResolvedValue(undefined);
    app = await montarApp({
      controllers: [AuthController],
      providers: [
        { provide: CriarContaUseCase, useValue: m.criarConta },
        { provide: ConfirmarContaUseCase, useValue: m.confirmarConta },
        { provide: ReenviarCodigoUseCase, useValue: m.reenviarCodigo },
        { provide: EntrarComSenhaUseCase, useValue: m.entrarComSenha },
        { provide: EntrarComGoogleUseCase, useValue: m.entrarComGoogle },
        { provide: EntrarComAppleUseCase, useValue: m.entrarComApple },
        { provide: SessaoDeAcesso, useValue: m.sessao },
        { provide: EmitirHandoffUseCase, useValue: m.emitirHandoff },
        { provide: TrocarHandoffUseCase, useValue: m.trocarHandoff },
        { provide: PedirCodigoDeSenhaUseCase, useValue: m.pedirSenha },
        { provide: ConferirCodigoDeSenhaUseCase, useValue: m.conferirSenha },
        { provide: RedefinirSenhaUseCase, useValue: m.redefinirSenha },
        { provide: VerificarEmailDisponivelUseCase, useValue: m.verificarEmail },
        { provide: VerificarUsernameDisponivelUseCase, useValue: m.verificarUsername },
        { provide: NotificacaoUseCase, useValue: m.avisos },
      ],
      guards: [AccessTokenGuard],
    });
  });
  afterEach(async () => {
    process.env.NODE_ENV = ambiente;
    await app.close();
  });

  describe('disponibilidade', () => {
    it('e-mail: valida o formato e devolve a resposta do use case', async () => {
      m.verificarEmail.executar.mockResolvedValue({ disponivel: true });
      expect((await http().get('/v1/auth/email-availability?email=a@x.com')).body).toEqual({ disponivel: true });
      expect((await http().get('/v1/auth/email-availability?email=x')).status).toBe(400);
    });

    it('usuário: devolve a disponibilidade, 400 para nome inválido do domínio e 500 para falha inesperada', async () => {
      m.verificarUsername.executar.mockResolvedValueOnce({ disponivel: false });
      expect((await http().get('/v1/auth/username-availability?usuario=ana')).body).toEqual({ disponivel: false });
      m.verificarUsername.executar.mockRejectedValueOnce(new UsernameInvalidoError());
      expect((await http().get('/v1/auth/username-availability?usuario=ana')).status).toBe(400);
      m.verificarUsername.executar.mockRejectedValueOnce(new Error('banco'));
      expect((await http().get('/v1/auth/username-availability?usuario=ana')).status).toBe(500);
      expect((await http().get('/v1/auth/username-availability?usuario=com%20espaco')).status).toBe(400);
    });
  });

  describe('sign-up', () => {
    it('responde 202 com a mensagem neutra (não revela se o e-mail já existe) e normaliza o usuário', async () => {
      m.criarConta.executar.mockResolvedValue({});
      const res = await http().post('/v1/auth/sign-up').send(cadastro);
      expect(res.status).toBe(202);
      expect(res.body.mensagem).toContain('Se o e-mail informado ainda não tiver conta');
      expect(m.criarConta.executar).toHaveBeenCalledWith({ nome: 'Ana', usuario: 'ana', email: 'ana@x.com', senhaPlana: 'senha-segura', idioma: 'pt-BR' });
    });

    it('devolve o código de verificação só fora de produção', async () => {
      m.criarConta.executar.mockResolvedValue({ codigoDev: '1234' });
      process.env.NODE_ENV = 'development';
      expect((await http().post('/v1/auth/sign-up').send(cadastro)).body.codigoDev).toBe('1234');
      process.env.NODE_ENV = 'production';
      expect((await http().post('/v1/auth/sign-up').send(cadastro)).body).not.toHaveProperty('codigoDev');
    });

    it('usuário em uso é 409 e usuário inválido é 400, em português', async () => {
      m.criarConta.executar.mockRejectedValueOnce(new UsernameEmUsoError());
      const emUso = await http().post('/v1/auth/sign-up').send(cadastro);
      expect(emUso.status).toBe(409);
      m.criarConta.executar.mockRejectedValueOnce(new UsernameInvalidoError());
      expect((await http().post('/v1/auth/sign-up').send(cadastro)).status).toBe(400);
      m.criarConta.executar.mockRejectedValueOnce(new Error('smtp'));
      expect((await http().post('/v1/auth/sign-up').send(cadastro)).status).toBe(500);
    });

    it.each([
      ['sem aceitar os termos', { ...cadastro, aceitouTermos: false }],
      ['senha curta', { ...cadastro, senha: '1234567' }],
      ['e-mail inválido', { ...cadastro, email: 'x' }],
    ])('recusa cadastro %s', async (_nome, corpo) => {
      expect((await http().post('/v1/auth/sign-up').send(corpo)).status).toBe(400);
      expect(m.criarConta.executar).not.toHaveBeenCalled();
    });
  });

  describe('confirmação de conta', () => {
    it('confirma, vincula convites pendentes do e-mail e responde no idioma pedido', async () => {
      m.confirmarConta.executar.mockResolvedValue({ tipo: 'confirmada', userId: 'u1', email: 'ana@x.com' });
      const res = await http().post('/v1/auth/confirm').send({ email: 'ana@x.com', codigo: '1234', idioma: 'en' });
      expect(res.body).toEqual({ mensagem: 'Account created.' });
      expect(m.avisos.vincularConvitesPendentesDoEmail).toHaveBeenCalledWith('u1', 'ana@x.com');
    });

    it('falha ao vincular convites não derruba a confirmação', async () => {
      m.confirmarConta.executar.mockResolvedValue({ tipo: 'confirmada', userId: 'u1', email: 'ana@x.com' });
      m.avisos.vincularConvitesPendentesDoEmail.mockRejectedValueOnce(new Error('kafka'));
      expect((await http().post('/v1/auth/confirm').send({ email: 'ana@x.com', codigo: '1234' })).body.mensagem).toBe('Conta criada.');
      m.avisos.vincularConvitesPendentesDoEmail.mockRejectedValueOnce('texto');
      expect((await http().post('/v1/auth/confirm').send({ email: 'ana@x.com', codigo: '1234' })).status).toBe(200);
    });

    it('código errado informa as tentativas restantes; esgotadas ou bloqueada pedem novo código', async () => {
      m.confirmarConta.executar.mockResolvedValueOnce({ tipo: 'incorreto', tentativasRestantes: 3 });
      const tres = await http().post('/v1/auth/confirm').send({ email: 'a@x.com', codigo: '0000' });
      expect([tres.status, tres.body]).toEqual([400, { message: 'Código incorreto. Você ainda tem 3 tentativas.', tentativasRestantes: 3 }]);
      m.confirmarConta.executar.mockResolvedValueOnce({ tipo: 'incorreto', tentativasRestantes: 1 });
      expect((await http().post('/v1/auth/confirm').send({ email: 'a@x.com', codigo: '0000', idioma: 'es' })).body.message).toBe('Código incorrecto. Te queda 1 intento.');
      m.confirmarConta.executar.mockResolvedValueOnce({ tipo: 'incorreto', tentativasRestantes: 0 });
      expect((await http().post('/v1/auth/confirm').send({ email: 'a@x.com', codigo: '0000' })).body).toEqual({ message: 'Você errou 5 vezes. Por segurança, peça um novo código.', tentativasRestantes: 0 });
      m.confirmarConta.executar.mockResolvedValueOnce({ tipo: 'bloqueada' });
      expect((await http().post('/v1/auth/confirm').send({ email: 'a@x.com', codigo: '0000' })).body.tentativasRestantes).toBe(0);
    });

    it.each(['123', '12345', 'abcd'])('código "%s" é recusado antes do use case', async (codigo) => {
      expect((await http().post('/v1/auth/confirm').send({ email: 'a@x.com', codigo })).status).toBe(400);
      expect(m.confirmarConta.executar).not.toHaveBeenCalled();
    });

    it('reenvio: 202 com mensagem, 400 se pediu cedo, código só fora de produção', async () => {
      m.reenviarCodigo.executar.mockResolvedValueOnce({ tipo: 'enviado' });
      const ok = await http().post('/v1/auth/resend-code').send({ email: 'a@x.com', idioma: 'en' });
      expect([ok.status, ok.body.mensagem]).toEqual([202, 'If the account is still pending, we will send a new code.']);
      expect(m.reenviarCodigo.executar).toHaveBeenCalledWith('a@x.com', 'en');
      m.reenviarCodigo.executar.mockResolvedValueOnce({ tipo: 'cedo' });
      const cedo = await http().post('/v1/auth/resend-code').send({ email: 'a@x.com' });
      expect([cedo.status, cedo.body.message]).toEqual([400, 'Aguarde para pedir um novo código.']);
    });
  });

  describe('sessão', () => {
    it('sign-in devolve os tokens; "manter conectado" é verdadeiro por padrão', async () => {
      m.entrarComSenha.executar.mockResolvedValue({ tipo: 'ok', tokens });
      expect((await http().post('/v1/auth/sign-in').send({ email: 'a@x.com', senha: 'x' })).body).toEqual(tokens);
      expect(m.entrarComSenha.executar).toHaveBeenLastCalledWith('a@x.com', 'x', true);
      await http().post('/v1/auth/sign-in').send({ email: 'a@x.com', senha: 'x', manterConectado: false });
      expect(m.entrarComSenha.executar).toHaveBeenLastCalledWith('a@x.com', 'x', false);
    });

    it.each([
      ['sign-in', '/v1/auth/sign-in', { email: 'a@x.com', senha: 'x' }, 'entrarComSenha', 'Não foi possível entrar.'],
      ['google', '/v1/auth/google', { token: 't' }, 'entrarComGoogle', 'Não foi possível entrar.'],
      ['handoff/exchange', '/v1/auth/handoff/exchange', { codigo: 'c' }, 'trocarHandoff', 'Código inválido.'],
    ])('%s recusado é 401 com mensagem genérica', async (_nome, rota, corpo, alvo, texto) => {
      (m as Record<string, { executar: ReturnType<typeof vi.fn> }>)[alvo].executar.mockResolvedValue({ tipo: 'recusado' });
      const res = await http().post(rota).send(corpo);
      expect([res.status, res.body.message]).toEqual([401, texto]);
    });

    it('apple devolve a sessão, 401 INVALID_TOKEN ou 403 quando desligado', async () => {
      m.entrarComApple.executar.mockResolvedValueOnce({ tipo: 'ok', tokens, userId: 'u1', email: 'a@x.com' });
      const ok = await http().post('/v1/auth/apple').send({ identityToken: 'jwt', nonce: 'cru', givenName: 'Ana' });
      expect(ok.status).toBe(200);
      expect(ok.body).toEqual(tokens);
      expect(ok.body.identityToken).toBeUndefined();
      expect(m.avisos.vincularConvitesPendentesDoEmail).toHaveBeenCalledWith('u1', 'a@x.com');

      m.entrarComApple.executar.mockResolvedValueOnce({ tipo: 'recusado' });
      const ruim = await http().post('/v1/auth/apple').send({ identityToken: 'jwt', nonce: 'cru' });
      expect(ruim.status).toBe(401);
      expect(ruim.body.code).toBe('INVALID_TOKEN');
      expect(ruim.body.stack).toBeUndefined();
      expect(JSON.stringify(ruim.body)).not.toContain('jwt');

      m.entrarComApple.executar.mockResolvedValueOnce({ tipo: 'desabilitado' });
      const off = await http().post('/v1/auth/apple').send({ identityToken: 'jwt', nonce: 'cru' });
      expect(off.status).toBe(403);
      expect(off.body.code).toBe('SIGN_IN_DISABLED');
    });

    it('google e troca de handoff devolvem os tokens', async () => {
      m.entrarComGoogle.executar.mockResolvedValue({ tipo: 'ok', tokens });
      expect((await http().post('/v1/auth/google').send({ token: 't', manterConectado: false })).body).toEqual(tokens);
      expect(m.entrarComGoogle.executar).toHaveBeenCalledWith('t', false);
      m.trocarHandoff.executar.mockResolvedValue({ tipo: 'ok', tokens });
      expect((await http().post('/v1/auth/handoff/exchange').send({ codigo: 'c' })).body).toEqual(tokens);
    });

    it('refresh renova ou devolve 401', async () => {
      m.sessao.renovar.mockResolvedValueOnce({ tipo: 'ok', tokens });
      expect((await http().post('/v1/auth/refresh').send({ refreshToken: 'r' })).body).toEqual(tokens);
      m.sessao.renovar.mockResolvedValueOnce({ tipo: 'recusado' });
      expect((await http().post('/v1/auth/refresh').send({ refreshToken: 'r' })).status).toBe(401);
    });

    it('handoff emite o código para a conta logada (201)', async () => {
      m.emitirHandoff.executar.mockResolvedValue({ codigo: 'abc' });
      const res = await http().post('/v1/auth/handoff');
      expect([res.status, res.body]).toEqual([201, { codigo: 'abc' }]);
      expect(m.emitirHandoff.executar).toHaveBeenCalledWith(CONTA_DE_TESTE);
    });

    it('logout encerra a sessão local (204) ou devolve 401', async () => {
      m.sessao.encerrarLocal.mockResolvedValueOnce(true);
      expect((await http().post('/v1/auth/logout').send({ refreshToken: 'r' })).status).toBe(204);
      expect(m.sessao.encerrarLocal).toHaveBeenCalledWith(CONTA_DE_TESTE, 'r', 'jti-1');
      m.sessao.encerrarLocal.mockResolvedValueOnce(false);
      const res = await http().post('/v1/auth/logout').send({ refreshToken: 'r' });
      expect([res.status, res.body.message]).toEqual([401, 'Não foi possível sair.']);
    });
  });

  describe('recuperação de senha', () => {
    it('pedido responde 202 com mensagem neutra no idioma e o código só fora de produção', async () => {
      m.pedirSenha.executar.mockResolvedValue({ tipo: 'enviado', codigoDev: '9999' });
      process.env.NODE_ENV = 'development';
      const res = await http().post('/v1/auth/forgot-password').send({ email: 'a@x.com', idioma: 'es' });
      expect(res.status).toBe(202);
      expect(res.body).toEqual({ mensagem: 'Si existe una cuenta con este correo, enviaremos un código de verificación.', codigoDev: '9999' });
      process.env.NODE_ENV = 'production';
      expect((await http().post('/v1/auth/forgot-password').send({ email: 'a@x.com' })).body).not.toHaveProperty('codigoDev');
    });

    it('reenvio recusa pedido cedo demais', async () => {
      m.pedirSenha.reenviar.mockResolvedValueOnce({ tipo: 'enviado' });
      expect((await http().post('/v1/auth/forgot-password/resend').send({ email: 'a@x.com' })).status).toBe(202);
      m.pedirSenha.reenviar.mockResolvedValueOnce({ tipo: 'cedo' });
      expect((await http().post('/v1/auth/forgot-password/resend').send({ email: 'a@x.com' })).body.message).toBe('Aguarde para pedir um novo código.');
    });

    it('conferir código: aceito é 204; incorreto informa tentativas; bloqueada e qualquer outro estado pedem novo código', async () => {
      m.conferirSenha.executar.mockResolvedValueOnce({ tipo: 'aceito' });
      expect((await http().post('/v1/auth/forgot-password/confirm').send({ email: 'a@x.com', codigo: '1234' })).status).toBe(204);
      m.conferirSenha.executar.mockResolvedValueOnce({ tipo: 'incorreto', tentativasRestantes: 2 });
      const incorreto = await http().post('/v1/auth/forgot-password/confirm').send({ email: 'a@x.com', codigo: '1234' });
      expect(incorreto.body).toEqual({ message: 'Código incorreto. Você ainda tem 2 tentativas.', tentativasRestantes: 2 });
      m.conferirSenha.executar.mockResolvedValueOnce({ tipo: 'bloqueada' });
      expect((await http().post('/v1/auth/forgot-password/confirm').send({ email: 'a@x.com', codigo: '1234', idioma: 'en' })).body.message).toBe('You got it wrong 5 times. For security, request a new code.');
      m.conferirSenha.executar.mockResolvedValueOnce({ tipo: 'desconhecido' });
      expect((await http().post('/v1/auth/forgot-password/confirm').send({ email: 'a@x.com', codigo: '1234' })).body.tentativasRestantes).toBe(0);
    });

    it('redefinir: alterada, senha curta e código recusado', async () => {
      const corpo = { email: 'a@x.com', codigo: '1234', senha: 'nova-senha-1' };
      m.redefinirSenha.executar.mockResolvedValueOnce({ tipo: 'alterada' });
      expect((await http().post('/v1/auth/reset-password').send(corpo)).body.mensagem).toContain('Senha alterada.');
      expect(m.redefinirSenha.executar).toHaveBeenCalledWith('a@x.com', '1234', 'nova-senha-1');
      m.redefinirSenha.executar.mockResolvedValueOnce({ tipo: 'senha_curta' });
      expect((await http().post('/v1/auth/reset-password').send(corpo)).body.message).toBe('A senha precisa ter pelo menos 8 caracteres.');
      m.redefinirSenha.executar.mockResolvedValueOnce({ tipo: 'incorreto', tentativasRestantes: 4 });
      expect((await http().post('/v1/auth/reset-password').send(corpo)).status).toBe(400);
      expect((await http().post('/v1/auth/reset-password').send({ ...corpo, senha: 'curta' })).status).toBe(400);
    });
  });
});
