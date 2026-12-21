import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ChaveAusenteError,
  ErroOpenAiError,
  LimiteOpenAiError,
  TimeoutOpenAiError,
} from '../../domain/openai.erros';
import {
  OpenAiTranscricaoAdapter,
  normalizarIdiomaWhisper,
  normalizarMimeParaUpload,
} from './openai-transcricao.adapter';

describe('OpenAiTranscricaoAdapter', () => {
  const envChaveOriginal = process.env.OPENAI_API_KEY;
  const fetchOriginal = globalThis.fetch;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'sk-teste-falso';
  });

  afterEach(() => {
    if (envChaveOriginal === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = envChaveOriginal;
    globalThis.fetch = fetchOriginal;
    vi.restoreAllMocks();
  });

  it('normaliza códigos de idioma e MIME para upload', () => {
    expect(normalizarIdiomaWhisper('pt-BR')).toBe('pt');
    expect(normalizarIdiomaWhisper('pt-PT')).toBe('pt');
    expect(normalizarIdiomaWhisper('en')).toBe('en');
    expect(normalizarIdiomaWhisper('es-ES')).toBe('es');
    expect(normalizarIdiomaWhisper('')).toBeUndefined();
    expect(normalizarMimeParaUpload('audio/m4a')).toBe('audio/mp4');
    expect(normalizarMimeParaUpload('audio/webm;codecs=opus')).toBe('audio/webm');
  });

  it('lança ChaveAusenteError quando OPENAI_API_KEY não está definida', async () => {
    delete process.env.OPENAI_API_KEY;
    const adapter = new OpenAiTranscricaoAdapter(async () => {});
    await expect(
      adapter.transcrever({
        buffer: Buffer.from('audio-fake'),
        mimetype: 'audio/mp4',
        nomeArquivo: 'voz.m4a',
      }),
    ).rejects.toBeInstanceOf(ChaveAusenteError);
  });

  it('envia FormData para /v1/audio/transcriptions e não loga conteúdo do áudio nem transcrição', async () => {
    const logSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ text: 'Quero ir para Lisboa semana que vem', language: 'pt', duration: 12.4 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const adapter = new OpenAiTranscricaoAdapter(async () => {});
    const res = await adapter.transcrever({
      buffer: Buffer.from('bytes-secretos-audio'),
      mimetype: 'audio/m4a',
      nomeArquivo: 'gravacao.m4a',
      idioma: 'pt-BR',
    });

    expect(res.texto).toBe('Quero ir para Lisboa semana que vem');
    expect(res.idiomaDetectado).toBe('pt');
    expect(res.duracaoSegundos).toBe(12.4);
    expect(res.modelo).toBe('gpt-4o-mini-transcribe');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/audio/transcriptions');
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get('model')).toBe('gpt-4o-mini-transcribe');
    expect((init.body as FormData).get('language')).toBe('pt');

    const logs = logSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(logs).not.toContain('Quero ir para Lisboa');
    expect(logs).not.toContain('bytes-secretos-audio');
  });

  it('faz retry em 429 e lança LimiteOpenAiError após esgotar tentativas', async () => {
    const fetchMock = vi.fn().mockImplementation(async () => new Response('rate limit', { status: 429 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const adapter = new OpenAiTranscricaoAdapter(async () => {});

    await expect(
      adapter.transcrever({
        buffer: Buffer.from('audio'),
        mimetype: 'audio/webm',
        nomeArquivo: 'voz.webm',
      }),
    ).rejects.toBeInstanceOf(LimiteOpenAiError);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('lança TimeoutOpenAiError em AbortError/TimeoutError', async () => {
    const timeoutErr = Object.assign(new Error('timeout'), { name: 'TimeoutError' });
    globalThis.fetch = vi.fn().mockRejectedValue(timeoutErr) as unknown as typeof fetch;
    const adapter = new OpenAiTranscricaoAdapter(async () => {});

    await expect(
      adapter.transcrever({
        buffer: Buffer.from('audio'),
        mimetype: 'audio/mp4',
        nomeArquivo: 'voz.mp4',
      }),
    ).rejects.toBeInstanceOf(TimeoutOpenAiError);
  });

  it('não faz retry em erro 400 da OpenAI', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('bad request', { status: 400 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const adapter = new OpenAiTranscricaoAdapter(async () => {});

    await expect(
      adapter.transcrever({
        buffer: Buffer.from('audio'),
        mimetype: 'audio/mp4',
        nomeArquivo: 'voz.mp4',
      }),
    ).rejects.toBeInstanceOf(ErroOpenAiError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
