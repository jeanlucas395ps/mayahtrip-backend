import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { CidadeAusenteError, GeografiaUseCase, MidiaAusenteError } from '../../application/geografia.use-case';
import { GeografiaController } from './geografia.controller';

describe('GeografiaController (HTTP)', () => {
  const uc = {
    destinos: vi.fn(),
    cidadesPopulares: vi.fn(),
    cidade: vi.fn(),
    capaCidade: vi.fn(),
    googleDaCidade: vi.fn(),
    paisesPopulares: vi.fn(),
    paises: vi.fn(),
    capaPais: vi.fn(),
    continentes: vi.fn(),
  };
  let app: INestApplication;

  beforeEach(async () => {
    for (const mock of Object.values(uc)) mock.mockReset();
    app = await montarApp({ controllers: [GeografiaController], providers: [{ provide: GeografiaUseCase, useValue: uc }] });
  });
  afterEach(() => app.close());

  it.each(['/v1/geography/destinations', '/v1/geography/cities'])('%s repassa busca, idioma e paginação', async (rota) => {
    uc.destinos.mockResolvedValue({ items: [], total: 0, page: 2, pageSize: 10 });
    const res = await request(app.getHttpServer()).get(`${rota}?q=lis&idioma=en&page=2&pageSize=10`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [], total: 0, page: 2, pageSize: 10 });
    expect(uc.destinos).toHaveBeenCalledWith('lis', 'en', '2', '10');
  });

  it('lista populares, países e continentes no idioma pedido', async () => {
    uc.cidadesPopulares.mockResolvedValue([{ cityId: 'c' }]);
    uc.paisesPopulares.mockResolvedValue([{ id: 'p' }]);
    uc.paises.mockResolvedValue([{ id: 'p2' }]);
    uc.continentes.mockResolvedValue([{ id: 'k' }]);
    const http = request(app.getHttpServer());
    expect((await http.get('/v1/geography/cities/popular?idioma=es')).body).toEqual([{ cityId: 'c' }]);
    expect((await http.get('/v1/geography/countries/popular')).body).toEqual([{ id: 'p' }]);
    expect((await http.get('/v1/geography/countries?idioma=en')).body).toEqual([{ id: 'p2' }]);
    expect((await http.get('/v1/geography/continents')).body).toEqual([{ id: 'k' }]);
    expect(uc.cidadesPopulares).toHaveBeenCalledWith('es');
    expect(uc.paisesPopulares).toHaveBeenCalledWith(undefined);
  });

  it('KAN-130: cities/popular devolve New York localizado nos 3 idiomas', async () => {
    const ny = '1ca337e4-2895-5e5c-b367-684b39b27047';
    const porIdioma: Record<string, string> = {
      'pt-BR': 'Nova York',
      es: 'Nueva York',
      en: 'New York',
    };
    for (const [idioma, cityName] of Object.entries(porIdioma)) {
      uc.cidadesPopulares.mockResolvedValueOnce([{ cityId: ny, cityName, countryName: 'Estados Unidos' }]);
      const res = await request(app.getHttpServer()).get(`/v1/geography/cities/popular?idioma=${idioma}`);
      expect(res.status).toBe(200);
      expect(res.body).toEqual(
        expect.arrayContaining([expect.objectContaining({ cityId: ny, cityName })]),
      );
      expect(uc.cidadesPopulares).toHaveBeenLastCalledWith(idioma);
    }
  });

  it('KAN-430: cities/:id/google não cai na ficha e devolve 404 se a cidade não existe', async () => {
    uc.googleDaCidade.mockResolvedValueOnce({ cityName: 'Lisboa', rating: null, reviews: [] });
    const ok = await request(app.getHttpServer()).get('/v1/geography/cities/abc/google?idioma=en');
    expect(ok.status).toBe(200);
    expect(ok.body.cityName).toBe('Lisboa');
    expect(uc.googleDaCidade).toHaveBeenCalledWith('abc', 'en');
    expect(uc.cidade).not.toHaveBeenCalled();

    uc.googleDaCidade.mockRejectedValueOnce(new CidadeAusenteError());
    const res = await request(app.getHttpServer()).get('/v1/geography/cities/abc/google');
    expect(res.status).toBe(404);
  });

  it('a ficha da cidade devolve 404 em português quando ela não existe', async () => {
    uc.cidade.mockResolvedValueOnce({ cityName: 'Lisboa' });
    expect((await request(app.getHttpServer()).get('/v1/geography/cities/abc')).body).toEqual({ cityName: 'Lisboa' });
    uc.cidade.mockRejectedValueOnce(new CidadeAusenteError());
    const res = await request(app.getHttpServer()).get('/v1/geography/cities/abc');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Cidade não encontrada.');
  });

  it('serve a capa como imagem com ETag forte, 304 e 404 quando não há mídia', async () => {
    uc.capaCidade.mockResolvedValue({ bytes: Buffer.from('jpg'), mime: 'image/jpeg' });
    const ok = await request(app.getHttpServer()).get('/v1/geography/cities/c1/cover?idioma=en');
    expect(ok.status).toBe(200);
    expect(ok.headers['content-type']).toContain('image/jpeg');
    expect(ok.headers['etag']).toMatch(/^"[0-9a-f]{64}"$/);
    expect(ok.headers['cache-control']).toMatch(/public/);
    expect(ok.headers['cache-control']).toMatch(/max-age=86400/);
    expect(ok.body.toString()).toBe('jpg');
    expect(uc.capaCidade).toHaveBeenCalledWith('c1', 'en');

    const revalidado = await request(app.getHttpServer())
      .get('/v1/geography/cities/c1/cover?idioma=en')
      .set('If-None-Match', ok.headers['etag'] as string);
    expect(revalidado.status).toBe(304);

    uc.capaPais.mockResolvedValueOnce({ bytes: Buffer.from('png'), mime: 'image/png' });
    const pais = await request(app.getHttpServer()).get('/v1/geography/countries/p1/cover');
    expect(pais.headers['content-type']).toContain('image/png');
    expect(pais.headers['etag']).toMatch(/^"[0-9a-f]{64}"$/);

    uc.capaPais.mockRejectedValueOnce(new MidiaAusenteError());
    const falta = await request(app.getHttpServer()).get('/v1/geography/countries/p1/cover');
    expect(falta.status).toBe(404);
    expect(falta.body.message).toBe('Mídia não encontrada.');
  });

  it('KAN-137: JSON público traz Cache-Control public; sem Accept-Encoding não comprime', async () => {
    uc.paises.mockResolvedValue([{ id: 'p', name: 'x'.repeat(2000) }]);
    // superagent manda gzip por omissão — identity simula cliente sem compressão.
    const semGzip = await request(app.getHttpServer())
      .get('/v1/geography/countries')
      .set('Accept-Encoding', 'identity');
    expect(semGzip.status).toBe(200);
    expect(semGzip.headers['cache-control']).toMatch(/public/);
    expect(semGzip.headers['content-encoding']).toBeUndefined();
    expect(semGzip.body).toEqual([{ id: 'p', name: 'x'.repeat(2000) }]);

    const comGzip = await request(app.getHttpServer())
      .get('/v1/geography/countries')
      .set('Accept-Encoding', 'gzip');
    expect(comGzip.status).toBe(200);
    expect(comGzip.headers['content-encoding']).toBe('gzip');
  });

  it('erro inesperado não vira 404', async () => {
    uc.cidade.mockRejectedValueOnce(new Error('banco fora'));
    expect((await request(app.getHttpServer()).get('/v1/geography/cities/x')).status).toBe(500);
  });
});
