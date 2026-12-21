import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { AvatarInvalidoError, CapaPadraoInvalidaError, PerfilAusenteError, PerfilUseCase } from '../../../application/use-cases/perfil.use-case';
import { PerfilInvalidoError } from '../../../domain/perfil';
import { UsernameEmUsoError } from '../../../domain/ports/perfil-repositorio.port';
import { AccessTokenGuard, AccessTokenOpcionalGuard } from '../guards/access-token.guard';
import { MeuPerfilController, PerfilPublicoController } from './perfil.controller';

const IMG = Buffer.from('img-bytes');

describe('controllers de perfil (HTTP)', () => {
  const perfil = {
    meu: vi.fn(), editar: vi.fn(), definirAvatar: vi.fn(), lerAvatar: vi.fn(), listarCapasPadrao: vi.fn(), definirCapa: vi.fn(),
    escolherCapaPadrao: vi.fn(), lerCapa: vi.fn(), lerCapaPadrao: vi.fn(), publicar: vi.fn(),
  };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(perfil)) mock.mockReset();
    app = await montarApp({
      controllers: [MeuPerfilController, PerfilPublicoController],
      providers: [{ provide: PerfilUseCase, useValue: perfil }],
      guards: [AccessTokenGuard, AccessTokenOpcionalGuard],
    });
  });
  afterEach(() => app.close());

  describe('meu perfil', () => {
    it('lê o perfil da conta logada', async () => {
      perfil.meu.mockResolvedValue({ usuario: 'ana' });
      expect((await http().get('/v1/me/profile')).body).toEqual({ usuario: 'ana' });
      expect(perfil.meu).toHaveBeenCalledWith(CONTA_DE_TESTE);
    });

    it('edita traduzindo os nomes do app e a visibilidade para o domínio', async () => {
      perfil.editar.mockResolvedValue({ usuario: 'ana' });
      await http().patch('/v1/me/profile').send({ nome: 'Ana', usuario: 'ana', cidade: 'SP', link: 'https://a', bio: 'oi', visibilidade: 'privado' });
      expect(perfil.editar).toHaveBeenCalledWith(CONTA_DE_TESTE, { displayName: 'Ana', username: 'ana', homeCity: 'SP', websiteUrl: 'https://a', bio: 'oi', visibility: 'private' });
      await http().patch('/v1/me/profile').send({ visibilidade: 'publico' });
      expect(perfil.editar.mock.lastCall![1].visibility).toBe('public');
      await http().patch('/v1/me/profile').send({});
      expect(perfil.editar.mock.lastCall![1].visibility).toBeUndefined();
      expect((await http().patch('/v1/me/profile').send({ visibilidade: 'amigos' })).status).toBe(400);
    });

    it.each([
      [new UsernameEmUsoError(), 409, 'en', 'This username is already in use.'],
      [new PerfilInvalidoError('bio'), 400, 'es', 'La bio puede tener como máximo 150 caracteres.'],
      [new PerfilInvalidoError('nome'), 400, undefined, 'O nome pode ter no máximo 120 caracteres.'],
      [new PerfilAusenteError(), 404, 'pt-BR', 'Perfil não encontrado.'],
      [new AvatarInvalidoError('tamanho'), 400, 'en', 'The image can be at most 10 MB.'],
      [new AvatarInvalidoError('tipo'), 400, 'en', 'Send a JPG, PNG or WebP image.'],
      [new CapaPadraoInvalidaError(), 400, 'pt-BR', 'Envie uma imagem JPG, PNG ou WebP.'],
    ])('erro de domínio %o vira HTTP %i traduzido', async (erro, status, idioma, texto) => {
      perfil.editar.mockRejectedValue(erro);
      const res = await http().patch(`/v1/me/profile${idioma ? `?idioma=${idioma}` : ''}`).send({ nome: 'x' });
      expect([res.status, res.body.message]).toEqual([status, texto]);
    });

    it('idioma desconhecido cai em português e erro inesperado é 500', async () => {
      perfil.editar.mockRejectedValueOnce(new UsernameEmUsoError());
      expect((await http().patch('/v1/me/profile?idioma=fr').send({ nome: 'x' })).body.message).toBe('Esse usuário já está em uso.');
      perfil.meu.mockRejectedValueOnce(new Error('banco'));
      expect((await http().get('/v1/me/profile')).status).toBe(500);
    });

    describe.each([
      ['avatar', 'avatar', 'definirAvatar', 'lerAvatar'],
      ['capa', 'cover', 'definirCapa', 'lerCapa'],
    ])('%s', (_nome, rota, definir, ler) => {
      const definirMock = () => (perfil as Record<string, ReturnType<typeof vi.fn>>)[definir];
      const lerMock = () => (perfil as Record<string, ReturnType<typeof vi.fn>>)[ler];

      it('recebe a imagem e confirma no idioma pedido', async () => {
        const res = await http().post(`/v1/me/profile/${rota}?idioma=en`).attach('arquivo', IMG, { filename: 'a.png', contentType: 'image/png' });
        expect(res.body).toEqual({ mensagem: 'Photo updated.' });
        expect(definirMock()).toHaveBeenCalledWith(CONTA_DE_TESTE, IMG, 'image/png');
      });

      it.each([
        ['image/jpg', 'a.jpg', 'image/jpeg'],
        ['application/octet-stream', 'a.PNG', 'image/png'],
        ['application/octet-stream', 'a.webp', 'image/webp'],
        ['application/octet-stream', 'a.jpeg', 'image/jpeg'],
        ['application/octet-stream', 'a.bin', 'image/jpeg'],
      ])('mime enviado %s (%s) vira %s', async (mimeEnviado, nome, esperado) => {
        await http().post(`/v1/me/profile/${rota}`).attach('arquivo', IMG, { filename: nome, contentType: mimeEnviado });
        expect(definirMock().mock.lastCall![2]).toBe(esperado);
      });

      it('sem arquivo é 400 e nada é gravado', async () => {
        const res = await http().post(`/v1/me/profile/${rota}`);
        expect([res.status, res.body.message]).toEqual([400, 'Envie uma imagem JPG, PNG ou WebP.']);
        expect(definirMock()).not.toHaveBeenCalled();
      });

      it('baixa a própria imagem com o mime guardado', async () => {
        perfil.meu.mockResolvedValue({ usuario: 'ana' });
        lerMock().mockResolvedValue({ bytes: IMG, mime: 'image/webp' });
        const res = await http().get(`/v1/me/profile/${rota}`);
        expect(res.headers['content-type']).toContain('image/webp');
        expect(res.body).toEqual(IMG);
        expect(lerMock()).toHaveBeenCalledWith('ana', CONTA_DE_TESTE);
      });
    });

    it('lista as capas padrão e escolhe uma', async () => {
      perfil.listarCapasPadrao.mockReturnValue([{ id: 'c1' }]);
      expect((await http().get('/v1/me/profile/covers/defaults')).body).toEqual({ capas: [{ id: 'c1' }] });
      const res = await http().post('/v1/me/profile/cover/default').send({ id: 'c1' });
      expect(res.body.mensagem).toBe('Foto atualizada.');
      expect(perfil.escolherCapaPadrao).toHaveBeenCalledWith(CONTA_DE_TESTE, 'c1');
      expect((await http().post('/v1/me/profile/cover/default').send({})).status).toBe(400);
    });
  });

  describe('perfil público', () => {
    it('lê o perfil por usuário informando quem olha (anônimo quando sem token)', async () => {
      perfil.publicar.mockResolvedValue({ usuario: 'ana' });
      expect((await http().get('/v1/profiles/ana')).body).toEqual({ usuario: 'ana' });
      expect(perfil.publicar).toHaveBeenCalledWith('ana', CONTA_DE_TESTE);
    });

    it('perfil inexistente é 404 traduzido', async () => {
      perfil.publicar.mockRejectedValue(new PerfilAusenteError());
      const res = await http().get('/v1/profiles/ninguem?idioma=es');
      expect([res.status, res.body.message]).toEqual([404, 'Perfil no encontrado.']);
    });

    it('serve avatar e capa de terceiros respeitando a visibilidade decidida pelo use case', async () => {
      perfil.lerAvatar.mockResolvedValue({ bytes: IMG, mime: 'image/png' });
      perfil.lerCapa.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      expect((await http().get('/v1/profiles/ana/avatar')).headers['content-type']).toContain('image/png');
      expect(perfil.lerAvatar).toHaveBeenCalledWith('ana', CONTA_DE_TESTE);
      expect((await http().get('/v1/profiles/ana/cover')).headers['content-type']).toContain('image/jpeg');
      expect(perfil.lerCapa).toHaveBeenCalledWith('ana', CONTA_DE_TESTE);
      perfil.lerCapa.mockRejectedValue(new PerfilAusenteError());
      expect((await http().get('/v1/profiles/ana/cover')).status).toBe(404);
    });

    it('lista e serve as capas padrão', async () => {
      perfil.listarCapasPadrao.mockReturnValue([{ id: 'c1' }]);
      expect((await http().get('/v1/profiles/covers/defaults')).body).toEqual({ capas: [{ id: 'c1' }] });
      perfil.lerCapaPadrao.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      const res = await http().get('/v1/profiles/covers/defaults/c1');
      expect(res.headers['content-type']).toContain('image/jpeg');
      expect(perfil.lerCapaPadrao).toHaveBeenCalledWith('c1');
      perfil.lerCapaPadrao.mockRejectedValue(new CapaPadraoInvalidaError());
      expect((await http().get('/v1/profiles/covers/defaults/x')).status).toBe(400);
    });
  });

  describe('KAN-280: Cache-Control nas imagens de perfil e capas', () => {
    it('envia private, max-age=300 em /me/profile/avatar, /me/profile/cover e /profiles/:u/avatar', async () => {
      perfil.meu.mockResolvedValue({ usuario: 'ana' });
      perfil.lerAvatar.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      perfil.lerCapa.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      perfil.lerCapaPadrao.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      const r1 = await http().get('/v1/me/profile/avatar');
      const r2 = await http().get('/v1/me/profile/cover');
      const r3 = await http().get('/v1/profiles/ana/avatar');
      const r4 = await http().get('/v1/profiles/covers/defaults/roma');
      expect(r1.headers['cache-control']).toBe('private, max-age=300');
      expect(r2.headers['cache-control']).toBe('private, max-age=300');
      expect(r3.headers['cache-control']).toBe('private, max-age=300');
      expect(r4.headers['cache-control']).toBe('public, max-age=3600');
    });

    it('envia ETag forte e responde 304 Not Modified quando If-None-Match coincide (AC-O8)', async () => {
      perfil.meu.mockResolvedValue({ usuario: 'ana' });
      perfil.lerAvatar.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      perfil.lerCapa.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });
      perfil.lerCapaPadrao.mockResolvedValue({ bytes: IMG, mime: 'image/jpeg' });

      for (const rota of [
        '/v1/me/profile/avatar',
        '/v1/me/profile/cover',
        '/v1/profiles/ana/avatar',
        '/v1/profiles/ana/cover',
        '/v1/profiles/covers/defaults/roma',
      ]) {
        const ok = await http().get(rota);
        expect(ok.status).toBe(200);
        expect(ok.headers['etag']).toMatch(/^"[a-f0-9]{64}"$/);
        const revalidado = await http().get(rota).set('If-None-Match', ok.headers['etag'] as string);
        expect(revalidado.status).toBe(304);
        expect(revalidado.headers['etag']).toBe(ok.headers['etag']);
        expect(revalidado.headers['cache-control']).toBeDefined();
      }
    });
  });
});
