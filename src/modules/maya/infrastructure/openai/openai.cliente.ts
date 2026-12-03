import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  AgenteAusenteError,
  ChaveAusenteError,
  ErroOpenAiError,
  LimiteOpenAiError,
  RespostaInvalidaError,
  TimeoutOpenAiError,
} from '../../domain/openai.erros';

export const OPENAI_SLEEP = Symbol('OPENAI_SLEEP');

export type MensagemOpenAi = { role: 'system' | 'user' | 'assistant'; content: string };

export type AgenteOpenAi = {
  modelName: string;
  prompts: string;
  maxTokens: number;
  temperature: number;
  timeoutMs: number;
  responseFormat: 'json_object' | 'text';
  conversationType: string;
};

export type PedidoOpenAi = {
  tipoAgente: string;
  mensagens: MensagemOpenAi[];
  /** Se informado, não volta a ler o agente no BD. */
  agente?: AgenteOpenAi;
  responseFormat?: 'json_object' | 'text';
  timeoutMs?: number;
  maxTokens?: number;
};

export type RespostaOpenAi = {
  conteudo: string;
  modelo: string;
  tokensEntrada: number;
  tokensSaida: number;
  latenciaMs: number;
};

const URL_CHAT = 'https://api.openai.com/v1/chat/completions';
const BACKOFFS_MS = [1_000, 3_000];
const MAX_TENTATIVAS = 3;

@Injectable()
export class OpenAiCliente {
  private readonly log = new Logger(OpenAiCliente.name);
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(
    @Inject(DataSource) private readonly dados: DataSource,
    @Optional() @Inject(OPENAI_SLEEP) sleep?: (ms: number) => Promise<void>,
  ) {
    this.sleep = sleep ?? ((ms) => new Promise((resolver) => setTimeout(resolver, ms)));
  }

  async buscarAgente(tipo: string): Promise<AgenteOpenAi | null> {
    const linhas = await this.dados.query<{ model_name: string; configuration: Record<string, unknown> | null }[]>(
      `SELECT model_name, configuration
       FROM maya.maya_model_configs
       WHERE is_active
         AND (
           configuration->>'conversationType' = $1
           OR (
             $1 = 'trip_advisor'
             AND COALESCE(configuration->>'conversationType', '') <> 'itinerary_day'
             AND NOT EXISTS (
               SELECT 1 FROM maya.maya_model_configs
               WHERE is_active AND configuration->>'conversationType' = $1
             )
           )
         )
       ORDER BY
         CASE WHEN configuration->>'conversationType' = $1 THEN 0 ELSE 1 END,
         (configuration->>'sortOrder')::int NULLS LAST,
         created_at
       LIMIT 1`,
      [tipo],
    );
    if (!linhas[0]) return null;
    return agenteDeLinha(linhas[0]);
  }

  async completar(pedido: PedidoOpenAi): Promise<RespostaOpenAi> {
    const chave = (process.env.OPENAI_API_KEY ?? '').trim();
    if (!chave) throw new ChaveAusenteError();

    const agente = pedido.agente ?? (await this.buscarAgente(pedido.tipoAgente));
    if (!agente) throw new AgenteAusenteError(pedido.tipoAgente);

    const modelo = agente.modelName || 'gpt-4o-mini';
    const formato = pedido.responseFormat ?? agente.responseFormat;
    const timeoutMs = pedido.timeoutMs ?? agente.timeoutMs;
    const maxTokens = Math.min(Math.max(pedido.maxTokens ?? agente.maxTokens ?? 800, 64), 16_000);
    const temperature = Number.isFinite(agente.temperature) ? agente.temperature : 0.2;
    const mensagens = garantirMencaoJson(pedido.mensagens, formato);
    const tamanhoEntrada = mensagens.reduce((soma, m) => soma + m.content.length, 0);

    let ultimo: Error = new ErroOpenAiError();
    for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa += 1) {
      const inicio = Date.now();
      let jaLogou = false;
      try {
        const res = await fetch(URL_CHAT, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${chave}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelo,
            messages: mensagens,
            max_tokens: maxTokens,
            temperature,
            ...(formato === 'json_object' ? { response_format: { type: 'json_object' } } : {}),
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });
        const latenciaMs = Date.now() - inicio;
        this.registarTentativa({ tentativa, modelo, status: res.status, latenciaMs, tamanhoEntrada });
        jaLogou = true;

        if (res.ok) {
          const json = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
            usage?: { prompt_tokens?: number; completion_tokens?: number };
            model?: string;
          };
          const conteudo = json.choices?.[0]?.message?.content?.trim() ?? '';
          if (!conteudo) throw new RespostaInvalidaError();
          return {
            conteudo,
            modelo: json.model || modelo,
            tokensEntrada: Number(json.usage?.prompt_tokens) || 0,
            tokensSaida: Number(json.usage?.completion_tokens) || 0,
            latenciaMs,
          };
        }

        const retriavel = res.status === 429 || res.status >= 500;
        ultimo = res.status === 429 ? new LimiteOpenAiError() : new ErroOpenAiError(res.status);
        if (!retriavel || tentativa === MAX_TENTATIVAS) throw ultimo;
        await this.sleep(BACKOFFS_MS[tentativa - 1] ?? 3_000);
      } catch (erro) {
        if (erro instanceof RespostaInvalidaError) throw erro;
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
          this.registarTentativa({
            tentativa,
            modelo,
            status: timeout ? 'timeout' : 'network',
            latenciaMs: Date.now() - inicio,
            tamanhoEntrada,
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

  private registarTentativa(entrada: {
    tentativa: number;
    modelo: string;
    status: number | string;
    latenciaMs: number;
    tamanhoEntrada: number;
  }): void {
    this.log.log(
      JSON.stringify({
        tentativa: entrada.tentativa,
        modelo: entrada.modelo,
        status: entrada.status,
        latenciaMs: entrada.latenciaMs,
        tamanhoEntrada: entrada.tamanhoEntrada,
      }),
    );
  }
}

export function agenteDeLinha(linha: {
  model_name: string;
  configuration: Record<string, unknown> | null;
}): AgenteOpenAi {
  const config = linha.configuration ?? {};
  const timeoutSegundos = Number(config.timeout ?? 180);
  const formato = String(config.responseFormat ?? 'text');
  return {
    modelName: linha.model_name,
    prompts: String(config.prompts ?? ''),
    maxTokens: 'maxTokens' in config ? Number(config.maxTokens) : Number.NaN,
    temperature: Number(config.temperature ?? 0.2),
    timeoutMs: Number.isFinite(timeoutSegundos) && timeoutSegundos > 0 ? timeoutSegundos * 1000 : 180_000,
    responseFormat: formato === 'json_object' ? 'json_object' : 'text',
    conversationType: String(config.conversationType ?? ''),
  };
}

export function garantirMencaoJson(
  mensagens: MensagemOpenAi[],
  formato: 'json_object' | 'text',
): MensagemOpenAi[] {
  if (formato !== 'json_object') return mensagens;
  const junta = mensagens.map((m) => m.content).join('\n');
  if (/json/i.test(junta)) return mensagens;
  return [...mensagens, { role: 'user', content: 'Responda apenas com JSON válido.' }];
}

function eTimeout(erro: unknown): boolean {
  if (!erro || typeof erro !== 'object') return false;
  const nome = (erro as { name?: string }).name ?? '';
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  return nome === 'TimeoutError' || nome === 'AbortError' || /timeout/i.test(mensagem);
}
