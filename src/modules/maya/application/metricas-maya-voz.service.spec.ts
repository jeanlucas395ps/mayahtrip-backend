import { Logger } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MetricasMayaVozService, estimarCustoVozUsd } from './metricas-maya-voz.service';

describe('MetricasMayaVozService (AC-D1)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('estima custo de STT + LLM corretamente em USD', () => {
    const custo = estimarCustoVozUsd({
      duracaoSegundos: 60,
      tokensEntrada: 1000,
      tokensSaida: 500,
    });
    // 1 min * 0.003 + 1000/1e6*0.15 + 500/1e6*0.60 = 0.003 + 0.00015 + 0.0003 = 0.00345
    expect(custo).toBeCloseTo(0.00345, 6);
  });

  it('registra log estruturado JSON com latência e custo estimado', () => {
    const spy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    const svc = new MetricasMayaVozService();
    const custo = svc.registrarSucesso({
      idioma: 'pt-BR',
      duracaoSegundos: 30,
      latenciaTranscricaoMs: 800,
      latenciaExtracaoMs: 650,
      latenciaTotalMs: 1520,
      tokensEntrada: 400,
      tokensSaida: 250,
      modeloTranscricao: 'gpt-4o-mini-transcribe',
      modeloExtracao: 'gpt-4o-mini',
      destinosTotal: 2,
      destinosReconciliados: 2,
    });

    expect(custo).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String(spy.mock.calls[0][0]));
    expect(payload).toMatchObject({
      evento: 'maya_voz_rascunho_sucesso',
      idioma: 'pt-BR',
      latenciaTranscricaoMs: 800,
      latenciaExtracaoMs: 650,
      latenciaTotalMs: 1520,
      custoEstimadoUsd: custo,
    });
  });
});
