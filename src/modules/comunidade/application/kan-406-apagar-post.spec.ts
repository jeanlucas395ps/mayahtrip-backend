import { INestApplication, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../testing/app-http';
import { AccessTokenGuard, AccessTokenOpcionalGuard } from '../../identidade/interface/http/guards/access-token.guard';
import { ComunidadePgRepositorio } from '../infrastructure/persistence/comunidade-pg.repositorio';
import { ComunidadeController } from '../interface/http/comunidade.controller';
import { ComunidadeUseCase } from './comunidade.use-case';

const GUARDS = [AccessTokenGuard, AccessTokenOpcionalGuard];

describe('KAN-406 DELETE /v1/posts/:id (ownership, cascade e integridade)', () => {
  describe('HTTP controller (401/403/404/204)', () => {
    const comunidade = { apagar: vi.fn() };
    let app: INestApplication;

    beforeEach(async () => {
      comunidade.apagar.mockReset();
      app = await montarApp({
        controllers: [ComunidadeController],
        providers: [{ provide: ComunidadeUseCase, useValue: comunidade }],
        guards: GUARDS,
      });
    });

    afterEach(async () => {
      await app.close();
    });

    it('AC-O1: autor apaga próprio post -> HTTP 204', async () => {
      comunidade.apagar.mockResolvedValue('ok');
      const res = await request(app.getHttpServer()).delete('/v1/posts/post-1');
      expect(res.status).toBe(204);
      expect(comunidade.apagar).toHaveBeenCalledWith(CONTA_DE_TESTE, 'post-1');
    });

    it('AC-O3: outro usuário tentando apagar post de terceiro -> HTTP 403 Forbidden', async () => {
      comunidade.apagar.mockResolvedValue('autor');
      const res = await request(app.getHttpServer()).delete('/v1/posts/post-do-outro');
      expect(res.status).toBe(403);
      expect(res.body.message).toContain('autor');
    });

    it('AC-O4: post inexistente ou já apagado -> HTTP 404 Not Found', async () => {
      comunidade.apagar.mockResolvedValue('ausente');
      const res = await request(app.getHttpServer()).delete('/v1/posts/post-sumiu');
      expect(res.status).toBe(404);
    });

    it('chamada sem autenticação é protegida por AccessTokenGuard (401)', async () => {
      const mod = await Test.createTestingModule({
        controllers: [ComunidadeController],
        providers: [{ provide: ComunidadeUseCase, useValue: comunidade }],
      })
        .overrideGuard(AccessTokenGuard)
        .useValue({ canActivate: () => { throw new UnauthorizedException('Token ausente'); } })
        .overrideGuard(AccessTokenOpcionalGuard)
        .useValue({ canActivate: () => true })
        .compile();
      const semAuth = mod.createNestApplication();
      semAuth.setGlobalPrefix('v1');
      await semAuth.init();
      const res = await request(semAuth.getHttpServer()).delete('/v1/posts/post-1');
      expect(res.status).toBe(401);
      await semAuth.close();
    });
  });

  describe('ComunidadePgRepositorio.apagar (transação e limpeza de dependências)', () => {
    it('valida ownership e limpa posts, reviews, comments, post_likes e saved_posts na transação', async () => {
      const txQueries: string[] = [];
      const tx = {
        query: vi.fn().mockImplementation(async (sql: string) => {
          txQueries.push(sql);
          return [];
        }),
      };
      const dados = {
        query: vi.fn().mockResolvedValue([{ user_id: 'autor-1' }]),
        transaction: vi.fn().mockImplementation(async (fn: (t: typeof tx) => Promise<void>) => fn(tx)),
      };
      const repo = new ComunidadePgRepositorio(dados as never);
      expect(await repo.apagar('autor-1', 'post-99')).toBe('ok');
      expect(txQueries.some((q) => q.includes('UPDATE community.posts') && q.includes('deleted_at'))).toBe(true);
      expect(txQueries.some((q) => q.includes('UPDATE community.place_reviews'))).toBe(true);
      expect(txQueries.some((q) => q.includes('UPDATE community.comments'))).toBe(true);
      expect(txQueries.some((q) => q.includes('DELETE FROM community.post_likes'))).toBe(true);
      expect(txQueries.some((q) => q.includes('DELETE FROM community.saved_posts'))).toBe(true);
    });

    it('retorna autor (403) quando user_id difere e não inicia transação', async () => {
      const dados = {
        query: vi.fn().mockResolvedValue([{ user_id: 'dono-real' }]),
        transaction: vi.fn(),
      };
      const repo = new ComunidadePgRepositorio(dados as never);
      expect(await repo.apagar('invasor', 'post-99')).toBe('autor');
      expect(dados.transaction).not.toHaveBeenCalled();
    });

    it('retorna ausente (404) quando post não existe ou já foi apagado', async () => {
      const dados = {
        query: vi.fn().mockResolvedValue([]),
        transaction: vi.fn(),
      };
      const repo = new ComunidadePgRepositorio(dados as never);
      expect(await repo.apagar('autor-1', 'post-inexistente')).toBe('ausente');
      expect(dados.transaction).not.toHaveBeenCalled();
    });
  });
});
