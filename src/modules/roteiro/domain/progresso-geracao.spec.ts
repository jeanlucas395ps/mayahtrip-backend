import { describe, expect, it } from 'vitest';
import {
  TIMEOUT_DIA_MS,
  codigoDeErroGeracao,
  custoEstimadoUsd,
  eventoDuplicado,
  mensagemDeErroGeracao,
  orcamentoTotalMs,
} from './progresso-geracao';

describe('progresso-geracao (KAN-193)', () => {
  it('mapeia erros tipados da OpenAI para os códigos estáveis do stream', () => {
    expect(codigoDeErroGeracao({ name: 'Timeout', code: 'openai_timeout' })).toBe('openai_timeout');
    expect(codigoDeErroGeracao({ name: 'ChaveAusente', code: 'chave_ausente' })).toBe('openai_key_missing');
    expect(codigoDeErroGeracao({ name: 'AgenteAusente', code: 'agent_missing' })).toBe('agent_missing');
    expect(codigoDeErroGeracao({ name: 'LimiteOpenAi', code: 'openai_rate_limit' })).toBe('openai_rate_limited');
    expect(codigoDeErroGeracao({ name: 'ErroRespostaDia', message: 'JSON inválido.' })).toBe('invalid_ai_response');
    expect(mensagemDeErroGeracao('agent_missing')).toMatch(/agente/i);
    expect(mensagemDeErroGeracao('openai_timeout')).toMatch(/tempo limite/i);
  });

  it('orçamento total é 180 s por dia (5 dias → 15 min)', () => {
    expect(TIMEOUT_DIA_MS).toBe(180_000);
    expect(orcamentoTotalMs(5)).toBe(900_000);
    expect(orcamentoTotalMs(0)).toBe(TIMEOUT_DIA_MS);
  });

  it('não considera duplicados stop_created/stop_ready do mesmo stopId', () => {
    const base = {
      type: 'stop_created' as const,
      jobId: 'j',
      stopId: 's1',
      dayNumber: 1,
      time: '09:00',
      title: 'Torre',
      city: 'Lisboa',
      isTransition: false,
    };
    expect(eventoDuplicado([base], { ...base, title: 'Outro título' })).toBe(true);
    expect(eventoDuplicado([base], { ...base, stopId: 's2' })).toBe(false);
    expect(custoEstimadoUsd(1_000_000, 0)).toBe(0.15);
  });
});
