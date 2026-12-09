import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { emailDeSuporte, SuporteController } from './suporte.controller';

describe('SuporteController (HTTP)', () => {
  let app: INestApplication;
  const anterior = process.env.SUPPORT_EMAIL;

  beforeEach(async () => {
    delete process.env.SUPPORT_EMAIL;
    app = await montarApp({ controllers: [SuporteController], providers: [] });
  });
  afterEach(async () => {
    if (anterior === undefined) delete process.env.SUPPORT_EMAIL;
    else process.env.SUPPORT_EMAIL = anterior;
    await app.close();
  });

  it('devolve o e-mail padrão e o prazo recomendado sem autenticação', async () => {
    const res = await request(app.getHttpServer()).get('/v1/support');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ email: 'suporte@mayahtrip.com', slaHorasUteis: 24 });
  });

  it('usa SUPPORT_EMAIL quando o valor é um e-mail', () => {
    process.env.SUPPORT_EMAIL = 'ola@mayahtrip.com';
    expect(emailDeSuporte()).toBe('ola@mayahtrip.com');
    process.env.SUPPORT_EMAIL = 'não é e-mail';
    expect(emailDeSuporte()).toBe('suporte@mayahtrip.com');
  });
});
