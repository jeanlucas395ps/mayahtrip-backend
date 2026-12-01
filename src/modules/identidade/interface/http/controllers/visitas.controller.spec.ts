import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { VisitaAusenteError, VisitaDeViagemError, VisitasUseCase } from '../../../application/use-cases/visitas.use-case';
import { VisitaInvalidaError } from '../../../domain/visita';
import { AccessTokenGuard } from '../guards/access-token.guard';
import { VisitasController } from './visitas.controller';

const CIDADE = '22222222-2222-4222-8222-222222222222';
const MAPA = { paises: [], cidades: [], paisesVisitados: 0 };

describe('VisitasController (HTTP)', () => {
  const visitas = { ver: vi.fn(), marcarPais: vi.fn(), marcarCidade: vi.fn(), removerPais: vi.fn(), removerCidade: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(visitas)) mock.mockReset();
    visitas.ver.mockResolvedValue(MAPA);
    app = await montarApp({ controllers: [VisitasController], providers: [{ provide: VisitasUseCase, useValue: visitas }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('GET devolve o mapa no idioma pedido; idioma desconhecido ou ausente cai em pt-BR', async () => {
    expect((await http().get('/v1/me/visits?idioma=es').expect(200)).body).toEqual(MAPA);
    expect(visitas.ver).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'es');
    await http().get('/v1/me/visits?idioma=fr').expect(200);
    expect(visitas.ver).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'pt-BR');
    await http().get('/v1/me/visits').expect(200);
    expect(visitas.ver).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'pt-BR');
  });

  it('POST /countries marca e devolve o mapa atualizado (200), aceitando UUID ou ISO2', async () => {
    visitas.marcarPais.mockResolvedValue(undefined);
    await http().post('/v1/me/visits/countries?idioma=en').send({ paisId: 'br', quando: '2024-01-02' }).expect(200);
    expect(visitas.marcarPais).toHaveBeenCalledWith(CONTA_DE_TESTE, 'br', '2024-01-02');
    expect(visitas.ver).toHaveBeenCalledWith(CONTA_DE_TESTE, 'en');
    await http().post('/v1/me/visits/countries').send({ paisId: CIDADE }).expect(200);
    for (const invalido of [{ paisId: 'brasil' }, {}, { paisId: 'br', extra: 1 }]) await http().post('/v1/me/visits/countries').send(invalido).expect(400);
  });

  it('POST /cities exige UUID e devolve o mapa', async () => {
    visitas.marcarCidade.mockResolvedValue(undefined);
    await http().post('/v1/me/visits/cities').send({ cidadeId: CIDADE }).expect(200);
    expect(visitas.marcarCidade).toHaveBeenCalledWith(CONTA_DE_TESTE, CIDADE, undefined);
    await http().post('/v1/me/visits/cities').send({ cidadeId: 'sp' }).expect(400);
  });

  it('DELETE responde 204 e repassa o id à conta logada', async () => {
    visitas.removerPais.mockResolvedValue(undefined);
    visitas.removerCidade.mockResolvedValue(undefined);
    await http().delete('/v1/me/visits/countries/p1').expect(204);
    expect(visitas.removerPais).toHaveBeenCalledWith(CONTA_DE_TESTE, 'p1');
    await http().delete('/v1/me/visits/cities/c1').expect(204);
    expect(visitas.removerCidade).toHaveBeenCalledWith(CONTA_DE_TESTE, 'c1');
  });

  describe('erros de domínio viram HTTP traduzido', () => {
    const operacoes: [string, () => request.Test, ReturnType<typeof vi.fn>][] = [
      ['POST countries', () => http().post('/v1/me/visits/countries').send({ paisId: 'br' }), visitas.marcarPais],
      ['POST cities', () => http().post('/v1/me/visits/cities').send({ cidadeId: CIDADE }), visitas.marcarCidade],
      ['DELETE countries', () => http().delete('/v1/me/visits/countries/p1'), visitas.removerPais],
      ['DELETE cities', () => http().delete('/v1/me/visits/cities/c1'), visitas.removerCidade],
    ];

    it.each(operacoes)('%s: data inválida 400, ausente 404, vinda de viagem 409', async (_nome, enviar, caso) => {
      caso.mockRejectedValueOnce(new VisitaInvalidaError('data'));
      expect((await enviar()).status).toBe(400);
      caso.mockRejectedValueOnce(new VisitaAusenteError());
      expect((await enviar()).status).toBe(404);
      caso.mockRejectedValueOnce(new VisitaDeViagemError());
      expect((await enviar()).status).toBe(409);
      caso.mockRejectedValueOnce(new Error('inesperado'));
      expect((await enviar()).status).toBe(500);
    });

    it('as mensagens saem no idioma da requisição', async () => {
      visitas.marcarPais.mockRejectedValueOnce(new VisitaAusenteError());
      expect((await http().post('/v1/me/visits/countries?idioma=en').send({ paisId: 'br' })).body.message).toBe('Place not found.');
      visitas.removerPais.mockRejectedValueOnce(new VisitaDeViagemError());
      expect((await http().delete('/v1/me/visits/countries/p1?idioma=es')).body.message).toBe('Viene de un viaje. Para quitarlo, edita el viaje.');
      visitas.marcarPais.mockRejectedValueOnce(new VisitaInvalidaError('data'));
      expect((await http().post('/v1/me/visits/countries').send({ paisId: 'br' })).body.message).toBe('Informe a data como AAAA-MM-DD.');
    });
  });
});
