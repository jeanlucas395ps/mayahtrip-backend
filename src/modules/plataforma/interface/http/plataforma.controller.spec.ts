import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { SessaoAdminUseCase } from '../../../admin/application/sessao-admin.use-case';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { PlataformaUseCase } from '../../application/plataforma.use-case';
import { PlataformaController } from './plataforma.controller';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';
const METODOS = [
  'fontes', 'ativarFonte', 'atualizarPolitica', 'coletar', 'transitarJob', 'itens', 'avancarItem', 'gravarMidia', 'gravarArquivo', 'associarLugar', 'reavaliarLicenca',
  'pedirRemocao', 'ajustes', 'salvarAjuste', 'bandeiras', 'criarBandeira', 'alternarBandeira', 'confirmarEvento', 'expirar', 'corridas', 'filas', 'limparFila', 'recolocar',
  'apagarFalhos', 'falharGeracao', 'painel', 'financeiro', 'saude', 'cachesRedis', 'limparCacheRedis', 'apagarChaveCacheRedis',
];

describe('PlataformaController (HTTP)', () => {
  const plataforma = Object.fromEntries(METODOS.map((nome) => [nome, vi.fn()])) as Record<string, ReturnType<typeof vi.fn>>;
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(plataforma), sessoes.auditar]) mock.mockReset();
    sessoes.auditar.mockResolvedValue(undefined);
    app = await montarApp({
      controllers: [PlataformaController],
      providers: [{ provide: PlataformaUseCase, useValue: plataforma }, { provide: SessaoAdminUseCase, useValue: sessoes }],
      guards: [AdminGuard],
    });
  });
  afterEach(() => app.close());

  const auditoria = (parcial: Record<string, unknown>) => expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: ADMIN_DE_TESTE, oldValues: null, ...parcial }));

  describe('leituras simples repassam ao caso de uso', () => {
    it.each([
      ['/v1/admin/ingestion/sources', 'fontes'],
      ['/v1/admin/ingestion/items', 'itens'],
      ['/v1/admin/platform/settings', 'ajustes'],
      ['/v1/admin/platform/flags', 'bandeiras'],
      ['/v1/admin/platform/subscription-expiry', 'corridas'],
      ['/v1/admin/platform/queues', 'filas'],
      ['/v1/admin/platform/health', 'saude'],
      ['/v1/admin/platform/cache', 'cachesRedis'],
    ])('GET %s', async (rota, metodo) => {
      plataforma[metodo].mockResolvedValue({ metodo });
      expect((await http().get(rota).expect(200)).body).toEqual({ metodo });
    });
  });

  describe('fontes de ingestão', () => {
    it('ativa a fonte pelo admin logado e audita; falha inativa vira 409', async () => {
      plataforma.ativarFonte.mockResolvedValueOnce({ id: U1, isActive: true });
      await http().post(`/v1/admin/ingestion/sources/${U1}/active`).send({ isActive: true }).expect(201);
      expect(plataforma.ativarFonte).toHaveBeenCalledWith(U1, ADMIN_DE_TESTE, true);
      auditoria({ action: 'content_source.active', entityType: 'content_source', entityId: U1, newValues: { isActive: true } });
      plataforma.ativarFonte.mockResolvedValueOnce('inativa');
      expect((await http().post(`/v1/admin/ingestion/sources/${U1}/active`).send({ isActive: false }).expect(409)).body.message).toBe('A fonte ainda está inativa.');
    });

    it('recusa ativar fonte sem isActive no corpo', async () => {
      await http().post(`/v1/admin/ingestion/sources/${U1}/active`).send({}).expect(400);
      expect(plataforma.ativarFonte).not.toHaveBeenCalled();
    });

    it('atualiza a política com nulos para o que não veio', async () => {
      plataforma.atualizarPolitica.mockResolvedValue({ id: U1 });
      await http().patch(`/v1/admin/ingestion/sources/${U1}/policy`).send({}).expect(200);
      expect(plataforma.atualizarPolitica).toHaveBeenLastCalledWith(U1, ADMIN_DE_TESTE, null, null, null);
      await http().patch(`/v1/admin/ingestion/sources/${U1}/policy`).send({ rateLimitPerMinute: 60, termsUrl: 'https://t', notes: 'n' }).expect(200);
      expect(plataforma.atualizarPolitica).toHaveBeenLastCalledWith(U1, ADMIN_DE_TESTE, 60, 'https://t', 'n');
      auditoria({ action: 'content_source.policy', newValues: { rateLimitPerMinute: 60 } });
      await http().patch(`/v1/admin/ingestion/sources/${U1}/policy`).send({ rateLimitPerMinute: 0 }).expect(400);
      plataforma.atualizarPolitica.mockResolvedValueOnce('ausente');
      expect((await http().patch(`/v1/admin/ingestion/sources/${U1}/policy`).send({}).expect(404)).body.message).toBe('Registro não encontrado.');
    });
  });

  describe('coleta e jobs', () => {
    const coleta = { sourceId: U1, externalId: 'x1', title: 'Foto' };

    it('cria o job sem chave de idempotência e audita', async () => {
      plataforma.coletar.mockResolvedValue({ jobId: 'j1', itemId: 'i1', reused: false });
      await http().post('/v1/admin/ingestion/jobs').send(coleta).expect(201);
      expect(plataforma.coletar).toHaveBeenCalledWith(coleta, null);
      auditoria({ action: 'ingestion_job.create', entityType: 'ingestion_job', entityId: 'j1', newValues: { itemId: 'i1' } });
    });

    it('repete a chave de idempotência aparada; job reaproveitado não gera nova auditoria', async () => {
      plataforma.coletar.mockResolvedValue({ jobId: 'j1', itemId: 'i1', reused: true });
      await http().post('/v1/admin/ingestion/jobs').set('Idempotency-Key', '  chave-valida-1 ').send(coleta).expect(201);
      expect(plataforma.coletar).toHaveBeenCalledWith(coleta, 'chave-valida-1');
      expect(sessoes.auditar).not.toHaveBeenCalled();
      plataforma.coletar.mockClear();
      await http().post('/v1/admin/ingestion/jobs').set('Idempotency-Key', '   ').send(coleta).expect(201);
      expect(plataforma.coletar).toHaveBeenCalledWith(coleta, null);
    });

    it.each(['curta', 'tem espaço no meio', 'x'.repeat(256), 'inválida!!'])('chave de idempotência %j → 400 sem coletar', async (chave) => {
      const r = await http().post('/v1/admin/ingestion/jobs').set('Idempotency-Key', chave).send(coleta).expect(400);
      expect(r.body.message).toBe('A chave de idempotência é inválida.');
      expect(plataforma.coletar).not.toHaveBeenCalled();
    });

    it('fonte inativa/ausente na coleta e DTO inválido', async () => {
      plataforma.coletar.mockResolvedValueOnce('inativa');
      await http().post('/v1/admin/ingestion/jobs').send(coleta).expect(409);
      plataforma.coletar.mockResolvedValueOnce('fonte');
      await http().post('/v1/admin/ingestion/jobs').send(coleta).expect(404);
      await http().post('/v1/admin/ingestion/jobs').send({ ...coleta, sourceId: 'x' }).expect(400);
    });

    it.each([['run', 'run'], ['pause', 'pause'], ['cancel', 'cancel'], ['finish', 'finish']])('POST jobs/:id/%s transita o job', async (rota, acao) => {
      plataforma.transitarJob.mockResolvedValueOnce({ id: U1, status: 'x' });
      await http().post(`/v1/admin/ingestion/jobs/${U1}/${rota}`).expect(201);
      expect(plataforma.transitarJob).toHaveBeenCalledWith(U1, acao);
      plataforma.transitarJob.mockResolvedValueOnce('estado');
      expect((await http().post(`/v1/admin/ingestion/jobs/${U1}/${rota}`).expect(409)).body.message).toBe('O estado não permite esta ação.');
    });
  });

  describe('itens de ingestão', () => {
    it('avança o status com as notas e rejeita status/nota inválidos', async () => {
      plataforma.avancarItem.mockResolvedValue({ id: U1 });
      await http().patch(`/v1/admin/ingestion/items/${U1}/status`).send({ status: 'ai_validated', relevanceScore: 0.9 }).expect(200);
      expect(plataforma.avancarItem).toHaveBeenCalledWith(U1, 'ai_validated', { status: 'ai_validated', relevanceScore: 0.9 });
      await http().patch(`/v1/admin/ingestion/items/${U1}/status`).send({ status: 'approved' }).expect(400);
      await http().patch(`/v1/admin/ingestion/items/${U1}/status`).send({ status: 'failed', qualityScore: 2 }).expect(400);
      plataforma.avancarItem.mockResolvedValueOnce('faixa');
      expect((await http().patch(`/v1/admin/ingestion/items/${U1}/status`).send({ status: 'failed' }).expect(400)).body.message).toBe('Valor fora da faixa.');
    });

    it('registra mídia por URL ou chave; falha de mídia é 400', async () => {
      plataforma.gravarMidia.mockResolvedValueOnce({ id: 'm1' });
      await http().post(`/v1/admin/ingestion/items/${U1}/media`).send({ mediaType: 'video', originalUrl: 'https://v' }).expect(201);
      expect(plataforma.gravarMidia).toHaveBeenCalledWith(U1, 'video', 'https://v', null);
      plataforma.gravarMidia.mockResolvedValueOnce({ id: 'm2' });
      await http().post(`/v1/admin/ingestion/items/${U1}/media`).send({ mediaType: 'image', storageKey: 'k' }).expect(201);
      expect(plataforma.gravarMidia).toHaveBeenLastCalledWith(U1, 'image', null, 'k');
      plataforma.gravarMidia.mockResolvedValueOnce('midia');
      expect((await http().post(`/v1/admin/ingestion/items/${U1}/media`).send({ mediaType: 'image' }).expect(400)).body.message).toMatch(/Envie foto/);
    });

    it('envia o arquivo: tipo "video" só quando pedido, senão imagem; audita a chave gravada', async () => {
      plataforma.gravarArquivo.mockResolvedValue({ storageKey: 'ingestion/a.mp4' });
      const buffer = Buffer.from('conteudo');
      await http().post(`/v1/admin/ingestion/items/${U1}/media/file`).field('mediaType', 'video').attach('arquivo', buffer, { filename: 'a.mp4', contentType: 'video/mp4' }).expect(201);
      expect(plataforma.gravarArquivo).toHaveBeenLastCalledWith(U1, 'video', buffer, 'video/mp4');
      auditoria({ action: 'ingestion_item.media_file', entityType: 'ingestion_item', entityId: U1, newValues: { storageKey: 'ingestion/a.mp4', mediaType: 'video' } });
      await http().post(`/v1/admin/ingestion/items/${U1}/media/file`).field('mediaType', 'qualquer').attach('arquivo', buffer, { filename: 'a.png', contentType: 'image/png' }).expect(201);
      expect(plataforma.gravarArquivo).toHaveBeenLastCalledWith(U1, 'image', buffer, 'image/png');
    });

    it('sem arquivo repassa buffer vazio e mime vazio para o caso de uso recusar; bloqueio/mídia viram 409/400', async () => {
      plataforma.gravarArquivo.mockResolvedValueOnce('midia');
      expect((await http().post(`/v1/admin/ingestion/items/${U1}/media/file`).field('mediaType', 'image').expect(400)).body.message).toMatch(/Envie foto/);
      const [, , buffer, mime] = plataforma.gravarArquivo.mock.calls[0];
      expect([buffer.length, mime]).toEqual([0, '']);
      plataforma.gravarArquivo.mockResolvedValueOnce('bloqueado');
      await http().post(`/v1/admin/ingestion/items/${U1}/media/file`).attach('arquivo', Buffer.from('x'), { filename: 'a.png', contentType: 'image/png' }).expect(409);
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });

    it('associa o lugar, audita e valida o UUID', async () => {
      plataforma.associarLugar.mockResolvedValueOnce({ id: U1 });
      await http().post(`/v1/admin/ingestion/items/${U1}/place`).send({ placeId: U2 }).expect(201);
      expect(plataforma.associarLugar).toHaveBeenCalledWith(U1, U2);
      auditoria({ action: 'ingestion_item.place', entityId: U1, newValues: { placeId: U2 } });
      await http().post(`/v1/admin/ingestion/items/${U1}/place`).send({ placeId: 'x' }).expect(400);
      plataforma.associarLugar.mockResolvedValueOnce('ausente');
      await http().post(`/v1/admin/ingestion/items/${U1}/place`).send({ placeId: U2 }).expect(404);
    });

    it('reavalia a licença e registra o pedido de remoção com nulos para o que falta', async () => {
      plataforma.reavaliarLicenca.mockResolvedValue({ ok: 1 });
      await http().post(`/v1/admin/ingestion/items/${U1}/license`).send({ licenseName: 'CC-BY' }).expect(201);
      expect(plataforma.reavaliarLicenca).toHaveBeenCalledWith(U1, 'CC-BY', null, null);
      await http().post(`/v1/admin/ingestion/items/${U1}/license`).send({ licenseName: 'CC-BY', licenseUrl: 'https://l', attribution: 'Autor' }).expect(201);
      expect(plataforma.reavaliarLicenca).toHaveBeenLastCalledWith(U1, 'CC-BY', 'https://l', 'Autor');
      plataforma.reavaliarLicenca.mockResolvedValueOnce('ausente');
      await http().post(`/v1/admin/ingestion/items/${U1}/license`).send({ licenseName: 'x' }).expect(404);

      plataforma.pedirRemocao.mockResolvedValue({ id: 'r1' });
      await http().post(`/v1/admin/ingestion/items/${U1}/removal-requests`).send({}).expect(201);
      expect(plataforma.pedirRemocao).toHaveBeenLastCalledWith(U1, null, null);
      await http().post(`/v1/admin/ingestion/items/${U1}/removal-requests`).send({ requesterEmail: 'a@b.c', reason: 'direito autoral' }).expect(201);
      expect(plataforma.pedirRemocao).toHaveBeenLastCalledWith(U1, 'a@b.c', 'direito autoral');
      plataforma.pedirRemocao.mockResolvedValueOnce('ausente');
      await http().post(`/v1/admin/ingestion/items/${U1}/removal-requests`).send({}).expect(404);
    });
  });

  describe('ajustes e bandeiras', () => {
    it('salva um ajuste numérico e audita; chave inválida (não inteiro) → 400; faixa → 400', async () => {
      plataforma.salvarAjuste.mockResolvedValueOnce({ key: 'k', value: 3 });
      await http().patch('/v1/admin/platform/settings').send({ key: 'k', value: 3 }).expect(200);
      expect(plataforma.salvarAjuste).toHaveBeenCalledWith(ADMIN_DE_TESTE, 'k', 3);
      auditoria({ action: 'system_setting.update', entityType: 'system_setting', entityId: null, newValues: { key: 'k', value: 3 } });
      await http().patch('/v1/admin/platform/settings').send({ key: 'k', value: 1.5 }).expect(400);
      plataforma.salvarAjuste.mockResolvedValueOnce('faixa');
      await http().patch('/v1/admin/platform/settings').send({ key: 'k', value: 999 }).expect(400);
    });

    it('cria bandeira aparando chave e descrição (vazia vira nula); chave repetida → 409', async () => {
      plataforma.criarBandeira.mockResolvedValue({ id: 'f1', flagKey: 'nova' });
      await http().post('/v1/admin/platform/flags').send({ flagKey: '  nova ', description: '   ' }).expect(201);
      expect(plataforma.criarBandeira).toHaveBeenLastCalledWith(ADMIN_DE_TESTE, 'nova', null);
      await http().post('/v1/admin/platform/flags').send({ flagKey: 'nova', description: ' Texto ' }).expect(201);
      expect(plataforma.criarBandeira).toHaveBeenLastCalledWith(ADMIN_DE_TESTE, 'nova', 'Texto');
      auditoria({ action: 'feature_flag.create', entityType: 'feature_flag', entityId: 'f1', newValues: { flagKey: 'nova' } });
      plataforma.criarBandeira.mockResolvedValueOnce('chave');
      expect((await http().post('/v1/admin/platform/flags').send({ flagKey: 'nova' }).expect(409)).body.message).toBe('A chave informada não pode ser usada.');
    });

    it('alterna a bandeira e audita o novo estado; inexistente → 404', async () => {
      plataforma.alternarBandeira.mockResolvedValueOnce({ id: U1, isEnabled: true });
      await http().post(`/v1/admin/platform/flags/${U1}/toggle`).expect(201);
      expect(plataforma.alternarBandeira).toHaveBeenCalledWith(ADMIN_DE_TESTE, U1);
      auditoria({ action: 'feature_flag.toggle', entityId: U1, newValues: { isEnabled: true } });
      plataforma.alternarBandeira.mockResolvedValueOnce('ausente');
      await http().post(`/v1/admin/platform/flags/${U1}/toggle`).expect(404);
    });
  });

  describe('eventos, expiração e filas', () => {
    it('confirma o evento com o consumidor aparado; falha vira HTTP', async () => {
      plataforma.confirmarEvento.mockResolvedValueOnce({ ok: true });
      await http().post(`/v1/admin/platform/events/${U1}/processed`).send({ consumer: '  worker ' }).expect(201);
      expect(plataforma.confirmarEvento).toHaveBeenCalledWith('worker', U1);
      plataforma.confirmarEvento.mockResolvedValueOnce('ausente');
      await http().post(`/v1/admin/platform/events/${U1}/processed`).send({ consumer: 'w' }).expect(404);
    });

    it('expira assinaturas e audita a corrida', async () => {
      plataforma.expirar.mockResolvedValue({ runId: 'run1', expired: 4 });
      await http().post('/v1/admin/platform/subscription-expiry').expect(201);
      auditoria({ action: 'subscription.expiry', entityType: 'subscription', entityId: 'run1', newValues: { expired: 4 } });
    });

    it('limpa a fila com o escopo escolhido (só pending/processing)', async () => {
      plataforma.limparFila.mockResolvedValueOnce({ removed: 2 });
      await http().post('/v1/admin/platform/queues/itinerary/clear').send({ scope: 'pending' }).expect(201);
      expect(plataforma.limparFila).toHaveBeenCalledWith('itinerary', 'pending');
      await http().post('/v1/admin/platform/queues/itinerary/clear').send({ scope: 'failed' }).expect(400);
      plataforma.limparFila.mockResolvedValueOnce('ausente');
      await http().post('/v1/admin/platform/queues/nenhuma/clear').send({ scope: 'pending' }).expect(404);
    });

    it.each([
      ['POST', '/v1/admin/platform/queues/q1/requeue-failed', 'recolocar', ['q1', null]],
      ['POST', '/v1/admin/platform/queues/q1/jobs/j1/requeue', 'recolocar', ['q1', 'j1']],
      ['POST', '/v1/admin/platform/queues/q1/empty-failed', 'apagarFalhos', ['q1', null]],
      ['POST', '/v1/admin/platform/queues/q1/jobs/j1/delete', 'apagarFalhos', ['q1', 'j1']],
      ['POST', '/v1/admin/platform/queues/itinerary/jobs/j1/fail', 'falharGeracao', ['j1']],
    ])('%s %s → %s', async (_verbo, rota, metodo, argumentos) => {
      plataforma[metodo].mockResolvedValueOnce({ done: true });
      expect((await http().post(rota).expect(201)).body).toEqual({ done: true });
      expect(plataforma[metodo]).toHaveBeenCalledWith(...argumentos);
      plataforma[metodo].mockResolvedValueOnce('estado');
      await http().post(rota).expect(409);
    });
  });

  describe('painel e financeiro', () => {
    it('painel exige datas AAAA-MM-DD em ordem e ano válido', async () => {
      plataforma.painel.mockResolvedValue({ ok: 1 });
      await http().get('/v1/admin/platform/dashboard?from=2026-01-01&to=2026-01-31&year=2026').expect(200);
      expect(plataforma.painel).toHaveBeenCalledWith('2026-01-01', '2026-01-31', 2026);
      await http().get('/v1/admin/platform/dashboard?from=2026-01-01&to=2026-01-01&year=2026').expect(200);
      for (const consulta of [
        '', '?from=2026-01-01&year=2026', '?to=2026-01-31&year=2026', '?from=01/01/2026&to=2026-01-31&year=2026', '?from=2026-01-01&to=31-01-2026&year=2026',
        '?from=2026-02-01&to=2026-01-31&year=2026', '?from=2026-01-01&to=2026-01-31', '?from=2026-01-01&to=2026-01-31&year=1999', '?from=2026-01-01&to=2026-01-31&year=2101', '?from=2026-01-01&to=2026-01-31&year=2026.5',
      ]) {
        const r = await http().get(`/v1/admin/platform/dashboard${consulta}`);
        expect([consulta, r.status, r.body.message]).toEqual([consulta, 400, 'Valor fora da faixa.']);
      }
      expect(plataforma.painel).toHaveBeenCalledTimes(2);
    });

    it('financeiro aceita anos de 2000 a 2100', async () => {
      plataforma.financeiro.mockResolvedValue({ ok: 1 });
      await http().get('/v1/admin/platform/finance?year=2000').expect(200);
      await http().get('/v1/admin/platform/finance?year=2100').expect(200);
      expect(plataforma.financeiro).toHaveBeenLastCalledWith(2100);
      for (const consulta of ['', '?year=1999', '?year=2101', '?year=abc', '?year=2020.5']) await http().get(`/v1/admin/platform/finance${consulta}`).expect(400);
      expect(plataforma.financeiro).toHaveBeenCalledTimes(2);
    });
  });

  describe('cache Redis', () => {
    it('limpa o grupo e audita o resultado; prefixo inválido → 400; Redis fora → 503', async () => {
      plataforma.limparCacheRedis.mockResolvedValueOnce({ deleted: 5 });
      await http().post('/v1/admin/platform/cache/catalogo/clear').expect(201);
      expect(plataforma.limparCacheRedis).toHaveBeenCalledWith('catalogo');
      auditoria({ action: 'cache.clear', entityType: 'cache', entityId: 'catalogo', newValues: { deleted: 5 } });
      plataforma.limparCacheRedis.mockResolvedValueOnce('invalido');
      expect((await http().post('/v1/admin/platform/cache/xx/clear').expect(400)).body.message).toBe('Prefixo de cache inválido.');
      plataforma.limparCacheRedis.mockResolvedValueOnce('fora');
      expect((await http().post('/v1/admin/platform/cache/catalogo/clear').expect(503)).body.message).toBe('Redis indisponível.');
    });

    it('apaga uma chave; sem chave manda texto vazio e audita com entidade nula', async () => {
      plataforma.apagarChaveCacheRedis.mockResolvedValueOnce({ deleted: 1 });
      await http().delete('/v1/admin/platform/cache/keys?key=busca:abc').expect(200);
      expect(plataforma.apagarChaveCacheRedis).toHaveBeenCalledWith('busca:abc');
      auditoria({ action: 'cache.delete_key', entityId: 'busca:abc', newValues: { deleted: 1 } });
      plataforma.apagarChaveCacheRedis.mockResolvedValueOnce('invalido');
      expect((await http().delete('/v1/admin/platform/cache/keys').expect(400)).body.message).toBe('Chave inválida ou protegida.');
      expect(plataforma.apagarChaveCacheRedis).toHaveBeenLastCalledWith('');
      plataforma.apagarChaveCacheRedis.mockResolvedValueOnce('fora');
      await http().delete('/v1/admin/platform/cache/keys?key=k').expect(503);
      plataforma.apagarChaveCacheRedis.mockResolvedValueOnce({ deleted: 0 });
      await http().delete('/v1/admin/platform/cache/keys').expect(200);
      expect(sessoes.auditar).toHaveBeenLastCalledWith(expect.objectContaining({ action: 'cache.delete_key', entityId: null }));
    });
  });
});
