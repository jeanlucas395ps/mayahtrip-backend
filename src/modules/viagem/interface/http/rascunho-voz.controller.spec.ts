import { HttpException, HttpStatus, INestApplication, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { prepararAplicacao } from '../../../../common/http/preparar-aplicacao';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { RascunhoVozUseCase } from '../../application/rascunho-voz.use-case';
import { LIMITE_AUDIO_VOZ_BYTES } from './audio-voz.multer';
import { RascunhoVozController } from './rascunho-voz.controller';

describe('RascunhoVozController (HTTP POST /v1/viagens/rascunho-por-voz)', () => {
  const useCase = { gerarRascunho: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    useCase.gerarRascunho.mockReset();
    app = await montarApp({
      controllers: [RascunhoVozController],
      providers: [{ provide: RascunhoVozUseCase, useValue: useCase }],
      guards: [AccessTokenGuard],
    });
  });

  afterEach(() => app.close());

  it('AC-O1: retorna 200 OK com transcrição e rascunho ao receber multipart válido', async () => {
    const respostaEsperada = {
      transcricao: 'Quero ir para o Rio de Janeiro em janeiro',
      idioma: 'pt-BR',
      rascunho: {
        tituloSugerido: 'Rio de Janeiro',
        destinos: [
          {
            nomeOriginal: 'Rio de Janeiro',
            nomeResolvido: 'Rio de Janeiro',
            cityId: '11111111-1111-4111-8111-111111111111',
            countryId: '22222222-2222-4222-8222-222222222222',
            countryName: 'Brasil',
            countryIso2: 'BR',
            reconciliado: true,
            arrivalDate: '2027-01-10',
            departureDate: '2027-01-15',
          },
        ],
        dataInicio: '2027-01-10',
        dataFim: '2027-01-15',
        duracaoDias: 6,
        numViajantes: { adultos: 2, criancas: 0 },
        tipoViagem: 'casal',
        orcamento: null,
        interesses: ['praia'],
        observacoes: null,
        camposFaltantes: ['orcamento'],
        confianca: 0.9,
      },
      metricas: {
        latenciaTotalMs: 1100,
        latenciaTranscricaoMs: 600,
        latenciaExtracaoMs: 450,
        custoEstimadoUsd: 0.0011,
      },
    };
    useCase.gerarRascunho.mockResolvedValueOnce(respostaEsperada);

    const r = await http()
      .post('/v1/viagens/rascunho-por-voz')
      .attach('audio', Buffer.from('fake-m4a-audio'), { filename: 'viagem.m4a', contentType: 'audio/mp4' })
      .field('language', 'pt-BR')
      .field('currentDate', '2026-12-21')
      .field('timezone', 'America/Sao_Paulo')
      .field('durationSeconds', '12')
      .expect(200);

    expect(r.body).toEqual(respostaEsperada);
    expect(useCase.gerarRascunho).toHaveBeenCalledWith(
      CONTA_DE_TESTE,
      expect.objectContaining({ mimetype: 'audio/mp4', originalname: 'viagem.m4a' }),
      expect.objectContaining({
        language: 'pt-BR',
        currentDate: '2026-12-21',
        timezone: 'America/Sao_Paulo',
        durationSeconds: 12,
      }),
    );
  });

  it('AC-O3: rejeita MIME não suportado com 400 sem chegar no use case', async () => {
    await http()
      .post('/v1/viagens/rascunho-por-voz')
      .attach('audio', Buffer.from('fake-png'), { filename: 'foto.png', contentType: 'image/png' })
      .expect(400);

    expect(useCase.gerarRascunho).not.toHaveBeenCalled();
  });

  it('AC-O3: rejeita arquivo > 2 MB com 413 no Multer sem chegar no use case', async () => {
    const grande = Buffer.alloc(LIMITE_AUDIO_VOZ_BYTES + 1024, 0x61);
    await http()
      .post('/v1/viagens/rascunho-por-voz')
      .attach('audio', grande, { filename: 'grande.m4a', contentType: 'audio/mp4' })
      .expect(413);

    expect(useCase.gerarRascunho).not.toHaveBeenCalled();
  });

  it('AC-O3: propaga 429 quando rate limit diário é atingido', async () => {
    useCase.gerarRascunho.mockRejectedValueOnce(
      new HttpException({ code: 'voice_rate_limit_exceeded', message: 'Limite atingido.' }, HttpStatus.TOO_MANY_REQUESTS),
    );

    const r = await http()
      .post('/v1/viagens/rascunho-por-voz')
      .attach('audio', Buffer.from('fake-webm'), { filename: 'voz.webm', contentType: 'audio/webm' })
      .expect(429);

    expect(r.body.message).toBe('Limite atingido.');
  });

  it('retorna 401 quando AccessTokenGuard rejeita a requisição', async () => {
    const modulo = await Test.createTestingModule({
      controllers: [RascunhoVozController],
      providers: [{ provide: RascunhoVozUseCase, useValue: useCase }],
    })
      .overrideGuard(AccessTokenGuard)
      .useValue({
        canActivate: () => {
          throw new UnauthorizedException('Token ausente.');
        },
      })
      .compile();
    const appSemAuth = modulo.createNestApplication();
    prepararAplicacao(appSemAuth);
    await appSemAuth.init();
    try {
      await request(appSemAuth.getHttpServer())
        .post('/v1/viagens/rascunho-por-voz')
        .attach('audio', Buffer.from('fake'), { filename: 'voz.m4a', contentType: 'audio/mp4' })
        .expect(401);
      expect(useCase.gerarRascunho).not.toHaveBeenCalled();
    } finally {
      await appSemAuth.close();
    }
  });
});
