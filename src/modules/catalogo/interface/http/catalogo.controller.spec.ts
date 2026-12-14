import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenOpcionalGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { CatalogoUseCase, DicaAusenteError, LugarAusenteError, MidiaAusenteError, NaoAutenticadoError } from '../../application/catalogo.use-case';
import { CatalogoController } from './catalogo.controller';

const BYTES = Buffer.from('imagem');

describe('CatalogoController (HTTP)', () => {
  const catalogo = {
    buscar: vi.fn(), capa: vi.fn(), lugar: vi.fn(), midia: vi.fn(),
    marcarUtil: vi.fn(), salvarLugar: vi.fn(), reviewsDoLugar: vi.fn(),
  };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(catalogo)) mock.mockReset();
    app = await montarApp({
      controllers: [CatalogoController],
      providers: [{ provide: CatalogoUseCase, useValue: catalogo }],
      guards: [AccessTokenOpcionalGuard],
    });
  });
  afterEach(() => app.close());

  describe('KAN-367: GET /catalog/places/batch (sem N+1 ao abrir viagem)', () => {
    const A = '11111111-1111-4111-8111-111111111111';
    const B = '22222222-2222-4222-8222-222222222222';
    const C = '33333333-3333-4333-8333-333333333333';

    it('devolve as fichas pedidas numa só chamada, sem duplicar ids, no idioma pedido', async () => {
      catalogo.lugar.mockImplementation(async (id: string) => ({ id, name: `L-${id.slice(0, 1)}` }));
      const res = await http().get(`/v1/catalog/places/batch?ids=${A},${B},${A}&idioma=en`);
      expect(res.status).toBe(200);
      expect(res.body.items.map((l: { id: string }) => l.id)).toEqual([A, B]);
      expect(catalogo.lugar).toHaveBeenCalledTimes(2);
      expect(catalogo.lugar).toHaveBeenCalledWith(A, 'en', { refresh: false, userId: CONTA_DE_TESTE });
    });

    it('ignora ids inválidos e lugares ausentes (não falha o lote)', async () => {
      catalogo.lugar.mockImplementation(async (id: string) => {
        if (id === B) throw new LugarAusenteError();
        return { id };
      });
      const res = await http().get(`/v1/catalog/places/batch?ids=${A},nao-uuid,${B}&ids=${C}`);
      expect(res.status).toBe(200);
      expect(res.body.items.map((l: { id: string }) => l.id)).toEqual([A, C]);
      expect(catalogo.lugar).not.toHaveBeenCalledWith('nao-uuid', expect.anything(), expect.anything());
    });

    it('sem ids → lista vazia; mais de 100 ids → 400', async () => {
      const vazio = await http().get('/v1/catalog/places/batch');
      expect(vazio.status).toBe(200);
      expect(vazio.body).toEqual({ items: [] });
      const muitos = Array.from({ length: 101 }, (_, i) => `${String(i).padStart(8, '0')}-1111-4111-8111-111111111111`);
      const res = await http().get(`/v1/catalog/places/batch?ids=${muitos.join(',')}`);
      expect(res.status).toBe(400);
    });
  });

  it('busca repassando todos os filtros e a conta (quando logada)', async () => {
    catalogo.buscar.mockResolvedValue({ items: [] });
    const res = await http().get('/v1/catalog/places?q=praia&idioma=en&page=2&pageSize=5&lat=1.5&lng=-2.5');
    expect(res.body).toEqual({ items: [] });
    expect(catalogo.buscar).toHaveBeenCalledWith('praia', 'en', '2', '5', '1.5', '-2.5', CONTA_DE_TESTE, undefined, undefined, undefined, undefined);
  });

  it('KAN-243: repete city ou cities e aceita a viagem quando o dia não tem cidade', async () => {
    catalogo.buscar.mockResolvedValue({ items: [] });
    await http().get('/v1/catalog/places?city=Viena&city=Bratislava');
    expect(catalogo.buscar).toHaveBeenCalledWith(undefined, undefined, undefined, undefined, undefined, undefined, CONTA_DE_TESTE, ['Viena', 'Bratislava'], undefined, undefined, undefined);
    await http().get('/v1/catalog/places?cities=Praga&tripId=11111111-1111-4111-8111-111111111111');
    expect(catalogo.buscar).toHaveBeenLastCalledWith(
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      CONTA_DE_TESTE,
      undefined,
      ['Praga'],
      '11111111-1111-4111-8111-111111111111',
      undefined,
    );
  });

  it('KAN-254: pede hospedagem ao catálogo com category=lodging', async () => {
    catalogo.buscar.mockResolvedValue({ items: [] });
    await http().get('/v1/catalog/places?q=Neubau&category=lodging');
    expect(catalogo.buscar).toHaveBeenCalledWith('Neubau', undefined, undefined, undefined, undefined, undefined, CONTA_DE_TESTE, undefined, undefined, undefined, 'lodging');
  });

  it('devolve a capa com o tipo da imagem, ETag forte e Cache-Control', async () => {
    catalogo.capa.mockResolvedValue({ bytes: BYTES, mime: 'image/webp' });
    const res = await http().get('/v1/catalog/places/l1/cover?idioma=es');
    expect(res.headers['content-type']).toBe('image/webp');
    expect(res.headers['etag']).toMatch(/^"[0-9a-f]{64}"$/);
    expect(res.headers['cache-control']).toMatch(/max-age=86400/);
    expect(res.body).toEqual(BYTES);
    expect(catalogo.capa).toHaveBeenCalledWith('l1', 'es');

    const revalidado = await http()
      .get('/v1/catalog/places/l1/cover?idioma=es')
      .set('If-None-Match', res.headers['etag'] as string);
    expect(revalidado.status).toBe(304);
  });

  it('devolve o lugar e a mídia', async () => {
    catalogo.lugar.mockResolvedValue({ id: 'l1' });
    expect((await http().get('/v1/catalog/places/l1')).body).toEqual({ id: 'l1' });
    expect(catalogo.lugar).toHaveBeenCalledWith('l1', undefined, { refresh: false, userId: CONTA_DE_TESTE });
    catalogo.lugar.mockClear();
    await http().get('/v1/catalog/places/l1?refresh=true&idioma=pt-BR');
    expect(catalogo.lugar).toHaveBeenCalledWith('l1', 'pt-BR', { refresh: true, userId: CONTA_DE_TESTE });
    catalogo.midia.mockResolvedValue({ bytes: BYTES, mime: 'image/png' });
    const res = await http().get('/v1/catalog/places/l1/media/m1');
    expect(res.headers['content-type']).toBe('image/png');
    expect(catalogo.midia).toHaveBeenCalledWith('l1', 'm1');
  });

  it.each([
    ['lugar ausente', () => new LugarAusenteError(), 'Lugar não encontrado.'],
    ['mídia ausente', () => new MidiaAusenteError(), 'Mídia não encontrada.'],
  ])('%s vira 404 em lugar, capa e mídia', async (_nome, erro, mensagem) => {
    for (const metodo of ['lugar', 'capa', 'midia']) catalogo[metodo as 'lugar'].mockRejectedValue(erro());
    for (const rota of ['/v1/catalog/places/l1', '/v1/catalog/places/l1/cover', '/v1/catalog/places/l1/media/m1']) {
      const res = await http().get(rota);
      expect(res.status, rota).toBe(404);
      expect(res.body.message).toBe(mensagem);
    }
  });

  it('erro inesperado vira 500', async () => {
    catalogo.lugar.mockRejectedValue(new Error('boom'));
    await http().get('/v1/catalog/places/l1').expect(500);
  });

  it('KAN-300: marca e desmarca útil e dica ausente vira 404', async () => {
    catalogo.marcarUtil.mockResolvedValue({ helpfulCount: 1, markedHelpfulByMe: true });
    const marcada = await http().post('/v1/catalog/places/l1/tips/t1/helpful');
    expect(marcada.status).toBe(200);
    expect(marcada.body).toEqual({ helpfulCount: 1, markedHelpfulByMe: true });
    expect(catalogo.marcarUtil).toHaveBeenCalledWith(CONTA_DE_TESTE, 'l1', 't1', true);

    catalogo.marcarUtil.mockResolvedValue({ helpfulCount: 0, markedHelpfulByMe: false });
    const desmarcada = await http().delete('/v1/catalog/places/l1/tips/t1/helpful');
    expect(desmarcada.status).toBe(200);
    expect(desmarcada.body).toEqual({ helpfulCount: 0, markedHelpfulByMe: false });
    expect(catalogo.marcarUtil).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'l1', 't1', false);

    catalogo.marcarUtil.mockRejectedValue(new DicaAusenteError());
    const ausente = await http().post('/v1/catalog/places/l1/tips/sumiu/helpful');
    expect(ausente.status).toBe(404);
    expect(ausente.body.message).toBe('Dica não encontrada.');
  });

  it('KAN-300: convidado não marca útil', async () => {
    const anon = await montarApp({
      controllers: [CatalogoController],
      providers: [{ provide: CatalogoUseCase, useValue: catalogo }],
      guards: [AccessTokenOpcionalGuard],
      identidade: { contaId: null, accessJti: null },
    });
    const res = await request(anon.getHttpServer()).post('/v1/catalog/places/l1/tips/t1/helpful');
    expect(res.status).toBe(401);
    expect(catalogo.marcarUtil).not.toHaveBeenCalled();
    await anon.close();
  });

  it('KAN-358: salva e dessalva lugar, convidado vira 401', async () => {
    catalogo.salvarLugar.mockResolvedValue(undefined);
    const salvo = await http().post('/v1/catalog/places/l1/save');
    expect(salvo.status).toBe(204);
    expect(catalogo.salvarLugar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'l1', true);

    const dessalvo = await http().delete('/v1/catalog/places/l1/save');
    expect(dessalvo.status).toBe(204);
    expect(catalogo.salvarLugar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'l1', false);

    catalogo.salvarLugar.mockRejectedValue(new NaoAutenticadoError());
    const anonSave = await http().post('/v1/catalog/places/l1/save');
    expect(anonSave.status).toBe(401);
  });

  it('KAN-358: lista reviews do lugar', async () => {
    catalogo.reviewsDoLugar.mockResolvedValue({ items: [{ id: 'r1', userId: 'u1', username: 'alice', displayName: 'Alice', rating: 5, text: 'Ótimo!', createdAt: null }], total: 1, page: 1, pageSize: 20 });
    const res = await http().get('/v1/catalog/places/l1/reviews?page=1&pageSize=20');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 1, items: [{ id: 'r1' }] });
    expect(catalogo.reviewsDoLugar).toHaveBeenCalledWith('l1', '1', '20');
  });
});
