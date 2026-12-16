import type { Request, Response, NextFunction } from 'express';

/** JSON público estável: geografia e catálogo. */
export const CACHE_JSON_PUBLICO = 'public, max-age=300, stale-while-revalidate=600';

/** Capas (JPEG/etc.): cache longo + revalidação. */
export const CACHE_CAPA_PUBLICA = 'public, max-age=86400, stale-while-revalidate=604800';

/** Rotas autenticadas: nunca cache partilhável. */
export const CACHE_PRIVADO = 'no-store';

/**
 * KAN-358: o detalhe do lugar muda com a conta (`isSaved`). Com Authorization a
 * resposta é pessoal e nunca pode ser guardada nem reaproveitada.
 */
export const CACHE_PERSONALIZADO = 'private, no-store';

/**
 * Cache-Control só para GET públicos de geografia/catálogo/capas;
 * rotas autenticadas tipadas (`/trips`, `/me`) recebem no-store.
 */
export function middlewareCachePublico(req: Request, res: Response, next: NextFunction): void {
  if (req.method !== 'GET') {
    next();
    return;
  }

  const caminho = caminhoSemQuery(req);
  if (ehRotaPrivada(caminho)) {
    res.setHeader('Cache-Control', CACHE_PRIVADO);
    next();
    return;
  }

  if (ehCapaPublica(caminho)) {
    res.setHeader('Cache-Control', CACHE_CAPA_PUBLICA);
    next();
    return;
  }

  if (ehJsonPublico(caminho)) {
    // A cópia pública não pode ser servida a quem pede com Authorization (e vice-versa).
    marcarVaryAuthorization(res);
    const autenticado = Boolean(req.headers?.authorization);
    res.setHeader('Cache-Control', autenticado ? CACHE_PERSONALIZADO : CACHE_JSON_PUBLICO);
  }

  next();
}

function marcarVaryAuthorization(res: Response): void {
  if (typeof res.vary === 'function') {
    res.vary('Authorization');
    return;
  }
  res.setHeader('Vary', 'Authorization');
}

function caminhoSemQuery(req: Request): string {
  const bruto = req.originalUrl || req.url || '';
  const semQuery = bruto.split('?', 1)[0] ?? '';
  return semQuery.replace(/\/+$/, '') || '/';
}

function ehRotaPrivada(caminho: string): boolean {
  return (
    caminho === '/v1/trips' ||
    caminho.startsWith('/v1/trips/') ||
    caminho === '/v1/me' ||
    caminho.startsWith('/v1/me/')
  );
}

function ehCapaPublica(caminho: string): boolean {
  return (
    /^\/v1\/geography\/cities\/[^/]+\/cover$/.test(caminho) ||
    /^\/v1\/geography\/countries\/[^/]+\/cover$/.test(caminho) ||
    /^\/v1\/catalog\/places\/[^/]+\/cover$/.test(caminho)
  );
}

function ehJsonPublico(caminho: string): boolean {
  return (
    caminho === '/v1/geography' ||
    caminho.startsWith('/v1/geography/') ||
    caminho === '/v1/catalog/places' ||
    caminho.startsWith('/v1/catalog/places/')
  );
}
