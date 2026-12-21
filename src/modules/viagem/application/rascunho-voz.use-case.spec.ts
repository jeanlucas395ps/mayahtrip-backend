import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  BadRequestException,
  HttpException,
  PayloadTooLargeException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TimeoutOpenAiError } from '../../maya/domain/openai.erros';
import { MetricasMayaVozService } from '../../maya/application/metricas-maya-voz.service';
import { LIMITE_AUDIO_VOZ_BYTES } from '../interface/http/audio-voz.multer';
import { RascunhoVozUseCase } from './rascunho-voz.use-case';

const LISBOA_ID = '11111111-1111-4111-8111-111111111111';
const PT_ID = '22222222-2222-4222-8222-222222222222';
const PARIS_ID = '33333333-3333-4333-8333-333333333333';
const FR_ID = '44444444-4444-4444-8444-444444444444';

describe('RascunhoVozUseCase (KAN-416)', () => {
  const transcricao = { transcrever: vi.fn() };
  const openai = { completar: vi.fn() };
  const metricas = { registrarSucesso: vi.fn(), registrarFalha: vi.fn() };
  const limiteVoz = { consumir: vi.fn() };
  const geografia = { buscarDestinos: vi.fn() };
  const catalogo = { buscarEntidadesGeograficas: vi.fn() };

  let useCase: RascunhoVozUseCase;

  beforeEach(() => {
    vi.resetAllMocks();
    limiteVoz.consumir.mockResolvedValue({ permitido: true, usados: 1, limite: 20, restantes: 19 });
    metricas.registrarSucesso.mockReturnValue(0.0012);
    useCase = new RascunhoVozUseCase(
      transcricao as never,
      openai as never,
      metricas as unknown as MetricasMayaVozService,
      limiteVoz as never,
      geografia as never,
      catalogo as never,
    );
  });

  it('AC-O1: transcreve, extrai JSON validado em pt-BR, reconcilia destinos com geografia e registra métricas (AC-D1)', async () => {
    const buffer = Buffer.from('conteudo-audio-m4a-valido');
    transcricao.transcrever.mockResolvedValueOnce({
      texto: 'Quero viajar para Lisboa semana que vem com minha esposa por 5 dias, orçamento de 2500 euros, gostamos de gastronomia e história',
      idiomaDetectado: 'pt',
      duracaoSegundos: 14,
      modelo: 'gpt-4o-mini-transcribe',
      latenciaMs: 700,
    });
    openai.completar.mockResolvedValueOnce({
      conteudo: JSON.stringify({
        tituloSugerido: 'Lisboa Gastronômica',
        destinos: [{ nome: 'Lisboa', pais: 'Portugal', dataChegada: '2026-12-28', dataPartida: '2027-01-01' }],
        dataInicio: '2026-12-28',
        dataFim: '2027-01-01',
        duracaoDias: 5,
        numViajantes: { adultos: 2, criancas: 0 },
        tipoViagem: 'casal',
        orcamento: { valor: 2500, moeda: 'EUR', faixa: null },
        interesses: ['gastronomia', 'historia'],
        observacoes: null,
        camposFaltantes: [],
        confianca: 0.94,
      }),
      modelo: 'gpt-4o-mini',
      tokensEntrada: 420,
      tokensSaida: 180,
      latenciaMs: 550,
    });
    geografia.buscarDestinos.mockResolvedValueOnce({
      items: [
        {
          cityId: LISBOA_ID,
          cityName: 'Lisboa',
          countryId: PT_ID,
          countryName: 'Portugal',
          countryIso2: 'PT',
          continentName: 'Europa',
          regionName: 'Lisboa',
          coverStorageKey: null,
          countryCoverStorageKey: null,
          isPopular: true,
          isRelevant: true,
          relevantSort: 1,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 5,
    });

    const resposta = await useCase.gerarRascunho(
      'conta-1',
      { buffer, mimetype: 'audio/mp4', originalname: 'viagem.m4a' },
      { language: 'pt-BR', currentDate: '2026-12-21', timezone: 'Europe/Lisbon', durationSeconds: 14 },
    );

    expect(resposta.idioma).toBe('pt-BR');
    expect(resposta.transcricao).toContain('Lisboa');
    expect(resposta.rascunho.destinos).toEqual([
      {
        nomeOriginal: 'Lisboa',
        nomeResolvido: 'Lisboa',
        cityId: LISBOA_ID,
        countryId: PT_ID,
        countryName: 'Portugal',
        countryIso2: 'PT',
        reconciliado: true,
        arrivalDate: '2026-12-28',
        departureDate: '2027-01-01',
      },
    ]);
    expect(resposta.rascunho.dataInicio).toBe('2026-12-28');
    expect(resposta.rascunho.numViajantes).toEqual({ adultos: 2, criancas: 0 });
    expect(resposta.rascunho.orcamento).toEqual({ valor: 2500, moeda: 'EUR', faixa: null });
    expect(resposta.metricas.custoEstimadoUsd).toBe(0.0012);
    expect(metricas.registrarSucesso).toHaveBeenCalledTimes(1);

    // AC-O2: buffer zerado imediatamente após transcrição
    expect(buffer.every((b) => b === 0)).toBe(true);
  });

  it('AC-O1: suporta en e es e usa fallback no catalogo quando geografia não retorna', async () => {
    transcricao.transcrever.mockResolvedValueOnce({
      texto: 'Trip to Paris next month with 3 friends',
      idiomaDetectado: 'en',
      duracaoSegundos: 8,
      modelo: 'gpt-4o-mini-transcribe',
      latenciaMs: 400,
    });
    openai.completar.mockResolvedValueOnce({
      conteudo: JSON.stringify({
        tituloSugerido: 'Paris with Friends',
        destinos: [{ nome: 'Paris', pais: 'France', dataChegada: null, dataPartida: null }],
        dataInicio: '2027-01-15',
        dataFim: '2027-01-20',
        duracaoDias: 6,
        numViajantes: { adultos: 4, criancas: 0 },
        tipoViagem: 'amigos',
        orcamento: { valor: null, moeda: null, faixa: 'moderado' },
        interesses: ['art', 'food'],
        observacoes: null,
        camposFaltantes: ['orcamento'],
        confianca: 0.88,
      }),
      modelo: 'gpt-4o-mini',
      tokensEntrada: 300,
      tokensSaida: 140,
      latenciaMs: 410,
    });
    geografia.buscarDestinos.mockResolvedValueOnce({ items: [], total: 0, page: 1, pageSize: 5 });
    catalogo.buscarEntidadesGeograficas.mockResolvedValueOnce([
      { id: PARIS_ID, name: 'Paris', cityId: PARIS_ID, entityType: 'cidade' },
    ]);

    const resEn = await useCase.gerarRascunho(
      'conta-en',
      { buffer: Buffer.from('audio-en'), mimetype: 'audio/webm;codecs=opus', originalname: 'voice.webm' },
      { language: 'en', currentDate: '2026-12-21', timezone: 'UTC' },
    );
    expect(resEn.idioma).toBe('en');
    expect(resEn.rascunho.destinos[0]).toMatchObject({
      nomeResolvido: 'Paris',
      cityId: PARIS_ID,
      reconciliado: true,
    });

    // Espanhol
    transcricao.transcrever.mockResolvedValueOnce({
      texto: 'Viaje en familia a París',
      idiomaDetectado: 'es',
      duracaoSegundos: 6,
      modelo: 'gpt-4o-mini-transcribe',
      latenciaMs: 350,
    });
    openai.completar.mockResolvedValueOnce({
      conteudo: JSON.stringify({
        tituloSugerido: 'París en familia',
        destinos: [{ nome: 'París', pais: 'Francia', dataChegada: null, dataPartida: null }],
        dataInicio: null,
        dataFim: null,
        duracaoDias: null,
        numViajantes: null,
        tipoViagem: 'familia',
        orcamento: null,
        interesses: [],
        observacoes: null,
        camposFaltantes: ['dataInicio', 'dataFim', 'numViajantes'],
        confianca: 0.72,
      }),
      modelo: 'gpt-4o-mini',
      tokensEntrada: 280,
      tokensSaida: 120,
      latenciaMs: 380,
    });
    geografia.buscarDestinos.mockResolvedValueOnce({
      items: [
        {
          cityId: PARIS_ID,
          cityName: 'París',
          countryId: FR_ID,
          countryName: 'Francia',
          countryIso2: 'FR',
          continentName: 'Europa',
          regionName: null,
          coverStorageKey: null,
          countryCoverStorageKey: null,
          isPopular: true,
          isRelevant: true,
          relevantSort: 1,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 5,
    });

    const resEs = await useCase.gerarRascunho(
      'conta-es',
      { buffer: Buffer.from('audio-es'), mimetype: 'audio/mp4', originalname: 'voz.mp4' },
      { language: 'es', currentDate: '2026-12-21', timezone: 'Europe/Madrid' },
    );
    expect(resEs.idioma).toBe('es');
    expect(resEs.rascunho.tipoViagem).toBe('familia');
    expect(resEs.rascunho.camposFaltantes).toContain('dataInicio');
  });

  it('AC-O2: descarta o buffer em memória mesmo quando a transcrição falha e não referencia gcs-armazenamento.adapter', async () => {
    const buffer = Buffer.from('audio-sensivel-que-deve-ser-zerado');
    transcricao.transcrever.mockRejectedValueOnce(new TimeoutOpenAiError());

    await expect(
      useCase.gerarRascunho(
        'conta-1',
        { buffer, mimetype: 'audio/mp4', originalname: 'voz.m4a' },
        { language: 'pt-BR' },
      ),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);

    expect(buffer.every((b) => b === 0)).toBe(true);
    expect(metricas.registrarFalha).toHaveBeenCalledWith(expect.objectContaining({ codigo: 'openai_timeout' }));

    // Confirmação estrutural: nenhum arquivo do fluxo importa gcs-armazenamento.adapter nem grava no GCS
    const codigoUseCase = readFileSync(resolve(__dirname, 'rascunho-voz.use-case.ts'), 'utf8');
    const codigoController = readFileSync(resolve(__dirname, '../interface/http/rascunho-voz.controller.ts'), 'utf8');
    expect(codigoUseCase).not.toContain('gcs-armazenamento');
    expect(codigoController).not.toContain('gcs-armazenamento');
  });

  it('AC-O3: rejeita áudio ausente (400), > 2 MB (413), MIME inválido (400), > 90 s (400) e rate limit (429) SEM chamar OpenAI', async () => {
    await expect(useCase.gerarRascunho('c1', undefined, {})).rejects.toBeInstanceOf(BadRequestException);

    const grande = Buffer.alloc(LIMITE_AUDIO_VOZ_BYTES + 1, 1);
    await expect(
      useCase.gerarRascunho('c1', { buffer: grande, mimetype: 'audio/mp4', originalname: 'g.m4a' }, {}),
    ).rejects.toBeInstanceOf(PayloadTooLargeException);

    await expect(
      useCase.gerarRascunho('c1', { buffer: Buffer.from('img'), mimetype: 'image/png', originalname: 'x.png' }, {}),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      useCase.gerarRascunho(
        'c1',
        { buffer: Buffer.from('ok'), mimetype: 'audio/mp4', originalname: 'ok.m4a' },
        { durationSeconds: 95 },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    limiteVoz.consumir.mockResolvedValueOnce({ permitido: false, usados: 21, limite: 20, restantes: 0 });
    try {
      await useCase.gerarRascunho(
        'c1',
        { buffer: Buffer.from('ok'), mimetype: 'audio/mp4', originalname: 'ok.m4a' },
        {},
      );
      expect.unreachable('deveria lançar 429');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).getStatus()).toBe(429);
    }

    expect(transcricao.transcrever).not.toHaveBeenCalled();
    expect(openai.completar).not.toHaveBeenCalled();
  });

  it('rejeita áudio com duração > 90s retornada pela transcrição sem invocar LLM', async () => {
    transcricao.transcrever.mockResolvedValueOnce({
      texto: 'texto longo',
      duracaoSegundos: 95.5,
      modelo: 'gpt-4o-mini-transcribe',
      latenciaMs: 600,
    });

    await expect(
      useCase.gerarRascunho('c1', { buffer: Buffer.from('ok'), mimetype: 'audio/mp4', originalname: 'ok.m4a' }, {}),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(openai.completar).not.toHaveBeenCalled();
  });

  it('retorna 422 quando a transcrição volta vazia', async () => {
    transcricao.transcrever.mockResolvedValueOnce({
      texto: '   ',
      duracaoSegundos: 2,
      modelo: 'gpt-4o-mini-transcribe',
      latenciaMs: 300,
    });

    await expect(
      useCase.gerarRascunho('c1', { buffer: Buffer.from('silencio'), mimetype: 'audio/mp4', originalname: 's.m4a' }, {}),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(openai.completar).not.toHaveBeenCalled();
  });
});
