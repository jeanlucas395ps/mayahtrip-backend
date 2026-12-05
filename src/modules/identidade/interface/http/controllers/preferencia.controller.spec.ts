import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { PreferenciaUseCase } from '../../../application/use-cases/preferencia.use-case';
import { PreferenciaInvalidaError } from '../../../domain/preferencia';
import { AccessTokenGuard } from '../guards/access-token.guard';
import { PreferenciaController } from './preferencia.controller';

describe('PreferenciaController (HTTP)', () => {
  const preferencias = { ver: vi.fn(), editar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(preferencias)) mock.mockReset().mockResolvedValue({ idioma: 'pt-BR' });
    app = await montarApp({ controllers: [PreferenciaController], providers: [{ provide: PreferenciaUseCase, useValue: preferencias }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lê a preferência passando o IP do cliente sem o prefixo IPv4-mapeado', async () => {
    const res = await http().get('/v1/me/preferences');
    expect(res.body).toEqual({ idioma: 'pt-BR' });
    expect(preferencias.ver).toHaveBeenCalledWith(CONTA_DE_TESTE, expect.stringMatching(/^(127\.0\.0\.1|::1)$/), undefined);
  });

  it('KAN-166: ?idioma válido chega ao use case para traduzir cidade e país; inválido é ignorado', async () => {
    await http().get('/v1/me/preferences?idioma=pt-BR').expect(200);
    expect(preferencias.ver).toHaveBeenLastCalledWith(CONTA_DE_TESTE, expect.any(String), 'pt-BR');
    await http().get('/v1/me/preferences?idioma=fr').expect(200);
    expect(preferencias.ver).toHaveBeenLastCalledWith(CONTA_DE_TESTE, expect.any(String), undefined);
  });

  it('edita com o corpo validado e recusa campos desconhecidos', async () => {
    await http().patch('/v1/me/preferences').send({ idioma: 'en', moeda: 'USD' }).expect(200);
    expect(preferencias.editar).toHaveBeenCalledWith(CONTA_DE_TESTE, { idioma: 'en', moeda: 'USD' }, expect.any(String), undefined);
    await http().patch('/v1/me/preferences').send({ fuso: 'x' }).expect(400);
  });

  it.each([
    ['pt-BR', 'Escolha um dos três idiomas.'],
    ['en', 'Choose one of the three languages.'],
    ['es', 'Elige uno de los tres idiomas.'],
    ['fr', 'Escolha um dos três idiomas.'],
    [undefined, 'Escolha um dos três idiomas.'],
  ])('erro de preferência responde 400 no idioma %s', async (idioma, mensagem) => {
    preferencias.editar.mockRejectedValue(new PreferenciaInvalidaError('idioma'));
    const res = await http().patch(`/v1/me/preferences${idioma ? `?idioma=${idioma}` : ''}`).send({ idioma: 'zz' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe(mensagem);
  });

  it('erro inesperado vira 500', async () => {
    preferencias.ver.mockRejectedValue(new Error('boom'));
    await http().get('/v1/me/preferences').expect(500);
  });
});
