import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { argon2id, hash } from 'argon2';
import request from 'supertest';
import sharp from 'sharp';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module';
import { prepararAplicacao } from '../src/common/http/preparar-aplicacao';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../src/modules/identidade/domain/ports/armazenamento.port';
import { REMETENTE_DE_EMAIL } from '../src/modules/identidade/domain/ports/remetente-de-email.port';

class MemoriaArmazenamento implements ArmazenamentoDeArquivo {
  readonly objetos = new Map<string, { bytes: Buffer; mime: string }>();
  async guardar(chave: string, bytes: Buffer, mime: string): Promise<void> {
    this.objetos.set(chave, { bytes: Buffer.from(bytes), mime });
  }
  async ler(chave: string): Promise<{ bytes: Buffer; mime: string } | null> {
    return this.objetos.get(chave) ?? null;
  }
  async apagar(chave: string): Promise<void> {
    this.objetos.delete(chave);
  }
}

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

describe('Comunidade e moderação (e2e, Postgres real)', () => {
  let app: INestApplication;
  let dados: DataSource;
  const armazenamento = new MemoriaArmazenamento();
  const enviarCodigoDeVerificacao = vi.fn().mockResolvedValue({ entregue: true });

  beforeAll(async () => {
    process.env.RATE_LIMIT_LIMITE = '1000';
    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(REMETENTE_DE_EMAIL)
      .useValue({ enviarCodigoDeVerificacao, enviarConvite: vi.fn() })
      .overrideProvider(ARMAZENAMENTO)
      .useValue(armazenamento)
      .compile();
    app = modulo.createNestApplication();
    prepararAplicacao(app);
    await app.init();
    dados = modulo.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  it('KAN-152: placeId UUID v5 de lugar do seed liga o post; UUID válido inexistente → 404', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const seed = await lugarV5ComCidade(dados, 'Cervejaria do Valente');
    const criado = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ content: 'Noite na Cervejaria do Valente', visibility: 'public', placeIds: [seed.id] });
    expect(criado.status).toBe(201);
    expect(criado.body.places).toEqual([
      expect.objectContaining({
        id: seed.id,
        name: 'Cervejaria do Valente',
        cityId: seed.cityId,
        cityName: seed.cityName,
      }),
    ]);
    const ligacao = await dados.query(`SELECT 1 FROM community.post_places WHERE post_id = $1 AND place_id = $2`, [criado.body.id, seed.id]);
    expect(ligacao).toHaveLength(1);

    const inexistente = 'aaaaaaaa-bbbb-5ccc-8ddd-eeeeeeeeeeee';
    const falha = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ visibility: 'public', placeIds: [inexistente] });
    expect(falha.status).toBe(404);
    expect(falha.body.message).toBe('Lugar não encontrado.');
    expect(falha.status).not.toBe(500);
  });

  it('KAN-159: places[] no feed/post traz cityId e cityName localizado; sem cidade → null', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const authHdr = auth(autor);
    const marca = randomUUID().slice(0, 8);
    const paisId = randomUUID();
    const cidadeId = randomUUID();
    const lugarComCidade = randomUUID();
    const lugarSemCidade = randomUUID();
    await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [paisId, `Portugal ${marca}`]);
    await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, 'Lisbon')`, [cidadeId, paisId]);
    for (const [locale, nome] of [
      ['pt-BR', 'Lisboa'],
      ['en', 'Lisbon'],
      ['es', 'Lisboa'],
    ] as const) {
      await dados.query(
        `INSERT INTO geography.geographic_translations (entity_type, entity_id, locale, translated_name)
         VALUES ('city', $1, $2, $3)
         ON CONFLICT (entity_type, entity_id, locale) DO UPDATE SET translated_name = EXCLUDED.translated_name`,
        [cidadeId, locale, nome],
      );
    }
    await dados.query(`INSERT INTO catalog.places (id, city_id, slug, name, status) VALUES ($1, $2, $3, $4, 'active')`, [
      lugarComCidade,
      cidadeId,
      `lugar-cidade-${marca}`,
      `Lugar Cidade ${marca}`,
    ]);
    await dados.query(`INSERT INTO catalog.places (id, city_id, slug, name, status) VALUES ($1, NULL, $2, $3, 'active')`, [
      lugarSemCidade,
      `lugar-sem-${marca}`,
      `Lugar Sem ${marca}`,
    ]);

    const comCidade = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(authHdr)
      .query({ idioma: 'pt-BR' })
      .send({ content: 'Com cidade', visibility: 'public', placeIds: [lugarComCidade] });
    expect(comCidade.status).toBe(201);
    expect(comCidade.body.places).toEqual([
      expect.objectContaining({ id: lugarComCidade, cityId: cidadeId, cityName: 'Lisboa' }),
    ]);

    const en = await request(app.getHttpServer())
      .get('/v1/feed')
      .query({ aba: 'para-voce', idioma: 'en' })
      .set(authHdr);
    expect(en.status).toBe(200);
    const itemEn = (en.body as { id: string; places: { id: string; cityId: string | null; cityName: string | null }[] }[]).find(
      (p) => p.id === comCidade.body.id,
    );
    expect(itemEn?.places).toEqual([expect.objectContaining({ id: lugarComCidade, cityId: cidadeId, cityName: 'Lisbon' })]);

    const semCidade = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(authHdr)
      .send({ content: 'Sem cidade', visibility: 'public', placeIds: [lugarSemCidade] });
    expect(semCidade.status).toBe(201);
    expect(semCidade.body.places).toEqual([
      expect.objectContaining({ id: lugarSemCidade, cityId: null, cityName: null }),
    ]);
  });

  it('publica, marca lugar, guarda a capa, menciona e salva', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const citado = await entrar(app, enviarCodigoDeVerificacao);
    const leitor = await entrar(app, enviarCodigoDeVerificacao);
    const lugarA = await lugar(dados);
    const lugarB = await lugar(dados);
    const criado = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ content: 'Manhã no mercado', visibility: 'public', placeIds: [lugarA, lugarB], mentionIds: [citado.userId] });
    expect(criado.status).toBe(201);
    expect(criado.body.places).toHaveLength(2);
    expect(criado.body.places.every((p: { cityId: string | null; cityName: string | null }) => p.cityId && p.cityName)).toBe(true);
    expect(criado.body.mentions).toEqual([expect.objectContaining({ userId: citado.userId })]);
    const privado = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ content: 'Só eu', visibility: 'private', placeIds: [lugarA] });
    expect(privado.status).toBe(201);
    const capa = await request(app.getHttpServer())
      .post(`/v1/posts/${criado.body.id}/media`)
      .set(auth(autor))
      .field('width', '1')
      .field('height', '1')
      .attach('arquivo', PNG, { filename: 'capa.png', contentType: 'image/png' });
    expect(capa.status).toBe(201);
    expect(JSON.stringify(capa.body)).not.toContain('comunidade/');
    const segunda = await request(app.getHttpServer())
      .post(`/v1/posts/${criado.body.id}/media`)
      .set(auth(autor))
      .field('width', '1')
      .field('height', '1')
      .attach('arquivo', PNG, { filename: 'extra.png', contentType: 'image/png' });
    expect(segunda.status).toBe(201);
    const midias = await dados.query<{ is_cover: boolean; storage_key: string }[]>(
      `SELECT is_cover, storage_key FROM community.post_media WHERE post_id = $1 ORDER BY is_cover DESC`,
      [criado.body.id],
    );
    expect(midias.filter((midia) => midia.is_cover)).toHaveLength(1);
    expect(midias[0].storage_key.startsWith(`comunidade/${criado.body.id}/midia-`)).toBe(true);
    const mencao = await dados.query(`SELECT 1 FROM community.post_mentions WHERE post_id = $1 AND mentioned_user_id = $2`, [criado.body.id, citado.userId]);
    expect(mencao).toHaveLength(1);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${criado.body.id}/save`).set(auth(leitor))).status).toBe(201);
    const salvos = await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'salvos' }).set(auth(leitor));
    expect(salvos.body.map((item: { id: string }) => item.id)).toContain(criado.body.id);
    const salvo = await dados.query(`SELECT 1 FROM community.saved_posts WHERE user_id = $1 AND post_id = $2`, [leitor.userId, criado.body.id]);
    expect(salvo).toHaveLength(1);
    const feed = await request(app.getHttpServer()).get('/v1/feed').set(auth(leitor));
    const ids = feed.body.map((item: { id: string }) => item.id);
    expect(ids).toContain(criado.body.id);
    expect(ids).not.toContain(privado.body.id);
    // Dimensão acima do teto é limitada a 1920 (não 400) — alinhado ao use case.
    expect((await request(app.getHttpServer()).post(`/v1/posts/${criado.body.id}/media`).set(auth(autor)).field('width', '1921').field('height', '1').attach('arquivo', PNG, { filename: 'grande.png', contentType: 'image/png' })).status).toBe(201);
  });

  it('avalia o mesmo lugar duas vezes e nasce um post público', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const lugarId = await lugar(dados);
    const primeira = await avaliar(app, autor.access, lugarId, '5', 'Vista boa');
    const segunda = await avaliar(app, autor.access, lugarId, '4', '');
    expect(primeira.status).toBe(201);
    expect(segunda.status).toBe(201);
    expect(primeira.body.origin).toBe('review');
    // Sem reviewText: post.content fica string vazia (sem placeholder «Sem legenda.»).
    expect(segunda.body.content).toBe('');
    expect(JSON.stringify(primeira.body)).not.toContain('comunidade/');
    const linhas = await dados.query<{ rating: number; review_text: string | null; is_cover: boolean }[]>(
      `SELECT avaliacao.rating, avaliacao.review_text, midia.is_cover
       FROM community.place_reviews avaliacao
       JOIN community.place_review_media midia ON midia.review_id = avaliacao.id
       WHERE avaliacao.place_id = $1 AND avaliacao.user_id = $2
       ORDER BY avaliacao.created_at`,
      [lugarId, autor.userId],
    );
    expect(linhas).toHaveLength(2);
    expect(linhas[0]).toMatchObject({ rating: 5, review_text: 'Vista boa', is_cover: true });
    expect(linhas[1].review_text).toBeNull();
    const posts = await dados.query<{ visibility: string; origin: string }[]>(
      `SELECT visibility::text AS visibility, origin::text AS origin FROM community.posts WHERE id = ANY($1::uuid[])`,
      [[primeira.body.id, segunda.body.id]],
    );
    expect(posts.every((post) => post.visibility === 'public' && post.origin === 'review')).toBe(true);
  });

  it('KAN-185: review multipart com place UUID v5 + JPG (com e sem width/height) → 201; inválido → 400', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const placeV5 = await lugarV5(dados, 'Parada Seed KAN-185');
    const jpegPequeno = await sharp({ create: { width: 64, height: 48, channels: 3, background: '#336699' } })
      .jpeg()
      .toBuffer();
    const jpegGrande = await sharp({ create: { width: 1200, height: 900, channels: 3, background: '#224466' } })
      .jpeg({ quality: 80 })
      .toBuffer();

    const comDims = await request(app.getHttpServer())
      .post(`/v1/places/${placeV5}/reviews`)
      .set(auth(autor))
      .field('rating', '5')
      .field('reviewText', 'JPG com dims')
      .field('width', '64')
      .field('height', '48')
      .attach('arquivos', jpegPequeno, { filename: 'parada.jpg', contentType: 'image/jpeg' });
    expect(comDims.status).toBe(201);
    expect(comDims.body.origin).toBe('review');

    const grande = await request(app.getHttpServer())
      .post(`/v1/places/${placeV5}/reviews`)
      .set(auth(autor))
      .field('rating', '5')
      .field('reviewText', 'JPG 1200x900')
      .field('width', '1200')
      .field('height', '900')
      .attach('arquivos', jpegGrande, { filename: 'grande.jpg', contentType: 'image/jpeg' });
    expect(grande.status).toBe(201);

    const semDims = await request(app.getHttpServer())
      .post(`/v1/places/${placeV5}/reviews`)
      .set(auth(autor))
      .field('rating', '4')
      .field('reviewText', 'JPG sem dims')
      .attach('arquivos', jpegPequeno, { filename: 'parada.jpg', contentType: 'image/jpeg' });
    expect(semDims.status).toBe(201);

    const invalido = await request(app.getHttpServer())
      .post(`/v1/places/${placeV5}/reviews`)
      .set(auth(autor))
      .field('rating', '5')
      .attach('arquivos', Buffer.from('nao-e-imagem'), { filename: 'x.txt', contentType: 'text/plain' });
    expect(invalido.status).toBe(400);
    expect(invalido.status).not.toBe(500);
    expect(invalido.body.message).toContain('Envie 1 a 10 fotos');
    expect(invalido.body.stack).toBeUndefined();
    expect(invalido.body.correlationId).toBeTruthy();

    const semArquivo = await request(app.getHttpServer())
      .post(`/v1/places/${placeV5}/reviews`)
      .set(auth(autor))
      .field('rating', '5');
    expect(semArquivo.status).toBe(400);
  });

  it('comenta em um nível e curte publicação e comentário', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const leitor = await entrar(app, enviarCodigoDeVerificacao);
    const lugarId = await lugar(dados);
    const post = await request(app.getHttpServer()).post('/v1/posts').set(auth(autor)).send({ visibility: 'public', placeIds: [lugarId], content: 'Praça' });
    const comentario = await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/comments`).set(auth(leitor)).send({ content: 'Fui ontem' });
    expect(comentario.status).toBe(201);
    const pai = comentario.body[0].id as string;
    const resposta = await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/comments`).set(auth(autor)).send({ content: 'Volta', parentId: pai });
    expect(resposta.status).toBe(201);
    expect(resposta.body[0].replies).toHaveLength(1);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/comments`).set(auth(leitor)).send({ content: 'Demais', parentId: resposta.body[0].replies[0].id })).status).toBe(400);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/likes`).set(auth(leitor))).body.likeCount).toBe(1);
    expect((await request(app.getHttpServer()).delete(`/v1/posts/${post.body.id}/likes`).set(auth(leitor))).body.likeCount).toBe(0);
    expect((await request(app.getHttpServer()).post(`/v1/comments/${pai}/likes`).set(auth(autor))).status).toBe(204);
    const curtidas = await dados.query(`SELECT 1 FROM community.comment_likes WHERE comment_id = $1 AND user_id = $2`, [pai, autor.userId]);
    expect(curtidas).toHaveLength(1);
    const lista = await request(app.getHttpServer()).get(`/v1/posts/${post.body.id}/comments`).set(auth(autor));
    expect(lista.body[0].commentCount).toBeUndefined();
    expect(lista.body[0].likeCount).toBe(1);
    expect((await request(app.getHttpServer()).delete(`/v1/comments/${pai}`).set(auth(autor))).status).toBe(204);
    const apagados = await dados.query<{ deleted_at: Date | null }[]>(`SELECT deleted_at FROM community.comments WHERE post_id = $1`, [post.body.id]);
    expect(apagados.every((linha) => linha.deleted_at)).toBe(true);
    const contagem = await dados.query<{ comments: string }[]>(
      `SELECT (SELECT count(*) FROM community.comments WHERE post_id = $1 AND parent_comment_id IS NULL AND deleted_at IS NULL)::text AS comments`,
      [post.body.id],
    );
    expect(contagem[0].comments).toBe('0');
  });

  it('segue o perfil público e pede o privado', async () => {
    const leitor = await entrar(app, enviarCodigoDeVerificacao);
    const publico = await entrar(app, enviarCodigoDeVerificacao);
    const privado = await entrar(app, enviarCodigoDeVerificacao);
    await dados.query(`UPDATE identity.user_profiles SET visibility = 'private' WHERE user_id = $1`, [privado.userId]);
    expect((await request(app.getHttpServer()).post(`/v1/people/${publico.userId}/follow`).set(auth(leitor))).body.status).toBe('segue');
    const segue = await dados.query(`SELECT 1 FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [leitor.userId, publico.userId]);
    expect(segue).toHaveLength(1);
    expect((await request(app.getHttpServer()).post(`/v1/people/${privado.userId}/follow`).set(auth(leitor))).body.status).toBe('pedido');
    const antes = await dados.query(`SELECT 1 FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [leitor.userId, privado.userId]);
    expect(antes).toHaveLength(0);
    expect((await request(app.getHttpServer()).post(`/v1/people/${leitor.userId}/follow-request/accept`).set(auth(privado))).status).toBe(204);
    const pedido = await dados.query<{ status: string }[]>(
      `SELECT status::text AS status FROM community.user_follow_requests WHERE requester_user_id = $1 AND target_user_id = $2`,
      [leitor.userId, privado.userId],
    );
    expect(pedido[0].status).toBe('accepted');
    const depois = await dados.query(`SELECT 1 FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [leitor.userId, privado.userId]);
    expect(depois).toHaveLength(1);
  });

  it('KAN-119: feed público sem token e likes continuam 401', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const lugarId = await lugar(dados);
    const post = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ visibility: 'public', placeIds: [lugarId], content: 'Post público convidado' });
    expect(post.status).toBe(201);

    const paraVoce = await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'para-voce', page: 1, pageSize: 30 });
    expect(paraVoce.status).toBe(200);
    expect(Array.isArray(paraVoce.body)).toBe(true);
    expect(paraVoce.body.map((item: { id: string }) => item.id)).toContain(post.body.id);
    expect(JSON.stringify(paraVoce.body)).not.toMatch(/email|phone|telefone/i);

    const emAlta = await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'em-alta', page: 1, pageSize: 4 });
    expect(emAlta.status).toBe(200);
    expect(emAlta.body).toEqual(expect.objectContaining({ items: expect.any(Array), janela: expect.stringMatching(/^(atual|anterior)$/) }));

    expect((await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'seguindo' })).status).toBe(401);
    expect((await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'salvos' })).status).toBe(401);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/likes`)).status).toBe(401);
  });

  it('KAN-147: views idempotentes e Em alta com likes+comentários+views e fallback', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const leitor = await entrar(app, enviarCodigoDeVerificacao);
    const lugarId = await lugar(dados);
    const device = '550e8400-e29b-41d4-a716-446655440000';

    const postA = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ visibility: 'public', placeIds: [lugarId], content: 'Em alta A' });
    const postB = await request(app.getHttpServer())
      .post('/v1/posts')
      .set(auth(autor))
      .send({ visibility: 'public', placeIds: [lugarId], content: 'Em alta B' });
    expect(postA.status).toBe(201);
    expect(postB.status).toBe(201);

    // View com token
    const viewAuth = await request(app.getHttpServer()).post(`/v1/posts/${postA.body.id}/views`).set(auth(leitor));
    expect(viewAuth.status).toBe(200);
    expect(viewAuth.body.counted).toBe(true);
    expect(viewAuth.body.publicacao.viewCount).toBe(1);

    // Refresh não incrementa
    const refresh = await request(app.getHttpServer()).post(`/v1/posts/${postA.body.id}/views`).set(auth(leitor));
    expect(refresh.status).toBe(200);
    expect(refresh.body.counted).toBe(false);
    expect(refresh.body.publicacao.viewCount).toBe(1);

    // View anónima com X-Device-Id
    const viewGuest = await request(app.getHttpServer())
      .post(`/v1/posts/${postA.body.id}/views`)
      .set('X-Device-Id', device);
    expect(viewGuest.status).toBe(200);
    expect(viewGuest.body.counted).toBe(true);
    expect(viewGuest.body.publicacao.viewCount).toBe(2);

    const refreshGuest = await request(app.getHttpServer())
      .post(`/v1/posts/${postA.body.id}/views`)
      .set('X-Device-Id', device);
    expect(refreshGuest.body.counted).toBe(false);
    expect(refreshGuest.body.publicacao.viewCount).toBe(2);

    expect((await request(app.getHttpServer()).post(`/v1/posts/${postA.body.id}/views`)).status).toBe(400);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${randomUUID()}/views`).set('X-Device-Id', device)).status).toBe(404);

    // Três métricas no ranking: B tem mais likes; A tem views — score = likes+comments+views
    expect((await request(app.getHttpServer()).post(`/v1/posts/${postB.body.id}/likes`).set(auth(leitor))).status).toBe(201);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${postB.body.id}/likes`).set(auth(autor))).status).toBe(201);
    expect((await request(app.getHttpServer()).post(`/v1/posts/${postA.body.id}/comments`).set(auth(leitor)).send({ content: 'Top' })).status).toBe(201);
    // A: 0 likes + 1 comment + 2 views = 3; B: 2 likes + 0 + 0 = 2 → A primeiro
    const ranking = await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'em-alta', page: 1, pageSize: 10 });
    expect(ranking.status).toBe(200);
    expect(ranking.body.janela).toBe('atual');
    const ids = (ranking.body.items as { id: string; viewCount: number }[]).map((i) => i.id);
    expect(ids.indexOf(postA.body.id)).toBeLessThan(ids.indexOf(postB.body.id));
    expect(ranking.body.items.find((i: { id: string }) => i.id === postA.body.id).viewCount).toBe(2);

    // Fallback semana anterior: limpa engajamento dos últimos 7d (DB partilhada) e planta na janela 8–14d
    await dados.query(`DELETE FROM community.comment_likes WHERE comment_id IN (
      SELECT id FROM community.comments WHERE created_at >= now() - INTERVAL '7 days')`);
    await dados.query(`DELETE FROM community.post_likes WHERE created_at >= now() - INTERVAL '7 days'`);
    await dados.query(`DELETE FROM community.comments WHERE created_at >= now() - INTERVAL '7 days'`);
    await dados.query(`DELETE FROM community.post_views WHERE created_at >= now() - INTERVAL '7 days'`);
    await dados.query(
      `INSERT INTO community.post_likes (post_id, user_id, created_at) VALUES ($1, $2, now() - INTERVAL '10 days')
       ON CONFLICT DO NOTHING`,
      [postB.body.id, leitor.userId],
    );
    const fallback = await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'em-alta', page: 1, pageSize: 10 });
    expect(fallback.status).toBe(200);
    expect(fallback.body.janela).toBe('anterior');
    expect(fallback.body.items.map((i: { id: string }) => i.id)).toContain(postB.body.id);

    // Lista vazia quando actual e anterior sem score
    await dados.query(`DELETE FROM community.comment_likes WHERE comment_id IN (
      SELECT id FROM community.comments WHERE created_at >= now() - INTERVAL '14 days')`);
    await dados.query(`DELETE FROM community.post_likes WHERE created_at >= now() - INTERVAL '14 days'`);
    await dados.query(`DELETE FROM community.comments WHERE created_at >= now() - INTERVAL '14 days'`);
    await dados.query(`DELETE FROM community.post_views WHERE created_at >= now() - INTERVAL '14 days'`);
    const vazio = await request(app.getHttpServer()).get('/v1/feed').query({ aba: 'em-alta', page: 1, pageSize: 10 });
    expect(vazio.status).toBe(200);
    expect(vazio.body.items).toEqual([]);
    expect(['atual', 'anterior']).toContain(vazio.body.janela);
  });

  it('bloqueia nos dois sentidos e silencia só o feed de quem silenciou', async () => {
    const ana = await entrar(app, enviarCodigoDeVerificacao);
    const bia = await entrar(app, enviarCodigoDeVerificacao);
    const lugarId = await lugar(dados);
    const daAna = await request(app.getHttpServer()).post('/v1/posts').set(auth(ana)).send({ visibility: 'public', placeIds: [lugarId], content: 'Ana' });
    const daBia = await request(app.getHttpServer()).post('/v1/posts').set(auth(bia)).send({ visibility: 'public', placeIds: [lugarId], content: 'Bia' });
    expect((await request(app.getHttpServer()).post(`/v1/people/${bia.userId}/follow`).set(auth(ana))).body.status).toBe('segue');
    expect((await request(app.getHttpServer()).post(`/v1/people/${bia.userId}/mute`).set(auth(ana))).status).toBe(204);
    const silenciada = await request(app.getHttpServer()).get('/v1/feed').set(auth(ana));
    expect(silenciada.body.map((item: { id: string }) => item.id)).not.toContain(daBia.body.id);
    const aindaVe = await request(app.getHttpServer()).get('/v1/feed').set(auth(bia));
    expect(aindaVe.body.map((item: { id: string }) => item.id)).toContain(daAna.body.id);
    const segue = await dados.query(`SELECT 1 FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [ana.userId, bia.userId]);
    expect(segue).toHaveLength(1);
    expect((await request(app.getHttpServer()).post(`/v1/people/${bia.userId}/block`).set(auth(ana))).status).toBe(204);
    const bloqueio = await dados.query(`SELECT 1 FROM community.user_blocks WHERE blocker_user_id = $1 AND blocked_user_id = $2`, [ana.userId, bia.userId]);
    expect(bloqueio).toHaveLength(1);
    expect(await dados.query(`SELECT 1 FROM community.user_follows WHERE follower_user_id = $1 AND followed_user_id = $2`, [ana.userId, bia.userId])).toHaveLength(0);
    const sumiu = await request(app.getHttpServer()).get('/v1/feed').set(auth(bia));
    expect(sumiu.body.map((item: { id: string }) => item.id)).not.toContain(daAna.body.id);
    const avisos = await dados.query(`SELECT 1 FROM notification.notifications WHERE user_id = $1`, [bia.userId]);
    expect(avisos).toHaveLength(0);
  });

  it('julga a denúncia, avisa só quem denunciou e registra o recurso por e-mail', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const leitor = await entrar(app, enviarCodigoDeVerificacao);
    const operador = await criarAdmin(dados);
    const lugarId = await lugar(dados);
    const post = await request(app.getHttpServer()).post('/v1/posts').set(auth(autor)).send({ visibility: 'public', placeIds: [lugarId], content: 'Golpe' });
    const categorias = await request(app.getHttpServer()).get('/v1/report-categories').set(auth(leitor));
    expect(categorias.body).toHaveLength(6);
    const denuncia = await request(app.getHttpServer()).post('/v1/reports').set(auth(leitor)).send({ categoryId: categorias.body[0].id, postId: post.body.id, description: 'Parece golpe' });
    expect(denuncia.status).toBe(201);
    const entrada = await request(app.getHttpServer()).post('/v1/admin/sign-in').send(operador);
    const admin = { Authorization: `Bearer ${entrada.body.accessToken}` };
    expect((await request(app.getHttpServer()).post(`/v1/admin/reports/${denuncia.body.id}/claim`).set(admin)).status).toBe(204);
    const lida = await request(app.getHttpServer()).get('/v1/admin/reports').query({ status: 'reviewing' }).set(admin);
    expect(lida.body.map((item: { id: string }) => item.id)).toContain(denuncia.body.id);
    const julgada = await request(app.getHttpServer())
      .post(`/v1/admin/reports/${denuncia.body.id}/resolve`)
      .set(admin)
      .send({ decision: 'resolved', removeContent: true, deactivateAccount: true, reason: 'interno' });
    expect(julgada.status).toBe(201);
    expect((await dados.query<{ status: string }[]>(`SELECT status::text AS status FROM community.posts WHERE id = $1`, [post.body.id]))[0].status).toBe('removed');
    expect((await dados.query<{ status: string }[]>(`SELECT status FROM identity.users WHERE id = $1`, [autor.userId]))[0].status).toBe('inactive');
    const acao = await dados.query<{ id: string; action_type: string }[]>(`SELECT id, action_type FROM moderation.moderation_actions WHERE id = $1`, [julgada.body.actionId]);
    expect(acao[0].action_type).toBe('report.resolved');
    const avisos = await dados.query<{ user_id: string; message: string }[]>(`SELECT user_id, message FROM notification.notifications WHERE payload->>'reportId' = $1`, [denuncia.body.id]);
    expect(avisos).toEqual([{ user_id: leitor.userId, message: 'Sua denúncia foi aceita.' }]);
    expect(JSON.stringify(avisos)).not.toContain('interno');
    const recurso = await request(app.getHttpServer()).post('/v1/admin/appeals').set(admin).send({ moderationActionId: julgada.body.actionId, requesterEmail: 'recurso@exemplo.com', reason: 'Não fui eu' });
    expect(recurso.status).toBe(201);
    const gravado = await dados.query<{ channel: string }[]>(`SELECT channel::text AS channel FROM moderation.moderation_appeals WHERE id = $1`, [recurso.body.id]);
    expect(gravado[0].channel).toBe('email');
    expect((await request(app.getHttpServer()).get(`/v1/admin/appeals/${recurso.body.id}`).set(admin)).body.channel).toBe('email');
  });

  it('remove e restaura a publicação sem apagar a curtida', async () => {
    const autor = await entrar(app, enviarCodigoDeVerificacao);
    const leitor = await entrar(app, enviarCodigoDeVerificacao);
    const operador = await criarAdmin(dados);
    const lugarId = await lugar(dados);
    const post = await avaliar(app, autor.access, lugarId, '5', 'Fila');
    expect((await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/likes`).set(auth(leitor))).body.likeCount).toBe(1);
    const comentario = await request(app.getHttpServer()).post(`/v1/posts/${post.body.id}/comments`).set(auth(leitor)).send({ content: 'Concordo' });
    const entrada = await request(app.getHttpServer()).post('/v1/admin/sign-in').send(operador);
    const admin = { Authorization: `Bearer ${entrada.body.accessToken}` };
    const ficha = await request(app.getHttpServer()).get('/v1/admin/publications').query({ q: 'Fila' }).set(admin);
    const item = ficha.body.find((publicacao: { id: string }) => publicacao.id === post.body.id);
    expect(item.likeCount).toBe(1);
    expect(item.comments[0].content).toBe('Concordo');
    expect((await request(app.getHttpServer()).post(`/v1/admin/publications/${post.body.id}/remove`).set(admin)).status).toBe(204);
    expect((await dados.query<{ status: string }[]>(`SELECT status::text AS status FROM community.place_reviews WHERE post_id = $1`, [post.body.id]))[0].status).toBe('removed');
    expect(await dados.query(`SELECT 1 FROM community.post_likes WHERE post_id = $1`, [post.body.id])).toHaveLength(1);
    expect((await request(app.getHttpServer()).post(`/v1/admin/publications/${post.body.id}/restore`).set(admin)).status).toBe(204);
    expect((await dados.query<{ status: string }[]>(`SELECT status::text AS status FROM community.posts WHERE id = $1`, [post.body.id]))[0].status).toBe('published');
    expect((await request(app.getHttpServer()).post(`/v1/admin/comments/${comentario.body[0].id}/remove`).set(admin)).status).toBe(204);
    expect((await dados.query<{ deleted_at: Date | null }[]>(`SELECT deleted_at FROM community.comments WHERE id = $1`, [comentario.body[0].id]))[0].deleted_at).not.toBeNull();
    expect((await request(app.getHttpServer()).post(`/v1/admin/comments/${comentario.body[0].id}/restore`).set(admin)).status).toBe(204);
  });

  it('revisa o item de fora e tira a publicação do catálogo', async () => {
    const operador = await criarAdmin(dados);
    const fonte = randomUUID();
    const item = randomUUID();
    await dados.query(`INSERT INTO ingestion.content_sources (id, name, source_type) VALUES ($1, $2, 'guide')`, [fonte, `Fonte ${fonte.slice(0, 8)}`]);
    await dados.query(`INSERT INTO ingestion.ingestion_items (id, source_id, title, status) VALUES ($1, $2, 'Guia', 'pending_review')`, [item, fonte]);
    const entrada = await request(app.getHttpServer()).post('/v1/admin/sign-in').send(operador);
    const admin = { Authorization: `Bearer ${entrada.body.accessToken}` };
    const tarefa = await request(app.getHttpServer()).post('/v1/admin/content-reviews').set(admin).send({ ingestionItemId: item });
    expect(tarefa.status).toBe(201);
    const decidida = await request(app.getHttpServer()).post(`/v1/admin/content-reviews/${tarefa.body.id}/decisions`).set(admin).send({ decision: 'approved', reason: 'Cabe no lugar' });
    expect(decidida.body.decision).toBe('approved');
    expect(decidida.body.publicationId).toBeTruthy();
    const publicacao = await dados.query<{ published_at: Date | null }[]>(`SELECT published_at FROM moderation.content_publications WHERE id = $1`, [decidida.body.publicationId]);
    expect(publicacao[0].published_at).not.toBeNull();
    const decisao = await dados.query<{ decision: string }[]>(`SELECT decision::text AS decision FROM moderation.content_review_decisions WHERE task_id = $1`, [tarefa.body.id]);
    expect(decisao[0].decision).toBe('approved');
    const remocao = await request(app.getHttpServer()).post(`/v1/admin/content-publications/${decidida.body.publicationId}/removals`).set(admin).send({ requesterEmail: 'fonte@exemplo.com', reason: 'Licença' });
    expect(remocao.status).toBe(201);
    const pedido = await dados.query<{ status: string }[]>(`SELECT status FROM moderation.content_removal_requests WHERE id = $1`, [remocao.body.id]);
    expect(pedido[0].status).toBe('resolved');
    const itemLido = await dados.query<{ status: string }[]>(`SELECT status::text AS status FROM ingestion.ingestion_items WHERE id = $1`, [item]);
    expect(itemLido[0].status).toBe('removed');
  });
});

