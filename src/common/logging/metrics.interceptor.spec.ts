import { CallHandler, ExecutionContext } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { MetricsInterceptor } from './metrics.interceptor';
import { MetricsService } from './metrics.service';

describe('MetricsInterceptor', () => {
  const metrics = { observeRequest: vi.fn() } as unknown as MetricsService;
  const interceptor = new MetricsInterceptor(metrics);

  function contexto(req: object, res: { statusCode: number }): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => res,
      }),
    } as ExecutionContext;
  }

  it('registra duração com rota do Express quando há req.route.path', async () => {
    vi.mocked(metrics.observeRequest).mockClear();
    const next: CallHandler = { handle: () => of({ ok: true }) };
    await new Promise<void>((resolve, reject) => {
      interceptor
        .intercept(contexto({ method: 'GET', route: { path: '/v1/x' }, path: '/ignored' }, { statusCode: 200 }), next)
        .subscribe({ complete: resolve, error: reject });
    });
    expect(metrics.observeRequest).toHaveBeenCalledWith('GET', '/v1/x', 200, expect.any(Number));
  });

  it('cai para req.path quando não há route e também registra em erro', async () => {
    vi.mocked(metrics.observeRequest).mockClear();
    const nextOk: CallHandler = { handle: () => of(1) };
    await new Promise<void>((resolve, reject) => {
      interceptor
        .intercept(contexto({ method: 'POST', path: '/v1/y' }, { statusCode: 201 }), nextOk)
        .subscribe({ complete: resolve, error: reject });
    });
    expect(metrics.observeRequest).toHaveBeenCalledWith('POST', '/v1/y', 201, expect.any(Number));

    vi.mocked(metrics.observeRequest).mockClear();
    const nextErro: CallHandler = { handle: () => throwError(() => new Error('boom')) };
    await new Promise<void>((resolve) => {
      interceptor
        .intercept(contexto({ method: 'DELETE', path: '/v1/z' }, { statusCode: 500 }), nextErro)
        .subscribe({ error: () => resolve() });
    });
    expect(metrics.observeRequest).toHaveBeenCalledWith('DELETE', '/v1/z', 500, expect.any(Number));
  });
});
