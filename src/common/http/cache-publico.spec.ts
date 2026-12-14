import { describe, expect, it, vi } from 'vitest';
import {
  CACHE_CAPA_PUBLICA,
  CACHE_JSON_PUBLICO,
  CACHE_PERSONALIZADO,
  CACHE_PRIVADO,
  middlewareCachePublico,
} from './cache-publico';

function req(method: string, url: string) {
  return { method, originalUrl: url, url } as never;
}

function res() {
  return { setHeader: vi.fn(), vary: vi.fn() };
}

describe('middlewareCachePublico (KAN-137)', () => {
  it('marca JSON público de geografia e catálogo', () => {
    for (const url of [
      '/v1/geography/countries',
      '/v1/geography/cities?q=lisb',
      '/v1/geography/destinations?q=rom',
      '/v1/catalog/places?q=museu',
      '/v1/catalog/places/abc',
    ]) {
      const r = res();
      const next = vi.fn();
      middlewareCachePublico(req('GET', url), r as never, next);
      expect(r.setHeader, url).toHaveBeenCalledWith('Cache-Control', CACHE_JSON_PUBLICO);
      expect(next).toHaveBeenCalledOnce();
    }
  });

  it('marca capas públicas com max-age ≥ 86400', () => {
    for (const url of [
      '/v1/geography/cities/c1/cover',
      '/v1/geography/countries/p1/cover',
      '/v1/catalog/places/l1/cover',
    ]) {
      const r = res();
      middlewareCachePublico(req('GET', url), r as never, vi.fn());
      expect(r.setHeader).toHaveBeenCalledWith('Cache-Control', CACHE_CAPA_PUBLICA);
      expect(CACHE_CAPA_PUBLICA).toMatch(/max-age=86400/);
    }
  });

  it('nunca põe public em rotas autenticadas', () => {
    for (const url of ['/v1/trips', '/v1/trips/x', '/v1/me/profile', '/v1/me/profile/avatar']) {
      const r = res();
      middlewareCachePublico(req('GET', url), r as never, vi.fn());
      expect(r.setHeader).toHaveBeenCalledWith('Cache-Control', CACHE_PRIVADO);
      expect(CACHE_PRIVADO).not.toMatch(/public/);
    }
  });

  it('ignora métodos que não são GET', () => {
    const r = res();
    middlewareCachePublico(req('POST', '/v1/geography/countries'), r as never, vi.fn());
    expect(r.setHeader).not.toHaveBeenCalled();
  });

  describe('KAN-358: detalhe do lugar muda com a conta (isSaved)', () => {
    const comToken = (url: string) =>
      ({ method: 'GET', originalUrl: url, url, headers: { authorization: 'Bearer t' } }) as never;

    it('com Authorization o detalhe é private, no-store (o navegador não reaproveita o isSaved antigo)', () => {
      for (const url of ['/v1/catalog/places/l1', '/v1/catalog/places/l1?idioma=pt-BR&refresh=true']) {
        const r = res();
        middlewareCachePublico(comToken(url), r as never, vi.fn());
        expect(r.setHeader, url).toHaveBeenCalledWith('Cache-Control', CACHE_PERSONALIZADO);
        expect(CACHE_PERSONALIZADO).not.toMatch(/public|max-age/);
      }
    });

    it('sem Authorization a cópia pública continua, mas com Vary: Authorization', () => {
      const r = res();
      middlewareCachePublico(req('GET', '/v1/catalog/places/l1'), r as never, vi.fn());
      expect(r.setHeader).toHaveBeenCalledWith('Cache-Control', CACHE_JSON_PUBLICO);
      expect(r.vary).toHaveBeenCalledWith('Authorization');
    });

    it('sem res.vary cai para setHeader Vary', () => {
      const r = { setHeader: vi.fn() };
      middlewareCachePublico(req('GET', '/v1/catalog/places/l1'), r as never, vi.fn());
      expect(r.setHeader).toHaveBeenCalledWith('Vary', 'Authorization');
    });

    it('capas continuam com cache longo mesmo com Authorization (bytes iguais para todos)', () => {
      const r = res();
      middlewareCachePublico(comToken('/v1/catalog/places/l1/cover'), r as never, vi.fn());
      expect(r.setHeader).toHaveBeenCalledWith('Cache-Control', CACHE_CAPA_PUBLICA);
    });
  });
});