async function entrar(app: INestApplication, enviar: ReturnType<typeof vi.fn>): Promise<{ access: string; userId: string }> {
  const email = `comunidade-${randomUUID()}@exemplo.com`;
  expect((await request(app.getHttpServer()).post('/v1/auth/sign-up').send({ nome: 'Pessoa E2E', usuario: email.split('@')[0].replace(/[^a-zA-Z0-9._$#&-]+/g, '').slice(0, 60) || 'viajante', email, senha: 'umaSenhaForte123', aceitouTermos: true })).status).toBe(202);
  const codigo = enviar.mock.calls.at(-1)?.[0].codigo as string;
  expect((await request(app.getHttpServer()).post('/v1/auth/confirm').send({ email, codigo })).status).toBe(200);
  const login = await request(app.getHttpServer()).post('/v1/auth/sign-in').send({ email, senha: 'umaSenhaForte123' });
  const dados = app.get(DataSource);
  const usuarios = await dados.query<{ id: string }[]>(`SELECT id FROM identity.users WHERE email = $1`, [email]);
  return { access: login.body.accessToken as string, userId: usuarios[0].id };
}

async function lugar(dados: DataSource): Promise<string> {
  const id = randomUUID();
  const marca = id.slice(0, 8);
  const pais = randomUUID();
  const cidade = randomUUID();
  await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [pais, `Pais ${marca}`]);
  await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidade, pais, `Cidade ${marca}`]);
  await dados.query(`INSERT INTO catalog.places (id, city_id, slug, name) VALUES ($1, $2, $3, $4)`, [id, cidade, `lugar-${marca}`, `Lugar ${marca}`]);
  return id;
}

/** Insere lugar com UUID v5 determinístico (ids do seed do catálogo). */
async function lugarV5(dados: DataSource, nome: string): Promise<string> {
  return (await lugarV5ComCidade(dados, nome)).id;
}

async function lugarV5ComCidade(
  dados: DataSource,
  nome: string,
): Promise<{ id: string; cityId: string; cityName: string }> {
  const { createHash } = await import('node:crypto');
  const h = createHash('sha1').update(`mayahtrip:google_places:${nome}`).digest();
  h[6] = (h[6] & 0x0f) | 0x50;
  h[8] = (h[8] & 0x3f) | 0x80;
  const hex = h.subarray(0, 16).toString('hex');
  const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  const marca = id.slice(0, 8);
  const pais = randomUUID();
  const cidade = randomUUID();
  const cityName = `Cidade ${marca}`;
  await dados.query(`INSERT INTO geography.countries (id, name) VALUES ($1, $2)`, [pais, `Pais ${marca}`]);
  await dados.query(`INSERT INTO geography.cities (id, country_id, name) VALUES ($1, $2, $3)`, [cidade, pais, cityName]);
  await dados.query(
    `INSERT INTO catalog.places (id, city_id, slug, name, status) VALUES ($1, $2, $3, $4, 'active')
     ON CONFLICT (id) DO UPDATE SET city_id = EXCLUDED.city_id, name = EXCLUDED.name, status = 'active'`,
    [id, cidade, `lugar-${marca}`, nome],
  );
  return { id, cityId: cidade, cityName };
}

function avaliar(app: INestApplication, access: string, placeId: string, rating: string, reviewText: string) {
  return request(app.getHttpServer())
    .post(`/v1/places/${placeId}/reviews`)
    .set({ Authorization: `Bearer ${access}` })
    .field('rating', rating)
    .field('reviewText', reviewText)
    .field('width', '1')
    .field('height', '1')
    .attach('arquivos', PNG, { filename: 'avaliacao.png', contentType: 'image/png' });
}

function auth(pessoa: { access: string }): { Authorization: string } {
  return { Authorization: `Bearer ${pessoa.access}` };
}

async function criarAdmin(dados: DataSource): Promise<{ email: string; senha: string }> {
  const email = `mod-${randomUUID()}@exemplo.com`;
  const senha = 'painel-teste-1';
  await dados.query(`INSERT INTO admin.admin_users (name, email, password_hash) VALUES ('Operador', $1, $2)`, [email, await hash(senha, { type: argon2id })]);
  return { email, senha };
}
