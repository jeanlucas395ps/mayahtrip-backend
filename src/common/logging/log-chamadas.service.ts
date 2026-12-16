import { Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  flagLigada,
  instalarLogDeChamadas,
  type LinhaChamada,
  type TipoChamada,
} from './log-chamadas-externas';

const TABELA: Record<TipoChamada, string> = {
  gpt: 'integration.gpt_call_logs',
  google: 'integration.google_call_logs',
};

const FLAG: Record<TipoChamada, 'LOG_GPT_ENABLED' | 'LOG_GOOGLE_ENABLED'> = {
  gpt: 'LOG_GPT_ENABLED',
  google: 'LOG_GOOGLE_ENABLED',
};

export interface LogChamadaLista {
  id: string;
  origin: string;
  operation: string;
  method: string;
  url: string;
  httpStatus: number | null;
  durationMs: number;
  requestPayload: unknown;
  responsePayload: unknown;
  errorMessage: string | null;
  createdAt: string;
}

@Injectable()
export class LogChamadasService {
  private readonly log = new Logger(LogChamadasService.name);

  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  /**
   * KAN-287: padrão das flags LOG_GPT_ENABLED e LOG_GOOGLE_ENABLED — só o valor
   * «true» (sem diferenciar maiúsculas) grava; ausente ou qualquer outro valor não
   * grava. A flag é lida a cada chamada. O estado vai para o log do servidor no
   * arranque para conferir sem abrir o .env.
   */
  instalar(): void {
    const estado = (nome: 'LOG_GPT_ENABLED' | 'LOG_GOOGLE_ENABLED') => nome + '=' + (flagLigada(nome) ? 'ligado' : 'desligado');
    this.log.log('Log de chamadas externas: ' + estado('LOG_GPT_ENABLED') + ', ' + estado('LOG_GOOGLE_ENABLED'));
    instalarLogDeChamadas({
      habilitado: (tipo) => flagLigada(FLAG[tipo]),
      salvar: (tipo, linha) => {
        void this.gravar(tipo, linha);
      },
    });
  }

  async listar(tipo: TipoChamada): Promise<LogChamadaLista[]> {
    const linhas = await this.dados.query<
      {
        id: string;
        origin: string;
        operation: string;
        method: string;
        url: string;
        http_status: number | null;
        duration_ms: number;
        request_payload: unknown;
        response_payload: unknown;
        error_message: string | null;
        created_at: Date | string;
      }[]
    >(
      `SELECT id, origin, operation, method, url, http_status, duration_ms,
              request_payload, response_payload, error_message, created_at
         FROM ${TABELA[tipo]}
        ORDER BY created_at DESC
        LIMIT 80`,
    );
    return linhas.map((linha) => ({
      id: linha.id,
      origin: linha.origin,
      operation: linha.operation,
      method: linha.method,
      url: linha.url,
      httpStatus: linha.http_status,
      durationMs: linha.duration_ms,
      requestPayload: linha.request_payload,
      responsePayload: linha.response_payload,
      errorMessage: linha.error_message,
      createdAt: new Date(linha.created_at).toISOString(),
    }));
  }

  private async gravar(tipo: TipoChamada, linha: LinhaChamada): Promise<void> {
    try {
      await this.dados.query(
        `INSERT INTO ${TABELA[tipo]}
           (origin, operation, method, url, http_status, duration_ms, request_payload, response_payload, error_message)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9)`,
        [
          linha.origin,
          linha.operation,
          linha.method,
          linha.url,
          linha.httpStatus,
          linha.durationMs,
          linha.requestPayload == null ? null : JSON.stringify(linha.requestPayload),
          linha.responsePayload == null ? null : JSON.stringify(linha.responsePayload),
          linha.errorMessage,
        ],
      );
    } catch (erro) {
      this.log.warn(`não gravou log ${tipo}: ${erro instanceof Error ? erro.message : 'falha'}`);
    }
  }
}
