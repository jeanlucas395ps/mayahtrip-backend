import { Injectable, Logger } from '@nestjs/common';

/** Preços de referência OpenAI (USD): gpt-4o-mini-transcribe ~$0.003/min; gpt-4o-mini $0.15/1M in, $0.60/1M out. */
const CUSTO_STT_POR_MINUTO_USD = 0.003;
const CUSTO_LLM_ENTRADA_POR_MILLION_USD = 0.15;
const CUSTO_LLM_SAIDA_POR_MILLION_USD = 0.6;

export interface DadosMetricaVoz {
  idioma: string;
  duracaoSegundos: number;
  latenciaTranscricaoMs: number;
  latenciaExtracaoMs: number;
  latenciaTotalMs: number;
  tokensEntrada: number;
  tokensSaida: number;
  modeloTranscricao: string;
  modeloExtracao: string;
  destinosTotal: number;
  destinosReconciliados: number;
}

export function estimarCustoVozUsd(params: {
  duracaoSegundos: number;
  tokensEntrada: number;
  tokensSaida: number;
}): number {
  const minutos = Math.max(0, params.duracaoSegundos) / 60;
  const custoStt = minutos * CUSTO_STT_POR_MINUTO_USD;
  const custoLlm =
    (Math.max(0, params.tokensEntrada) / 1_000_000) * CUSTO_LLM_ENTRADA_POR_MILLION_USD +
    (Math.max(0, params.tokensSaida) / 1_000_000) * CUSTO_LLM_SAIDA_POR_MILLION_USD;
  return Number((custoStt + custoLlm).toFixed(6));
}

@Injectable()
export class MetricasMayaVozService {
  private readonly log = new Logger(MetricasMayaVozService.name);

  /**
   * AC-D1: registra métricas estruturadas de latência e custo estimado por requisição.
   * LGPD: nunca registra áudio, transcrição ou dados pessoais do usuário.
   */
  registrarSucesso(dados: DadosMetricaVoz): number {
    const custoEstimadoUsd = estimarCustoVozUsd({
      duracaoSegundos: dados.duracaoSegundos,
      tokensEntrada: dados.tokensEntrada,
      tokensSaida: dados.tokensSaida,
    });

    this.log.log(
      JSON.stringify({
        evento: 'maya_voz_rascunho_sucesso',
        idioma: dados.idioma,
        duracaoSegundos: Number(dados.duracaoSegundos.toFixed(2)),
        latenciaTranscricaoMs: dados.latenciaTranscricaoMs,
        latenciaExtracaoMs: dados.latenciaExtracaoMs,
        latenciaTotalMs: dados.latenciaTotalMs,
        tokensEntrada: dados.tokensEntrada,
        tokensSaida: dados.tokensSaida,
        modeloTranscricao: dados.modeloTranscricao,
        modeloExtracao: dados.modeloExtracao,
        destinosTotal: dados.destinosTotal,
        destinosReconciliados: dados.destinosReconciliados,
        custoEstimadoUsd,
      }),
    );

    return custoEstimadoUsd;
  }

  registrarFalha(dados: { codigo: string; latenciaTotalMs: number; idioma?: string }): void {
    this.log.warn(
      JSON.stringify({
        evento: 'maya_voz_rascunho_falha',
        codigo: dados.codigo,
        idioma: dados.idioma ?? 'desconhecido',
        latenciaTotalMs: dados.latenciaTotalMs,
      }),
    );
  }
}
