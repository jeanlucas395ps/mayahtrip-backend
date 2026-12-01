import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { CatalogoAdminUseCase } from '../../../application/catalogo-admin.use-case';
import { SessaoAdminUseCase } from '../../../application/sessao-admin.use-case';
import { AdminGuard } from '../guards/admin.guard';
import { CatalogoAdminController } from './catalogo-admin.controller';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';
const IMG = Buffer.from('imagem');

const lugarCorpo = (extra: Record<string, unknown> = {}) => ({
  slug: 'praca', name: 'Praça', status: 'active', translations: [], categoryIds: [], addresses: [], openingHours: [], prices: [], visitInformation: [], externalReferences: [], ...extra,
});
const lugar = { id: 'l1', slug: 'praca', status: 'active' };

describe('CatalogoAdminController (HTTP)', () => {
  const catalogo = Object.fromEntries(
    ['listar', 'listarRelevantes', 'adicionarRelevante', 'removerRelevante', 'listarCidadesAdmin', 'buscarCidades', 'listarPaises', 'salvarPais', 'capaPais', 'salvarCidade', 'capaCidade', 'salvar', 'ficha', 'arquivar', 'unificar', 'adicionarMidia', 'removerMidia', 'categorias', 'salvarCategoria', 'excluirCategoria'].map((nome) => [nome, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(catalogo), sessoes.auditar]) mock.mockReset();
    sessoes.auditar.mockResolvedValue(undefined);
    app = await montarApp({
      controllers: [CatalogoAdminController],
      providers: [{ provide: CatalogoAdminUseCase, useValue: catalogo }, { provide: SessaoAdminUseCase, useValue: sessoes }],
      guards: [AdminGuard],
    });
  });
  afterEach(() => app.close());

  const auditoria = (parcial: Record<string, unknown>) => expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: ADMIN_DE_TESTE, ...parcial }));

  describe('lugares', () => {
    it('lista com filtros e responde 400 quando o filtro é recusado', async () => {
      catalogo.listar.mockResolvedValueOnce({ items: [] });
      expect((await http().get('/v1/admin/places?q=a&status=active&page=2')).body).toEqual({ items: [] });
      expect(catalogo.listar).toHaveBeenCalledWith('a', 'active', '2');
      catalogo.listar.mockResolvedValueOnce('invalido');
      const r = await http().get('/v1/admin/places?status=zzz').expect(400);
      expect(r.body.message).toBe('Filtro inválido.');
    });

    it('cria: converte o DTO (nulos explícitos, moeda em maiúsculas) e audita', async () => {
      catalogo.salvar.mockResolvedValue(lugar);
      const corpo = lugarCorpo({
        translations: [{ locale: 'en', name: 'Square' }],
        categoryIds: [U1],
        addresses: [{ line1: 'Rua A' }],
        openingHours: [{ weekday: 1, openingTime: '09:00', isClosed: false }],
        prices: [{ currency: 'brl', priceLevel: 2 }, {}],
        visitInformation: [{ recommendedDurationMinutes: 30 }],
        externalReferences: [{ provider: 'google_places', externalId: 'gp1' }],
      });
      await http().post('/v1/admin/places').send(corpo).expect(201);
      const [id, entrada] = catalogo.salvar.mock.calls[0];
      expect(id).toBeNull();
      expect(entrada).toMatchObject({
        description: null, cityId: null, latitude: null, longitude: null, websiteUrl: null, phone: null,
        translations: [{ locale: 'en', name: 'Square', description: null }],
        addresses: [{ line1: 'Rua A', neighborhood: null, postalCode: null, cityId: null }],
        openingHours: [{ weekday: 1, openingTime: '09:00', closingTime: null, isClosed: false }],
        prices: [{ currency: 'BRL', priceLevel: 2, minimumPrice: null, maximumPrice: null }, { currency: null, priceLevel: null, minimumPrice: null, maximumPrice: null }],
        visitInformation: [{ recommendedDurationMinutes: 30, bestTimeToVisit: null, accessibilityInformation: null }],
        externalReferences: [{ provider: 'google_places', externalId: 'gp1', externalUrl: null, providerMetadata: null }],
      });
      auditoria({ action: 'place.create', entityType: 'place', entityId: 'l1', newValues: { slug: 'praca', status: 'active' } });
    });

    it('DTO inválido ou com campo extra → 400 sem chamar o caso de uso', async () => {
      await http().post('/v1/admin/places').send(lugarCorpo({ status: 'rascunho' })).expect(400);
      await http().post('/v1/admin/places').send(lugarCorpo({ extra: 1 })).expect(400);
      await http().post('/v1/admin/places').send(lugarCorpo({ prices: [{ currency: 'REAL' }] })).expect(400);
      await http().post('/v1/admin/places').send(lugarCorpo({ openingHours: [{ weekday: 9, isClosed: false }] })).expect(400);
      expect(catalogo.salvar).not.toHaveBeenCalled();
    });

    it.each([
      [null, 404, 'Lugar não encontrado.'],
      ['ausente', 404, 'Lugar não encontrado.'],
      ['slug', 409, 'Já existe um lugar com esse slug.'],
      ['cidade', 400, 'Cidade não encontrada.'],
      ['categoria', 400, 'Categoria não encontrada.'],
      ['referencia', 409, 'Já existe essa referência externa.'],
      ['em_uso', 409, 'A categoria está em uso.'],
      ['mesmo', 409, 'Escolha outro lugar.'],
      ['invalido', 400, 'Dados inválidos.'],
    ])('falha %s do caso de uso vira HTTP %i', async (falha, status, mensagem) => {
      catalogo.salvar.mockResolvedValue(falha);
      const r = await http().patch(`/v1/admin/places/${U1}`).send(lugarCorpo()).expect(status);
      expect(r.body.message).toBe(mensagem);
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });

    it('edita, mostra a ficha, arquiva e unifica, auditando cada ação', async () => {
      catalogo.salvar.mockResolvedValue(lugar);
      catalogo.ficha.mockResolvedValue({ ...lugar, name: 'Praça' });
      catalogo.arquivar.mockResolvedValue({ ...lugar, status: 'archived' });
      catalogo.unificar.mockResolvedValue(lugar);
      await http().patch(`/v1/admin/places/${U1}`).send(lugarCorpo()).expect(200);
      expect(catalogo.salvar).toHaveBeenCalledWith(U1, expect.any(Object));
      auditoria({ action: 'place.update' });
      expect((await http().get(`/v1/admin/places/${U1}`).expect(200)).body.name).toBe('Praça');
      await http().post(`/v1/admin/places/${U1}/archive`).expect(201);
      auditoria({ action: 'place.archive', newValues: { status: 'archived' } });
      await http().post(`/v1/admin/places/${U1}/merge`).send({ origemId: U2 }).expect(201);
      expect(catalogo.unificar).toHaveBeenCalledWith(U1, U2);
      auditoria({ action: 'place.merge', newValues: { origemId: U2, status: 'active' } });
      await http().post(`/v1/admin/places/${U1}/merge`).send({ origemId: 'x' }).expect(400);
    });

    it('unificar um lugar com ele mesmo é 409; ficha inexistente é 404', async () => {
      catalogo.unificar.mockResolvedValue('mesmo');
      await http().post(`/v1/admin/places/${U1}/merge`).send({ origemId: U1 }).expect(409);
      catalogo.ficha.mockResolvedValue(null);
      await http().get(`/v1/admin/places/${U1}`).expect(404);
    });

    it('o IP auditado é o do cliente, sem o prefixo IPv4-mapeado', async () => {
      catalogo.arquivar.mockResolvedValue(lugar);
      await http().post(`/v1/admin/places/${U1}/archive`);
      expect(sessoes.auditar.mock.calls[0][0].ip).toMatch(/^(127\.0\.0\.1|::1)$/);
    });
  });

  describe('lugares relevantes', () => {
    it('lista, adiciona e remove com auditoria', async () => {
      catalogo.listarRelevantes.mockResolvedValue([{ placeId: 'p' }]);
      expect((await http().get('/v1/admin/relevant-places')).body).toEqual([{ placeId: 'p' }]);
      catalogo.adicionarRelevante.mockResolvedValue({ placeId: U1, name: 'Praça' });
      await http().post('/v1/admin/relevant-places').send({ placeId: U1, sortOrder: 3 }).expect(201);
      expect(catalogo.adicionarRelevante).toHaveBeenCalledWith(U1, 3);
      auditoria({ action: 'relevant_place.add', entityId: U1, newValues: { name: 'Praça' } });
      catalogo.removerRelevante.mockResolvedValue('ok');
      await http().delete(`/v1/admin/relevant-places/${U1}`).expect(204);
      auditoria({ action: 'relevant_place.remove', entityId: U1 });
    });

    it('lugar inexistente → 404; já listado → 409; remover o que não está na lista → 404', async () => {
      catalogo.adicionarRelevante.mockResolvedValueOnce('ausente');
      expect((await http().post('/v1/admin/relevant-places').send({ placeId: U1 }).expect(404)).body.message).toBe('Lugar não encontrado.');
      catalogo.adicionarRelevante.mockResolvedValueOnce('duplicado');
      expect((await http().post('/v1/admin/relevant-places').send({ placeId: U1 }).expect(409)).body.message).toBe('Lugar já está na lista.');
      catalogo.removerRelevante.mockResolvedValue('ausente');
      expect((await http().delete(`/v1/admin/relevant-places/${U1}`).expect(404)).body.message).toBe('Lugar não está na lista.');
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });
  });

  describe('geografia', () => {
    it('cidades: busca simples sem paginação; com page ou countryId usa a listagem administrativa', async () => {
      catalogo.buscarCidades.mockResolvedValue([{ id: 'c' }]);
      catalogo.listarCidadesAdmin.mockResolvedValue({ items: [] });
      await http().get('/v1/admin/cities?q=sao').expect(200);
      expect(catalogo.buscarCidades).toHaveBeenCalledWith('sao');
      await http().get('/v1/admin/cities?q=sao&page=2').expect(200);
      expect(catalogo.listarCidadesAdmin).toHaveBeenLastCalledWith('sao', undefined, '2');
      await http().get(`/v1/admin/cities?countryId=${U1}`).expect(200);
      expect(catalogo.listarCidadesAdmin).toHaveBeenLastCalledWith(undefined, U1, undefined);
      expect(catalogo.buscarCidades).toHaveBeenCalledTimes(1);
    });

    it('países: lista com busca e página', async () => {
      catalogo.listarPaises.mockResolvedValue({ items: [] });
      await http().get('/v1/admin/countries?q=br&page=3').expect(200);
      expect(catalogo.listarPaises).toHaveBeenCalledWith('br', '3');
    });

    it('cria e edita país e cidade, auditando', async () => {
      catalogo.salvarPais.mockResolvedValue({ id: 'p1', name: 'Brasil' });
      catalogo.salvarCidade.mockResolvedValue({ id: 'c1', name: 'São Paulo' });
      await http().post('/v1/admin/countries').send({ name: 'Brasil', iso2: 'BR' }).expect(201);
      expect(catalogo.salvarPais).toHaveBeenLastCalledWith(null, { name: 'Brasil', iso2: 'BR' });
      auditoria({ action: 'country.create', entityId: 'p1', entityType: 'place' });
      await http().patch(`/v1/admin/countries/${U1}`).send({ name: 'Brasil' }).expect(200);
      expect(catalogo.salvarPais).toHaveBeenLastCalledWith(U1, { name: 'Brasil' });
      auditoria({ action: 'country.update' });
      await http().post('/v1/admin/cities').send({ name: 'São Paulo', countryId: U1 }).expect(201);
      expect(catalogo.salvarCidade).toHaveBeenLastCalledWith(null, { name: 'São Paulo', countryId: U1 });
      auditoria({ action: 'city.create', entityId: 'c1' });
      await http().patch(`/v1/admin/cities/${U2}`).send({ name: 'São Paulo', countryId: U1 }).expect(200);
      expect(catalogo.salvarCidade).toHaveBeenLastCalledWith(U2, { name: 'São Paulo', countryId: U1 });
      auditoria({ action: 'city.update' });
    });

    it.each([
      ['ausente', 404, 'Registro não encontrado.'],
      ['slug', 409, 'ISO já em uso.'],
      ['cidade', 400, 'País não encontrado.'],
      ['invalido', 400, 'Dados inválidos.'],
    ])('falha %s de país/cidade vira HTTP %i', async (falha, status, mensagem) => {
      catalogo.salvarPais.mockResolvedValue(falha);
      catalogo.salvarCidade.mockResolvedValue(falha);
      expect((await http().post('/v1/admin/countries').send({ name: 'X' }).expect(status)).body.message).toBe(mensagem);
      expect((await http().patch(`/v1/admin/countries/${U1}`).send({ name: 'X' }).expect(status)).body.message).toBe(mensagem);
      expect((await http().post('/v1/admin/cities').send({ name: 'X', countryId: U1 }).expect(status)).body.message).toBe(mensagem);
      expect((await http().patch(`/v1/admin/cities/${U1}`).send({ name: 'X', countryId: U1 }).expect(status)).body.message).toBe(mensagem);
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });
  });

  describe('upload de capas e mídias', () => {
    it.each([
      ['países', 'countries', 'capaPais', 'country.cover', 'País não encontrado.'],
      ['cidades', 'cities', 'capaCidade', 'city.cover', 'Cidade não encontrada.'],
    ])('capa de %s: valida o arquivo, trata ausente/inválido e audita a chave gravada', async (_nome, rota, metodo, acao, naoAchou) => {
      const url = `/v1/admin/${rota}/${U1}/cover`;
      expect((await http().post(url).expect(400)).body.message).toBe('Envie uma imagem JPG, PNG ou WebP.');
      catalogo[metodo].mockResolvedValueOnce('ausente');
      expect((await http().post(url).attach('arquivo', IMG, { filename: 'a.png', contentType: 'image/png' }).expect(404)).body.message).toBe(naoAchou);
      catalogo[metodo].mockResolvedValueOnce('invalido');
      await http().post(url).attach('arquivo', IMG, { filename: 'a.txt', contentType: 'text/plain' }).expect(400);
      catalogo[metodo].mockResolvedValueOnce({ id: 'x1', coverStorageKey: 'capas/x1.webp' });
      await http().post(url).attach('arquivo', IMG, { filename: 'a.png', contentType: 'image/png' }).expect(201);
      expect(catalogo[metodo]).toHaveBeenLastCalledWith(U1, IMG, 'image/png');
      auditoria({ action: acao, entityId: 'x1', newValues: { coverStorageKey: 'capas/x1.webp' } });
    });

    it('arquivo acima de 10 MB é recusado pelo upload com 413', async () => {
      await http().post(`/v1/admin/countries/${U1}/cover`).attach('arquivo', Buffer.alloc(10 * 1024 * 1024 + 1), { filename: 'g.png', contentType: 'image/png' }).expect(413);
      expect(catalogo.capaPais).not.toHaveBeenCalled();
    });

    describe('mídia do lugar', () => {
      const url = `/v1/admin/places/${U1}/media`;
      const enviar = (consulta = '') => http().post(url + consulta).attach('arquivo', IMG, { filename: 'a.mp4', contentType: 'video/mp4' });

      it('sem arquivo → 400', async () => {
        expect((await http().post(url).expect(400)).body.message).toMatch(/MP4/);
      });

      it('ordem não inteira → 400 sem gravar; vazia ou ausente vira nula', async () => {
        await enviar('?ordem=1.5').expect(400);
        await enviar('?ordem=abc').expect(400);
        expect(catalogo.adicionarMidia).not.toHaveBeenCalled();
        catalogo.adicionarMidia.mockResolvedValue({ id: 'm1', mediaType: 'video' });
        await enviar('?ordem=').expect(201);
        expect(catalogo.adicionarMidia).toHaveBeenLastCalledWith(U1, IMG, 'video/mp4', null, null);
        await enviar('?ordem=2&atribuicao=Autor').expect(201);
        expect(catalogo.adicionarMidia).toHaveBeenLastCalledWith(U1, IMG, 'video/mp4', 'Autor', 2);
        auditoria({ action: 'place_media.create', entityId: U1, newValues: { mediaId: 'm1', mediaType: 'video' } });
      });

      it('lugar ausente → 404; formato inválido → 400', async () => {
        catalogo.adicionarMidia.mockResolvedValueOnce('ausente');
        await enviar().expect(404);
        catalogo.adicionarMidia.mockResolvedValueOnce('invalido');
        await enviar().expect(400);
        expect(sessoes.auditar).not.toHaveBeenCalled();
      });

      it('remove a mídia e audita; inexistente → 404', async () => {
        catalogo.removerMidia.mockResolvedValueOnce('ok');
        await http().delete(`${url}/${U2}`).expect(204);
        expect(catalogo.removerMidia).toHaveBeenCalledWith(U1, U2);
        auditoria({ action: 'place_media.delete', newValues: { mediaId: U2 } });
        catalogo.removerMidia.mockResolvedValueOnce('ausente');
        expect((await http().delete(`${url}/${U2}`).expect(404)).body.message).toBe('Mídia não encontrada.');
      });
    });
  });

  describe('categorias de lugar', () => {
    const corpo = { slug: 'museus', translations: [{ locale: 'pt-BR', name: 'Museus' }] };

    it('lista; cria e edita com pai nulo por padrão, auditando como place_category', async () => {
      catalogo.categorias.mockResolvedValue([{ id: 'c' }]);
      expect((await http().get('/v1/admin/place-categories')).body).toEqual([{ id: 'c' }]);
      catalogo.salvarCategoria.mockResolvedValue({ id: 'cat1', slug: 'museus' });
      await http().post('/v1/admin/place-categories').send(corpo).expect(201);
      expect(catalogo.salvarCategoria).toHaveBeenLastCalledWith(null, { slug: 'museus', parentId: null, translations: [{ locale: 'pt-BR', name: 'Museus' }] });
      auditoria({ action: 'place_category.create', entityType: 'place_category', entityId: 'cat1', newValues: { slug: 'museus' } });
      await http().patch(`/v1/admin/place-categories/${U1}`).send({ ...corpo, parentId: U2 }).expect(200);
      expect(catalogo.salvarCategoria).toHaveBeenLastCalledWith(U1, expect.objectContaining({ parentId: U2 }));
      auditoria({ action: 'place_category.update' });
    });

    it.each([
      ['ausente', 404, 'Categoria não encontrada.'],
      ['slug', 409, 'Já existe uma categoria com esse slug.'],
      ['categoria', 400, 'Categoria não encontrada.'],
      ['invalido', 400, 'A categoria não pode ficar abaixo dela mesma.'],
      ['cidade', 400, 'Cidade não encontrada.'],
    ])('falha %s ao salvar categoria vira HTTP %i', async (falha, status, mensagem) => {
      catalogo.salvarCategoria.mockResolvedValue(falha);
      expect((await http().post('/v1/admin/place-categories').send(corpo).expect(status)).body.message).toBe(mensagem);
    });

    it('exclui; ausente → 404; em uso → 409', async () => {
      catalogo.excluirCategoria.mockResolvedValueOnce('ok');
      await http().delete(`/v1/admin/place-categories/${U1}`).expect(204);
      auditoria({ action: 'place_category.delete', entityType: 'place_category', newValues: { deleted: true } });
      catalogo.excluirCategoria.mockResolvedValueOnce('ausente');
      await http().delete(`/v1/admin/place-categories/${U1}`).expect(404);
      catalogo.excluirCategoria.mockResolvedValueOnce('em_uso');
      expect((await http().delete(`/v1/admin/place-categories/${U1}`).expect(409)).body.message).toBe('A categoria está em uso.');
    });

    it('DTO de categoria com campo extra ou idioma desconhecido → 400', async () => {
      await http().post('/v1/admin/place-categories').send({ ...corpo, extra: 1 }).expect(400);
      await http().post('/v1/admin/place-categories').send({ slug: 'x', translations: [{ locale: 'fr', name: 'X' }] }).expect(400);
      expect(catalogo.salvarCategoria).not.toHaveBeenCalled();
    });
  });
});
