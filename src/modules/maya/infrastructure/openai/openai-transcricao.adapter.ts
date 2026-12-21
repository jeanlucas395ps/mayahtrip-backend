import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import {
  ChaveAusenteError,
  ErroOpenAiError,
  LimiteOpenAiError,
  TimeoutOpenAiError,
} from '../../domain/openai.erros';
import {
  EntradaTranscricao,
  ResultadoTranscricao,
  TranscricaoPort,
} from '../../domain/ports/transcricao.port';
import { OPENAI_SLEEP } from './openai.cliente';

const URL_TRANSCRICAO = 'https://api.openai.com/v1/audio/transcriptions';
const MODELO_PADRAO = 'gpt-4o-mini-transcribe';
const TIMEOUT_PADRAO_MS = 30_000;
const BACKOFFS_MS = [1_000, 3_000];
const MAX_TENTATIVAS = 3;

export function normalizarIdiomaWhisper(idioma?: string): string | undefined {
  const limpo = (idioma ?? '').trim().toLowerCase();
  if (!limpo) return undefined;
  const iso = limpo.split(/[-_]/)[0];
  if (/^[a-z]{2}$/.test(iso)) return iso;
  return undefined;
}

export function normalizarMimeParaUpload(mimetype: string): string {
  const base = (mimetype || 'audio/mp4').split(';')[0].trim().toLowerCase();
  if (base === 'audio/m4a' || base === 'audio/x-m4a') return 'audio/mp4';
  return base || 'audio/mp4';
}

@Injectable()
export class OpenAiTranscricaoAdapter implements TranscricaoPort {
  private readonly log = new Logger(OpenAiTranscricaoAdapter.name);
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(@Optional() @Inject(OPENAI_SLEEP) sleep?: (ms: number) => Promise<void>) {
    this.sleep = sleep ?? ((ms) => new Promise((resolver) => setTimeout(resolver, ms)));
  }

  async transcrever(entrada: EntradaTranscricao): Promise<ResultadoTranscricao> {
    const chave = (process.env.OPENAI_API_KEY ?? '').trim();
    if (!chave) throw new ChaveAusenteError();

    const modelo = (process.env.OPENAI_TRANSCRIBE_MODEL ?? MODELO_PADRAO).trim() || MODELO_PADRAO;
    const timeoutMs = entrada.timeoutMs ?? TIMEOUT_PADRAO_MS;
    const idiomaIso = normalizarIdiomaWhisper(entrada.idioma);
    const mime = normalizarMimeParaUpload(entrada.mimetype);
    const bytes = entrada.buffer.length;

    let ultimo: Error = new ErroOpenAiError();
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa += 1) {
      const inicio = Date.now();
      let jaLogou = false;
      try {
        const form = new FormData();
        const blob = new Blob([new Uint8Array(entrada.buffer)], { type: mime });
        form.append('file', blob, entrada.nomeArquivo || 'audio.m4a');
        form.append('model', modelo);
        form.append('response_format', 'json');
        if (idiomaIso) form.append('language', idiomaIso);

        const res = await fetch(URL_TRANSCRICAO, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${chave}`,
          },
          body: form,
          signal: AbortSignal.timeout(timeoutMs),
        });
        const latenciaMs = Date.now() - inicio;
        this.registrarTentativa({ tentativa, modelo, status: res.status, latenciaMs, bytes });
        jaLogou = true;

        if (res.ok) {
          const json = (await res.json()) as {
            text?: string;
            language?: string;
            duration?: number;
          };
          const texto = (json.text ?? '').trim();
          const duracao = typeof json.duration === 'number' && Number.isFinite(json.duration)
            ? json.duration
            : undefined;
          return {
            texto,
            idiomaDetectado: typeof json.language === 'string' && json.language.trim() ? json.language.trim() : undefined,
            duracaoSegundos: duracao,
            modelo,
            latenciaMs,
          };
        }

        const retriavel = res.status === 429 || res.status >= 500;
        ultimo = res.status === 429 ? new LimiteOpenAiError() : new ErroOpenAiError(res.status);
        if (!retriavel || tentativa === MAX_TENTATIVAS) throw ultimo;
        await this.sleep(BACKOFFS_MS[tentativa - 1] ?? 3_000);
      } catch (erro) {
        if (erro instanceof ErroOpenAiError && erro.status !== undefined && erro.status !== 429 && erro.status < 500) {
          throw erro;
        }
        if (
          (erro instanceof LimiteOpenAiError || (erro instanceof ErroOpenAiError && (erro.status ?? 0) >= 500))
          && tentativa === MAX_TENTATIVAS
        ) {
          throw erro;
        }
        const timeout = eTimeout(erro);
        if (!jaLogou) {
          this.registrarTentativa({
            tentativa,
            modelo,
            status: timeout ? 'timeout' : 'network',
            latenciaMs: Date.now() - inicio,
            bytes,
          });
        }
        if (tentativa === MAX_TENTATIVAS) {
          if (timeout || erro instanceof TimeoutOpenAiError) throw new TimeoutOpenAiError();
          if (erro instanceof LimiteOpenAiError || erro instanceof ErroOpenAiError) throw erro;
          throw new ErroOpenAiError();
        }
        ultimo = timeout ? new TimeoutOpenAiError() : erro instanceof Error ? erro : new ErroOpenAiError();
        await this.sleep(BACKOFFS_MS[tentativa - 1] ?? 3_000);
      }
    }
    throw ultimo;
  }

  /** LGPD: nunca registra áudio nem texto da transcrição — apenas metadados técnicos. */
  private registrarTentativa(entrada: {
    tentativa: number;
    modelo: string;
    status: number | string;
    latenciaMs: number;
    bytes: number;
  }): void {
    this.log.log(
      JSON.stringify({
        evento: 'maya_transcricao_tentativa',
        tentativa: entrada.tentativa,
        modelo: entrada.modelo,
        status: entrada.status,
        latenciaMs: entrada.latenciaMs,
        bytes: entrada.bytes,
      }),
    );
  }
}

function eTimeout(erro: unknown): boolean {
  if (!erro || typeof erro !== 'object') return false;
  const nome = (erro as { name?: string }).name ?? '';
  return nome === 'TimeoutError' || nome === 'AbortError';
}
