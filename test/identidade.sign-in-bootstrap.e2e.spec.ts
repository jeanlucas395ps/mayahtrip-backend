import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { prepararAplicacao } from '../src/common/http/preparar-aplicacao';

describe('Bootstrap real — i18n da validação do sign-in (E2E)', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    prepararAplicacao(app);
    // espelha src/main.ts
    app.getHttpAdapter().getInstance().set('trust proxy', 'loopback');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('pt-BR: corpo vazio devolve mensagens localizadas', async () => {
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'pt-BR').send({});
    expect(res.status).toBe(400);
    expect(res.body.message.join(' ')).toContain('Digite um e-mail válido.');
    expect(res.body.message.join(' ')).toContain('Digite sua senha.');
  });

  it('en: corpo vazio devolve mensagens em inglês', async () => {
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'en').send({});
    expect(res.status).toBe(400);
    expect(res.body.message.join(' ')).toContain('Enter a valid email.');
    expect(res.body.message.join(' ')).toContain('Enter your password.');
  });

  it('es: corpo vazio devolve mensagens em espanhol', async () => {
    const res = await http().post('/v1/auth/sign-in').set('Accept-Language', 'es').send({});
    expect(res.status).toBe(400);
    expect(res.body.message.join(' ')).toContain('Ingrese un correo válido.');
    expect(res.body.message.join(' ')).toContain('Ingrese su contraseña.');
  });
});

