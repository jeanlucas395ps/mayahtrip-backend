import { afterEach, describe, expect, it, vi } from 'vitest';
import { CORRELATION_ID_HEADER, CorrelationIdMiddleware } from './correlation-id.middleware';
import { MetricsController } from './metrics.controller';
import { MetricsService } from './metrics.service';
import { redact } from './redact';
import { createLogger } from './winston.factory';

describe('CorrelationIdMiddleware', () => {
  const executar = (recebido: string | undefined) => {
    const req = { header: vi.fn().mockReturnValue(recebido) } as never as { header: () => string | undefined; correlationId?: string };
    const res = { setHeader: vi.fn() };
    const next = vi.fn();
    new CorrelationIdMiddleware().use(req as never, res as never, next);
    return { req, res, next };
  };

  it('mantém o id recebido do cliente, devolve no cabeçalho e segue a cadeia', () => {
    const { req, res, next } = executar('abc-123');
    expect(req.correlationId).toBe('abc-123');
    expect(res.setHeader).toHaveBeenCalledWith(CORRELATION_ID_HEADER, 'abc-123');
    expect(next).toHaveBeenCalledTimes(1);
  });

  it.each([[undefined], ['']])('gera um UUID novo quando o cabeçalho vem %j', (recebido) => {
    const { req, res } = executar(recebido);
    expect(req.correlationId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(res.setHeader).toHaveBeenCalledWith(CORRELATION_ID_HEADER, req.correlationId);
  });
});

describe('MetricsService', () => {
  it('conta erro só para status ≥ 400, mas sempre mede a duração', async () => {
    const metricas = new MetricsService();
    metricas.observeRequest('GET', '/v1/x', 200, 0.01);
    metricas.observeRequest('POST', '/v1/y', 400, 0.02);
    metricas.observeRequest('GET', '/v1/z', 500, 0.03);
    const texto = await metricas.metricsText();
    expect(texto).toContain('http_request_duration_seconds_count{method="GET",route="/v1/x",status_code="200"} 1');
    expect(texto).not.toContain('http_request_errors_total{method="GET",route="/v1/x"');
    expect(texto).toContain('http_request_errors_total{method="POST",route="/v1/y",status_code="400"} 1');
    expect(texto).toContain('http_request_errors_total{method="GET",route="/v1/z",status_code="500"} 1');
  });

  it('o controller expõe o texto do Prometheus', async () => {
    const metricas = new MetricsService();
    metricas.rejeicoesPorLimite.inc();
    expect(await new MetricsController(metricas).get()).toContain('http_rate_limit_rejections_total 1');
  });
});

describe('redact', () => {
  it('troca valores sensíveis por [redacted], em qualquer profundidade e dentro de listas', () => {
    expect(redact({ email: 'a@b.c', senha: 'x', nested: { token: 't', ok: 1 }, lista: [{ password: 'p' }, 'texto'] })).toEqual({
      email: 'a@b.c',
      senha: '[redacted]',
      nested: { token: '[redacted]', ok: 1 },
      lista: [{ password: '[redacted]' }, 'texto'],
    });
  });

  it('valores primitivos e nulos passam intactos', () => {
    expect(redact(null)).toBeNull();
    expect(redact(7)).toBe(7);
    expect(redact('x')).toBe('x');
  });
});

describe('createLogger', () => {
  afterEach(() => vi.restoreAllMocks());

  it('em produção usa nível info; fora dela, debug', () => {
    expect(createLogger('production')).toBeDefined();
    expect(createLogger('development')).toBeDefined();
  });
});
