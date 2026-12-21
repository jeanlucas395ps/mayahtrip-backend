import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard, AccessTokenOpcionalGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { ComunidadeUseCase } from '../../application/comunidade.use-case';
import { ComunidadeController } from './comunidade.controller';

const U1 = '0b8f0f2e-6d1c-4b1a-9a43-6a1a3a5d6c01';
const U2 = '0b8f0f2e-6d1c-4b1a-9a43-6a1a3a5d6c02';
const PNG = Buffer.from('png-bytes');
const GUARDS = [AccessTokenGuard, AccessTokenOpcionalGuard];

describe('ComunidadeController (HTTP)', () => {
  const uc = {
    feed: vi.fn(), criar: vi.fn(), anexar: vi.fn(), salvar: vi.fn(), curtir: vi.fn(), registrarView: vi.fn(),
    comentarios: vi.fn(), comentar: vi.fn(), editarComentario: vi.fn(), curtidas: vi.fn(), postsDe: vi.fn(), buscarPessoas: vi.fn(),
    apagarComentario: vi.fn(), curtirComentario: vi.fn(), seguir: vi.fn(), deixarDeSeguir: vi.fn(), responderPedido: vi.fn(),
    bloquear: vi.fn(), silenciar: vi.fn(), listarBloqueados: vi.fn(), listarSilenciados: vi.fn(), avaliar: vi.fn(), guardarMidiaAvulsa: vi.fn(), avaliarPorTokens: vi.fn(), categorias: vi.fn(), denunciar: vi.fn(),
    lerMidiaPublicacao: vi.fn(), meusPosts: vi.fn(), mencoes: vi.fn(), editar: vi.fn(), apagar: vi.fn(),
  };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(uc)) mock.mockReset();
    app = await montarApp({
      controllers: [ComunidadeController],
      providers: [{ provide: ComunidadeUseCase, useValue: uc }],
      guards: GUARDS,
    });
  });
  afterEach(() => app.close());

  describe('feed', () => {
    it('usa a aba "para-voce" por padrão e aceita seguindo, salvos e em-alta', async () => {
      uc.feed.mockResolvedValue([{ id: 'p1' }]);
      expect((await http().get('/v1/feed')).body).toEqual([{ id: 'p1' }]);
      expect(uc.feed).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'para-voce', undefined, undefined);
      await http().get('/v1/feed?aba=seguindo');
      expect(uc.feed).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'seguindo', undefined, undefined);
      await http().get('/v1/feed?aba=proximas-viagens');
      expect(uc.feed).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'proximas-viagens', undefined, undefined);
      await http().get('/v1/feed?aba=salvos');
      expect(uc.feed).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'salvos', undefined, undefined);
      await http().get('/v1/feed?aba=em-alta&page=1&pageSize=4');
      expect(uc.feed).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'em-alta', '1', '4');
    });

    it('KAN-119: sem token devolve para-voce e em-alta; seguindo/salvos exigem auth', async () => {
      await app.close();
      app = await montarApp({
        controllers: [ComunidadeController],
        providers: [{ provide: ComunidadeUseCase, useValue: uc }],
        guards: GUARDS,
        identidade: { contaId: null },
      });
      uc.feed.mockResolvedValue([{ id: 'p-publico', username: 'ana', displayName: 'Ana', liked: false, saved: false }]);
      const paraVoce = await http().get('/v1/feed?aba=para-voce');
      expect(paraVoce.status).toBe(200);
      expect(paraVoce.body).toEqual([expect.objectContaining({ id: 'p-publico' })]);
      expect(JSON.stringify(paraVoce.body)).not.toMatch(/email|phone|telefone/i);
      expect(uc.feed).toHaveBeenLastCalledWith(null, 'para-voce', undefined, undefined);

      uc.feed.mockResolvedValue({ items: [{ id: 'p-alta' }], janela: 'atual' });
      const emAlta = await http().get('/v1/feed?aba=em-alta&page=1&pageSize=4');
      expect(emAlta.status).toBe(200);
      expect(emAlta.body).toEqual({ items: [expect.objectContaining({ id: 'p-alta' })], janela: 'atual' });
      expect(uc.feed).toHaveBeenLastCalledWith(null, 'em-alta', '1', '4');

      expect((await http().get('/v1/feed?aba=seguindo')).status).toBe(401);
      expect((await http().get('/v1/feed?aba=proximas-viagens')).status).toBe(401);
      expect((await http().get('/v1/feed?aba=salvos')).status).toBe(401);
      // Escritas (likes/salvar/seguir/comentar) ficam sob AccessTokenGuard no método — ver e2e.
    });

    it('aba desconhecida é 400', async () => {
      const res = await http().get('/v1/feed?aba=populares');
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Escolha Para você, Seguindo, Próximas viagens, Salvos ou Em alta.');
      expect(uc.feed).not.toHaveBeenCalled();
    });
  });

  describe('publicar', () => {
    it('cria com 201, aparando o texto e assumindo menções vazias', async () => {
      uc.criar.mockResolvedValue({ id: 'p1' });
      const res = await http().post('/v1/posts').send({ content: '  Que lugar!  ', visibility: 'public', placeIds: [U1] });
      expect(res.status).toBe(201);
      expect(uc.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, { content: 'Que lugar!', visibility: 'public', placeIds: [U1], mentionIds: [] });
    });

    it('aceita placeId UUID v5 do catálogo (ex. Cervejaria do Valente) e liga o post', async () => {
      const placeV5 = '6764c7e1-7b7b-594c-a174-736c66b51ed7';
      uc.criar.mockResolvedValue({
        id: 'p1',
        places: [{ id: placeV5, name: 'Cervejaria do Valente', cityId: 'c1', cityName: 'Lisboa' }],
      });
      const res = await http().post('/v1/posts').send({ visibility: 'public', placeIds: [placeV5] });
      expect(res.status).toBe(201);
      expect(uc.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, {
        content: null,
        visibility: 'public',
        placeIds: [placeV5],
        mentionIds: [],
      });
      expect(res.body.places[0]).toEqual(
        expect.objectContaining({ id: placeV5, name: 'Cervejaria do Valente', cityId: 'c1', cityName: 'Lisboa' }),
      );
    });

    it('texto em branco vira null e menções são repassadas', async () => {
      uc.criar.mockResolvedValue({ id: 'p1' });
      await http().post('/v1/posts').send({ content: '   ', visibility: 'private', placeIds: [U1], mentionIds: [U2] });
      expect(uc.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, { content: null, visibility: 'private', placeIds: [U1], mentionIds: [U2] });
    });

    it.each([
      ['visibilidade inválida', { visibility: 'friends', placeIds: [U1] }],
      ['sem lugares', { visibility: 'public', placeIds: [] }],
      ['lugar que não é UUID', { visibility: 'public', placeIds: ['x'] }],
      ['menção que não é UUID', { visibility: 'public', placeIds: [U1], mentionIds: ['x'] }],
      ['texto acima de 2000', { visibility: 'public', placeIds: [U1], content: 'a'.repeat(2001) }],
    ])('recusa %s', async (_nome, corpo) => {
      expect((await http().post('/v1/posts').send(corpo)).status).toBe(400);
      expect(uc.criar).not.toHaveBeenCalled();
    });

    it('falhas do use case viram HTTP com mensagem em português', async () => {
      const corpo = { visibility: 'public', placeIds: [U1] };
      uc.criar.mockResolvedValueOnce('lugar');
      const lugar = await http().post('/v1/posts').send(corpo);
      expect([lugar.status, lugar.body.message]).toEqual([404, 'Lugar não encontrado.']);
      uc.criar.mockResolvedValueOnce('pessoa');
      const pessoa = await http().post('/v1/posts').send(corpo);
      expect([pessoa.status, pessoa.body.message]).toEqual([404, 'Pessoa não encontrada.']);
      uc.criar.mockResolvedValueOnce('proibido');
      expect((await http().post('/v1/posts').send(corpo)).status).toBe(403);
    });

    it('UUID válido inexistente no catálogo responde 404 claro', async () => {
      const inexistente = 'aaaaaaaa-bbbb-5ccc-8ddd-eeeeeeeeeeee';
      uc.criar.mockResolvedValueOnce('lugar');
      const res = await http().post('/v1/posts').send({ visibility: 'public', placeIds: [inexistente] });
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Lugar não encontrado.');
      expect(res.status).not.toBe(500);
    });
  });

  describe('anexar mídia', () => {
    it('envia bytes, mime e dimensões numéricas ao use case', async () => {
      uc.anexar.mockResolvedValue({ id: 'p1' });
      const res = await http()
        .post('/v1/posts/p1/media')
        .field('width', '800')
        .field('height', '600')
        .attach('arquivo', PNG, { filename: 'a.png', contentType: 'image/png' });
      expect(res.status).toBe(201);
      expect(uc.anexar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'p1', {
        bytes: PNG,
        mime: 'image/png',
        width: 800,
        height: 600,
        durationSeconds: null,
      });
    });

    it('sem arquivo o use case recebe bytes vazios (e decide recusar com "midia")', async () => {
      uc.anexar.mockResolvedValue('midia');
      const res = await http().post('/v1/posts/p1/media').field('width', '1').field('height', '1');
      expect(uc.anexar.mock.calls[0][2].bytes).toHaveLength(0);
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Envie 1 a 10 fotos');
    });

    it('deduz o mime pela extensão quando o cliente manda application/octet-stream', async () => {
      uc.anexar.mockResolvedValue({ id: 'p1' });
      const enviar = (nome: string) =>
        http().post('/v1/posts/p1/media').field('width', '1').field('height', '1').attach('arquivo', PNG, { filename: nome, contentType: 'application/octet-stream' });
      const esperados: Record<string, string> = {
        'a.png': 'image/png', 'a.webp': 'image/webp', 'a.mp4': 'video/mp4', 'a.MOV': 'video/quicktime',
        'a.webm': 'video/webm', 'a.jpg': 'image/jpeg', 'a.JPEG': 'image/jpeg', 'a.heic': 'image/heic',
      };
      for (const [nome, mime] of Object.entries(esperados)) {
        await enviar(nome);
        expect(uc.anexar.mock.lastCall![2].mime, nome).toBe(mime);
      }
    });

    it('KAN-420: rejeita arquivo com extens�o desconhecida (.bin) no Multer com 400 sem chamar use-case', async () => {
      const res = await http()
        .post('/v1/posts/p1/media')
        .field('width', '1')
        .field('height', '1')
        .attach('arquivo', PNG, { filename: 'a.bin', contentType: 'application/octet-stream' });
      expect(res.status).toBe(400);
      expect(uc.anexar).not.toHaveBeenCalled();
    });

    it('KAN-420 AC-O2: POST /places/:id/reviews rejeita > 10 arquivos com 400 sem chamar use-case', async () => {
      let req = http().post('/v1/places/l1/reviews').field('rating', '5');
      for (let i = 0; i < 11; i++) {
        req = req.attach('arquivos', PNG, { filename: 'f' + i + '.png', contentType: 'image/png' });
      }
      const res = await req;
      expect(res.status).toBe(400);
      expect(uc.avaliar).not.toHaveBeenCalled();
    });

    it('normaliza image/jpg do cliente para image/jpeg', async () => {
      uc.anexar.mockResolvedValue({ id: 'p1' });
      await http().post('/v1/posts/p1/media').field('width', '1').field('height', '1').attach('arquivo', PNG, { filename: 'a.jpg', contentType: 'image/jpg' });
      expect(uc.anexar.mock.lastCall![2].mime).toBe('image/jpeg');
    });
  });

  describe('salvar e curtir', () => {
    it.each([
      ['POST', '/v1/posts/p1/save', 'salvar', true],
      ['DELETE', '/v1/posts/p1/save', 'salvar', false],
      ['POST', '/v1/posts/p1/likes', 'curtir', true],
      ['DELETE', '/v1/posts/p1/likes', 'curtir', false],
    ])('%s %s liga/desliga', async (metodo, rota, acao, ligado) => {
      (uc as Record<string, ReturnType<typeof vi.fn>>)[acao].mockResolvedValue({ id: 'p1' });
      const res = await (http() as unknown as Record<string, (r: string) => request.Test>)[metodo.toLowerCase()](rota);
      expect(res.status).toBe(metodo === 'POST' ? 201 : 200);
      expect((uc as Record<string, ReturnType<typeof vi.fn>>)[acao]).toHaveBeenCalledWith(CONTA_DE_TESTE, 'p1', ligado);
    });

    it('publicação inexistente é 404 "Publicação não encontrada."', async () => {
      uc.curtir.mockResolvedValue('ausente');
      const res = await http().post('/v1/posts/x/likes');
      expect([res.status, res.body.message]).toEqual([404, 'Publicação não encontrada.']);
    });
  });

  describe('KAN-147 views', () => {
    const device = '550e8400-e29b-41d4-a716-446655440000';

    it('com token regista view sem exigir X-Device-Id', async () => {
      uc.registrarView.mockResolvedValue({ publicacao: { id: 'p1', viewCount: 1 }, counted: true });
      const res = await http().post('/v1/posts/p1/views');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ publicacao: expect.objectContaining({ id: 'p1', viewCount: 1 }), counted: true });
      expect(uc.registrarView).toHaveBeenCalledWith(CONTA_DE_TESTE, 'p1', null);
    });

    it('sem token e sem X-Device-Id é 400', async () => {
      await app.close();
      app = await montarApp({
        controllers: [ComunidadeController],
        providers: [{ provide: ComunidadeUseCase, useValue: uc }],
        guards: GUARDS,
        identidade: { contaId: null },
      });
      uc.registrarView.mockResolvedValue('viewer');
      const res = await http().post('/v1/posts/p1/views');
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('X-Device-Id');
    });

    it('sem token com X-Device-Id UUID v4 regista view', async () => {
      await app.close();
      app = await montarApp({
        controllers: [ComunidadeController],
        providers: [{ provide: ComunidadeUseCase, useValue: uc }],
        guards: GUARDS,
        identidade: { contaId: null },
      });
      uc.registrarView.mockResolvedValue({ publicacao: { id: 'p1', viewCount: 1 }, counted: true });
      const res = await http().post('/v1/posts/p1/views').set('X-Device-Id', device);
      expect(res.status).toBe(200);
      expect(uc.registrarView).toHaveBeenCalledWith(null, 'p1', device);
    });

    it('post inexistente é 404', async () => {
      uc.registrarView.mockResolvedValue('ausente');
      const res = await http().post('/v1/posts/x/views');
      expect([res.status, res.body.message]).toEqual([404, 'Publicação não encontrada.']);
    });
  });

  describe('comentários', () => {
    it('lista e cria com 201, enviando o pai quando é resposta', async () => {
      uc.comentarios.mockResolvedValue([{ id: 'c1' }]);
      expect((await http().get('/v1/posts/p1/comments')).body).toEqual([{ id: 'c1' }]);
      uc.comentar.mockResolvedValue([{ id: 'c2' }]);
      const res = await http().post('/v1/posts/p1/comments').send({ content: 'Boa!', parentId: U1 });
      expect(res.status).toBe(201);
      expect(uc.comentar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'p1', 'Boa!', U1);
      await http().post('/v1/posts/p1/comments').send({ content: 'Raiz' });
      expect(uc.comentar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'p1', 'Raiz', null);
    });

    it.each([
      ['vazio', { content: '' }],
      ['acima de 500 caracteres', { content: 'a'.repeat(501) }],
      ['com pai que não é UUID', { content: 'x', parentId: 'abc' }],
    ])('recusa comentário %s', async (_nome, corpo) => {
      expect((await http().post('/v1/posts/p1/comments').send(corpo)).status).toBe(400);
      expect(uc.comentar).not.toHaveBeenCalled();
    });

    it('conteúdo recusado vira 422 sem repetir o termo', async () => {
      uc.comentar.mockResolvedValueOnce('conteudo');
      const res = await http().post('/v1/posts/p1/comments').send({ content: 'p.u.t.a' });
      expect(res.status).toBe(422);
      expect(res.body).toMatchObject({ code: 'CONTENT_REJECTED', field: 'text' });
      expect(JSON.stringify(res.body)).not.toContain('p.u.t.a');
    });

    it('resposta a resposta e comentário vazio têm mensagens próprias', async () => {
      uc.comentar.mockResolvedValueOnce('nivel');
      expect((await http().post('/v1/posts/p1/comments').send({ content: 'x' })).body.message).toBe('A resposta só tem um nível.');
      uc.comentar.mockResolvedValueOnce('vazio');
      expect((await http().post('/v1/posts/p1/comments').send({ content: 'x' })).body.message).toBe('Escreva o comentário.');
    });

    it('apaga, curte e descurte devolvendo 204; falha vira HTTP', async () => {
      uc.apagarComentario.mockResolvedValue('ok');
      uc.curtirComentario.mockResolvedValue('ok');
      expect((await http().delete('/v1/comments/c1')).status).toBe(204);
      expect((await http().post('/v1/comments/c1/likes')).status).toBe(204);
      expect(uc.curtirComentario).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'c1', true);
      expect((await http().delete('/v1/comments/c1/likes')).status).toBe(204);
      expect(uc.curtirComentario).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'c1', false);
      uc.apagarComentario.mockResolvedValue('proibido');
      expect((await http().delete('/v1/comments/c1')).status).toBe(403);
      uc.curtirComentario.mockResolvedValue('ausente');
      expect((await http().post('/v1/comments/c1/likes')).status).toBe(404);
      expect((await http().delete('/v1/comments/c1/likes')).status).toBe(404);
    });
  });

  describe('pessoas', () => {
    it('seguir devolve o status e deixar de seguir devolve 204', async () => {
      uc.seguir.mockResolvedValueOnce('segue');
      expect((await http().post('/v1/people/u1/follow')).body).toEqual({ status: 'segue' });
      uc.seguir.mockResolvedValueOnce('pedido');
      expect((await http().post('/v1/people/u1/follow')).body).toEqual({ status: 'pedido' });
      uc.seguir.mockResolvedValueOnce('proibido');
      expect((await http().post('/v1/people/u1/follow')).status).toBe(403);
      uc.deixarDeSeguir.mockResolvedValueOnce('ok');
      expect((await http().delete('/v1/people/u1/follow')).status).toBe(204);
      uc.deixarDeSeguir.mockResolvedValueOnce('pessoa');
      expect((await http().delete('/v1/people/u1/follow')).status).toBe(404);
    });

    it('aceita e recusa pedidos de seguir; pedido inexistente é 404', async () => {
      uc.responderPedido.mockResolvedValue('ok');
      expect((await http().post('/v1/people/u1/follow-request/accept')).status).toBe(204);
      expect(uc.responderPedido).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'u1', true);
      expect((await http().post('/v1/people/u1/follow-request/reject')).status).toBe(204);
      expect(uc.responderPedido).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'u1', false);
      uc.responderPedido.mockResolvedValue('pedido');
      const res = await http().post('/v1/people/u1/follow-request/accept');
      expect([res.status, res.body.message]).toEqual([404, 'Pedido não encontrado.']);
    });

    it('KAN-328: lista bloqueados e silenciados da conta', async () => {
      uc.listarBloqueados.mockResolvedValue([{ userId: 'b', nome: 'Bia', username: 'bia', avatarUrl: null }]);
      uc.listarSilenciados.mockResolvedValue([]);
      const bloqueados = await http().get('/v1/me/blocks');
      const silenciados = await http().get('/v1/me/mutes');
      expect(bloqueados.status).toBe(200);
      expect(bloqueados.body).toEqual([{ userId: 'b', nome: 'Bia', username: 'bia', avatarUrl: null }]);
      expect(uc.listarBloqueados).toHaveBeenCalledWith(CONTA_DE_TESTE);
      expect(silenciados.status).toBe(200);
      expect(silenciados.body).toEqual([]);
    });

    it.each([
      ['POST', '/v1/people/u1/block', 'bloquear', true],
      ['DELETE', '/v1/people/u1/block', 'bloquear', false],
      ['POST', '/v1/people/u1/mute', 'silenciar', true],
      ['DELETE', '/v1/people/u1/mute', 'silenciar', false],
    ])('%s %s', async (metodo, rota, acao, ligado) => {
      const mock = (uc as Record<string, ReturnType<typeof vi.fn>>)[acao];
      mock.mockResolvedValueOnce('ok');
      expect((await (http() as unknown as Record<string, (r: string) => request.Test>)[metodo.toLowerCase()](rota)).status).toBe(204);
      expect(mock).toHaveBeenCalledWith(CONTA_DE_TESTE, 'u1', ligado);
      mock.mockResolvedValueOnce('proibido');
      expect((await (http() as unknown as Record<string, (r: string) => request.Test>)[metodo.toLowerCase()](rota)).status).toBe(403);
    });
  });

  describe('avaliar lugar', () => {
    const enviar = () => http().post('/v1/places/pl1/reviews');

    it('múltiplas fotos: cada uma recebe sua largura, altura e mime; sobra usa o primeiro valor', async () => {
      uc.avaliar.mockResolvedValue({ id: 'p1' });
      const res = await enviar()
        .field('rating', '5')
        .field('reviewText', '  Maravilhoso  ')
        .field('widths', '100, 200')
        .field('heights', '50')
        .field('mimes', 'image/jpg, video/mp4')
        .field('durations', '0, 12')
        .field('stopId', ' s1 ')
        .field('markStopDone', 'true')
        .attach('arquivos', PNG, { filename: 'a.jpg', contentType: 'image/png' })
        .attach('arquivos', PNG, { filename: 'b.mp4', contentType: 'video/mp4' })
        .attach('arquivos', PNG, { filename: 'c.png', contentType: 'image/png' });
      expect(res.status).toBe(201);
      expect(uc.avaliar).toHaveBeenCalledWith(
        CONTA_DE_TESTE,
        'pl1',
        5,
        'Maravilhoso',
        [
          { bytes: PNG, mime: 'image/jpeg', width: 100, height: 50, durationSeconds: 0 },
          { bytes: PNG, mime: 'video/mp4', width: 200, height: 50, durationSeconds: 12 },
          { bytes: PNG, mime: 'image/png', width: 100, height: 50, durationSeconds: 0 },
        ],
        { stopId: 's1', markStopDone: true },
      );
    });

    it('aceita width/height singulares, markStopDone "1" e avaliação sem fotos nem texto', async () => {
      uc.avaliar.mockResolvedValue({ id: 'p1' });
      await enviar().field('rating', '4').field('width', '10').field('height', '20').field('markStopDone', '1').attach('arquivos', PNG, { filename: 'x.webp', contentType: 'application/octet-stream' });
      expect(uc.avaliar).toHaveBeenLastCalledWith(
        CONTA_DE_TESTE,
        'pl1',
        4,
        null,
        [{ bytes: PNG, mime: 'image/webp', width: 10, height: 20, durationSeconds: null }],
        { stopId: null, markStopDone: true },
      );
      await enviar().field('rating', '3');
      expect(uc.avaliar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'pl1', 3, null, [], { stopId: null, markStopDone: false });
    });

    it('nota não numérica chega como NaN e o use case recusa com "nota"', async () => {
      uc.avaliar.mockResolvedValue('nota');
      const res = await enviar().field('rating', 'ótimo');
      expect(Number.isNaN(uc.avaliar.mock.calls[0][2])).toBe(true);
      expect([res.status, res.body.message]).toEqual([400, 'A nota vai de 1 a 5.']);
    });

    it('KAN-185: arquivo inválido (fileFilter) e legenda longa → 400, nunca 500', async () => {
      const midia = await enviar().field('rating', '5').attach('arquivos', Buffer.from('x'), { filename: 'a.txt', contentType: 'text/plain' });
      expect(midia.status).toBe(400);
      expect(midia.status).not.toBe(500);
      expect(midia.body.message).toContain('Envie 1 a 10 fotos');
      expect(midia.body.stack).toBeUndefined();
      expect(uc.avaliar).not.toHaveBeenCalled();
      uc.avaliar.mockResolvedValueOnce('legenda');
      const legenda = await enviar().field('rating', '5').field('reviewText', 'x'.repeat(501)).attach('arquivos', PNG, { filename: 'a.jpg', contentType: 'image/jpeg' });
      expect([legenda.status, legenda.body.message]).toEqual([400, 'A legenda tem no máximo 500 caracteres.']);
    });

    it('KAN-320: JSON com tokens publica sem reenviar os bytes', async () => {
      uc.avaliarPorTokens.mockResolvedValue({ id: 'p1' });
      const res = await http()
        .post('/v1/places/pl1/reviews')
        .send({ rating: 5, reviewText: '  oi  ', stopId: ' s1 ', markStopDone: true, medias: [{ id: 'abc', token: 'tok' }] });
      expect(res.status).toBe(201);
      expect(uc.avaliarPorTokens).toHaveBeenCalledWith(CONTA_DE_TESTE, 'pl1', 5, 'oi', [{ id: 'abc', token: 'tok' }], {
        stopId: 's1',
        markStopDone: true,
      });
      expect(uc.avaliar).not.toHaveBeenCalled();
    });

    it('KAN-322 (QA 11053): tags em JSON chegam normalizadas ao caso de uso', async () => {
      uc.avaliarPorTokens.mockResolvedValue({ id: 'p1' });
      const res = await http()
        .post('/v1/places/pl1/reviews')
        .send({ rating: 5, medias: [{ id: 'abc', token: 'tok' }], tags: [' Romântico ', 'romântico', 'Fila grande', ''] });
      expect(res.status).toBe(201);
      expect(uc.avaliarPorTokens).toHaveBeenCalledWith(CONTA_DE_TESTE, 'pl1', 5, null, [{ id: 'abc', token: 'tok' }], {
        stopId: null,
        markStopDone: false,
        tags: ['Romântico', 'Fila grande'],
      });
    });

    it('KAN-322: tags no multipart (JSON em texto) e sem tags não manda a chave', async () => {
      uc.avaliar.mockResolvedValue({ id: 'p1' });
      await enviar().field('rating', '4').field('tags', '["Vista linda","Barato"]');
      expect(uc.avaliar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'pl1', 4, null, [], {
        stopId: null,
        markStopDone: false,
        tags: ['Vista linda', 'Barato'],
      });
      await enviar().field('rating', '4').field('tags', 'a, b');
      expect(uc.avaliar.mock.lastCall?.[5]).toMatchObject({ tags: ['a', 'b'] });
      await enviar().field('rating', '4');
      expect(uc.avaliar.mock.lastCall?.[5]).not.toHaveProperty('tags');
    });

    it('KAN-322: entrega a mídia do post e 404 quando não existe', async () => {
      uc.lerMidiaPublicacao.mockResolvedValue({ bytes: Buffer.from('jpeg'), mime: 'image/jpeg' });
      const ok = await http().get('/v1/posts/p1/media/m1?v=thumb');
      expect(ok.status).toBe(200);
      expect(ok.headers['content-type']).toMatch(/image\/jpeg/);
      expect(ok.headers['cache-control']).toContain('max-age=86400');
      expect(uc.lerMidiaPublicacao).toHaveBeenCalledWith(CONTA_DE_TESTE, 'p1', 'm1', 'thumb');
      uc.lerMidiaPublicacao.mockResolvedValue('ausente');
      const falta = await http().get('/v1/posts/p1/media/m1');
      expect(falta.status).toBe(404);
      expect(uc.lerMidiaPublicacao).toHaveBeenLastCalledWith(CONTA_DE_TESTE, 'p1', 'm1', 'full');
    });

    it('KAN-321: repete a Idempotency-Key no caso de uso', async () => {
      uc.avaliarPorTokens.mockResolvedValue({ id: 'p1' });
      const res = await http()
        .post('/v1/places/pl1/reviews')
        .set('Idempotency-Key', 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee')
        .send({ rating: 5, medias: [{ id: 'abc', token: 'tok' }] });
      expect(res.status).toBe(201);
      expect(uc.avaliarPorTokens).toHaveBeenCalledWith(CONTA_DE_TESTE, 'pl1', 5, null, [{ id: 'abc', token: 'tok' }], {
        stopId: null,
        markStopDone: false,
        idempotencyKey: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      });
    });

    it('KAN-320: POST /media recebe um arquivo', async () => {
      uc.guardarMidiaAvulsa.mockResolvedValue({ id: 'm', token: 't', mime: 'image/jpeg', width: 10, height: 8, byteSize: 4, mediaType: 'photo' });
      const res = await http()
        .post('/v1/media')
        .field('width', '100')
        .field('height', '80')
        .attach('arquivo', PNG, { filename: 'a.jpg', contentType: 'image/jpeg' });
      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({ id: 'm', token: 't', mediaType: 'photo' });
      expect(uc.guardarMidiaAvulsa).toHaveBeenCalledWith(
        CONTA_DE_TESTE,
        expect.objectContaining({ mime: 'image/jpeg', width: 100, height: 80 }),
      );
    });
  });

  describe('denúncias', () => {
    it('lista categorias', async () => {
      uc.categorias.mockResolvedValue([{ id: 'c', name: 'Spam' }]);
      expect((await http().get('/v1/report-categories')).body).toEqual([{ id: 'c', name: 'Spam' }]);
    });

    it('registra a denúncia com 201, preenchendo alvos ausentes com null', async () => {
      uc.denunciar.mockResolvedValue({ id: 'r1' });
      const res = await http().post('/v1/reports').send({ categoryId: U1, postId: U2, description: '  ofensivo ' });
      expect(res.status).toBe(201);
      expect(uc.denunciar).toHaveBeenCalledWith(CONTA_DE_TESTE, {
        categoryId: U1, description: 'ofensivo', postId: U2, commentId: null, reviewId: null, reportedUserId: null,
      });
      await http().post('/v1/reports').send({ categoryId: U1, commentId: U2, reviewId: U2, reportedUserId: U2, description: '  ' });
      expect(uc.denunciar).toHaveBeenLastCalledWith(CONTA_DE_TESTE, {
        categoryId: U1, description: null, postId: null, commentId: U2, reviewId: U2, reportedUserId: U2,
      });
    });

    it('recusa denúncia sem categoria válida e traduz "categoria" e "alvo"', async () => {
      expect((await http().post('/v1/reports').send({ categoryId: 'x' })).status).toBe(400);
      uc.denunciar.mockResolvedValueOnce('categoria');
      expect((await http().post('/v1/reports').send({ categoryId: U1 })).status).toBe(404);
      uc.denunciar.mockResolvedValueOnce('alvo');
      const res = await http().post('/v1/reports').send({ categoryId: U1 });
      expect([res.status, res.body.message]).toEqual([400, 'Escolha uma publicação, um comentário, uma avaliação ou um perfil.']);
    });
  });

  describe('KAN-324 meus posts', () => {
    it('lista, edita e apaga só pelo autor', async () => {
      uc.meusPosts.mockResolvedValue([{ id: 'p1' }]);
      uc.mencoes.mockResolvedValue([{ id: 'p2' }]);
      expect((await http().get('/v1/me/posts?page=2&pageSize=5')).body).toEqual([{ id: 'p1' }]);
      expect(uc.meusPosts).toHaveBeenCalledWith(CONTA_DE_TESTE, '2', '5');
      expect((await http().get('/v1/me/mentions')).body).toEqual([{ id: 'p2' }]);
      uc.editar.mockResolvedValue({ id: 'p1', content: 'nova' });
      const editado = await http().patch(`/v1/posts/${U1}`).send({ content: 'nova', rating: 4 });
      expect(editado.status).toBe(200);
      expect(uc.editar).toHaveBeenCalledWith(CONTA_DE_TESTE, U1, { content: 'nova', rating: 4 });
      uc.apagar.mockResolvedValue('ok');
      expect((await http().delete(`/v1/posts/${U1}`)).status).toBe(204);
      uc.apagar.mockResolvedValue('autor');
      const negado = await http().delete(`/v1/posts/${U2}`);
      expect(negado.status).toBe(403);
      expect(negado.body.message).toBe('Só o autor pode alterar esta publicação.');
    });
  });

  describe('KAN-315 a KAN-318 comentários, curtidas e pessoas', () => {
    it('edita comentário e recusa texto vazio', async () => {
      uc.editarComentario.mockResolvedValue([{ id: 'c1', content: 'novo', edited: true }]);
      const res = await http().patch(`/v1/comments/${U1}`).send({ content: '  novo  ' });
      expect(res.status).toBe(200);
      expect(uc.editarComentario).toHaveBeenCalledWith(CONTA_DE_TESTE, U1, '  novo  ');
      uc.editarComentario.mockResolvedValueOnce('vazio');
      expect((await http().patch(`/v1/comments/${U1}`).send({ content: '   ' })).status).toBe(400);
    });

    it('lista curtidas e posts da pessoa', async () => {
      uc.curtidas.mockResolvedValue([{ userId: U2, username: 'ana', displayName: 'Ana' }]);
      expect((await http().get(`/v1/posts/${U1}/likes?page=1&pageSize=10`)).body).toEqual([
        expect.objectContaining({ username: 'ana' }),
      ]);
      expect(uc.curtidas).toHaveBeenCalledWith(CONTA_DE_TESTE, U1, '1', '10');
      uc.postsDe.mockResolvedValue([{ id: 'p1' }]);
      expect((await http().get(`/v1/people/${U2}/posts`)).body).toEqual([{ id: 'p1' }]);
    });

    it('busca pessoas pelo q e não pede e-mail', async () => {
      uc.buscarPessoas.mockResolvedValue([{ userId: U2, username: 'ana', displayName: 'Ana' }]);
      const res = await http().get('/v1/people/search?q=ana');
      expect(res.status).toBe(200);
      expect(uc.buscarPessoas).toHaveBeenCalledWith(CONTA_DE_TESTE, 'ana', undefined, undefined);
      expect(JSON.stringify(res.body)).not.toMatch(/email/i);
    });
  });
});
