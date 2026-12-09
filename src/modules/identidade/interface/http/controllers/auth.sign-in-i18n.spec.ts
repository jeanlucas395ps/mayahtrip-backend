import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../../testing/app-http';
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
import { AuthController } from './auth.controller';
import { AccessTokenGuard } from '../guards/access-token.guard';

describe('AuthController — i18n de validação do sign-in', () => {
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

  beforeEach(async () => {
    for (const grupo of Object.values(m)) for (const fn of Object.values(grupo)) fn.mockReset?.();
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
    await app.close();
  });

  it('pt-BR: corpo vazio devolve mensagens localizadas', async () => {
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'pt-BR').send({});
    expect(res.status).toBe(400);
    const mensagens: unknown[] = res.body.message;
    expect(Array.isArray(mensagens)).toBe(true);
    expect(mensagens.join(' ')).toContain('Digite um e-mail válido.');
    expect(mensagens.join(' ')).toContain('Digite sua senha.');
  });

  it('en: corpo vazio devolve mensagens em inglês', async () => {
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'en').send({});
    expect(res.status).toBe(400);
    const mensagens: unknown[] = res.body.message;
    expect(Array.isArray(mensagens)).toBe(true);
    expect(mensagens.join(' ')).toContain('Enter a valid email.');
    expect(mensagens.join(' ')).toContain('Enter your password.');
  });

  it('es: corpo vazio devolve mensagens em espanhol', async () => {
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'es').send({});
    expect(res.status).toBe(400);
    const mensagens: unknown[] = res.body.message;
    expect(Array.isArray(mensagens)).toBe(true);
    expect(mensagens.join(' ')).toContain('Ingrese un correo válido.');
    expect(mensagens.join(' ')).toContain('Ingrese su contraseña.');
  });

  it('corpo válido continua 401 para credenciais inexistentes (sem regressão)', async () => {
    m.entrarComSenha.executar.mockResolvedValueOnce({ tipo: 'recusado' });
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'pt-BR').send({ email: 'a@x.com', senha: 'x' });
    expect([res.status, res.body.message]).toEqual([401, 'Não foi possível entrar.']);
  });
});

