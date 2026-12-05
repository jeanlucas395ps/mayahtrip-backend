import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../testing/app-http';
import { HealthController } from './health.controller';

describe('KAN-72 health público', () => {
  let app: INestApplication;
  const dados = { query: vi.fn() };
  afterEach(async () => {
    await app?.close();
    dados.query.mockReset();
  });
  const subir = async () => {
    app = await montarApp({ controllers: [HealthController], providers: [{ provide: DataSource, useValue: dados }] });
    return request(app.getHttpServer());
  };

  it('AC-O1: GET /health anónimo → 200 {"status":"ok"} com no-store, sem tocar no banco', async () => {
    const http = await subir();
    const r = await http.get('/health').expect(200);
    expect(r.body).toEqual({ status: 'ok' });
    expect(r.headers['cache-control']).toBe('no-store');
    expect(JSON.stringify(r.body)).not.toMatch(/version|host|postgres|redis/i);
    expect(dados.query).not.toHaveBeenCalled();
  });

  it('readiness: banco ok → 200 {"status":"ready"}', async () => {
    dados.query.mockResolvedValue([{ '?column?': 1 }]);
    const http = await subir();
    const r = await http.get('/health/ready').expect(200);
    expect(r.body).toEqual({ status: 'ready' });
    expect(r.headers['cache-control']).toBe('no-store');
    expect(dados.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('AC-O2: banco inacessível → /health/ready 503 e /health continua 200', async () => {
    dados.query.mockRejectedValue(new Error('ECONNREFUSED 10.0.0.5:5432'));
    const http = await subir();
    const r = await http.get('/health/ready').expect(503);
    expect(r.body).toEqual({ status: 'unavailable' });
    expect(JSON.stringify(r.body)).not.toContain('10.0.0.5');
    await http.get('/health').expect(200);
  });

  it('readiness: banco que não responde a tempo → 503', async () => {
    dados.query.mockImplementation(() => new Promise(() => undefined));
    const http = await subir();
    await http.get('/health/ready').expect(503);
  }, 10_000);

  it('AC-O3: 10 chamadas seguidas sem 429 (fora do rate limit)', async () => {
    const http = await subir();
    for (let i = 0; i < 10; i++) await http.get('/health').expect(200);
    expect(Reflect.getMetadata('THROTTLER:SKIPdefault', HealthController)).toBe(true);
  });
});
