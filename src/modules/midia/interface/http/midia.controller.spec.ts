import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { UNSPLASH } from '../../domain/ports/unsplash.port';
import { MidiaController } from './midia.controller';

describe('MidiaController (HTTP)', () => {
  const unsplash = { fotoExata: vi.fn() };
  let app: INestApplication;
  const capa = (query = '') => request(app.getHttpServer()).get(`/v1/media/covers/exact${query}`);

  beforeEach(async () => {
    unsplash.fotoExata.mockReset();
    app = await montarApp({ controllers: [MidiaController], providers: [{ provide: UNSPLASH, useValue: unsplash }] });
  });
  afterEach(() => app.close());

  it('devolve os bytes da capa com o mime da foto, buscando pelo termo aparado', async () => {
    unsplash.fotoExata.mockResolvedValue({ bytes: Buffer.from('jpeg-bytes'), mime: 'image/jpeg' });
    const res = await capa('?q=%20Machu%20Picchu%20');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('image/jpeg');
    expect(res.body.toString()).toBe('jpeg-bytes');
    expect(unsplash.fotoExata).toHaveBeenCalledWith('Machu Picchu');
  });

  it.each(['', '?q=', '?q=a', '?q=%20%20b%20'])('termo "%s" curto demais é 400 e nem consulta o Unsplash', async (query) => {
    const res = await capa(query);
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Informe q com pelo menos 2 caracteres.');
    expect(unsplash.fotoExata).not.toHaveBeenCalled();
  });

  it('sem foto no Unsplash é 404', async () => {
    unsplash.fotoExata.mockResolvedValue(null);
    const res = await capa('?q=lugar-inexistente');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Capa não encontrada.');
  });
});
