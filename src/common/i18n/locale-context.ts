import { AsyncLocalStorage } from 'node:async_hooks';
import type { Request } from 'express';
import { Idioma, LocaleOficial } from '../../modules/identidade/domain/value-objects/idioma.vo';

type Store = {
  locale: LocaleOficial;
  path: string;
};

const storage = new AsyncLocalStorage<Store>();

export function runWithRequestLocale(req: Request, fn: () => void): void {
  const locale = resolveLocale(req);
  const path = req.originalUrl ?? req.url ?? '';
  storage.run({ locale, path }, fn);
}

export function currentLocale(): LocaleOficial {
  return storage.getStore()?.locale ?? Idioma.padrao().valor;
}

export function currentPath(): string {
  return storage.getStore()?.path ?? '';
}

export function resolveLocale(req: Request): LocaleOficial {
  // Prefer explicit idioma in query/body if available
  const fromQuery = ((req.query?.idioma as string | undefined) ?? '').trim();
  if (fromQuery) {
    try {
      return new Idioma(fromQuery).valor;
    } catch {
      // ignore invalid; fall back to Accept-Language
    }
  }
  const fromBody = (typeof req.body === 'object' && req.body && 'idioma' in req.body ? String((req.body as Record<string, unknown>).idioma ?? '') : '').trim();
  if (fromBody) {
    try {
      return new Idioma(fromBody).valor;
    } catch {
      // ignore invalid
    }
  }
  // Accept-Language negotiation: pick the first supported
  const header = (req.headers['accept-language'] as string | undefined) ?? '';
  const partes = header.split(',').map((p) => p.split(';')[0]?.trim()).filter(Boolean);
  for (const bruto of partes) {
    try {
      return new Idioma(bruto).valor;
    } catch {
      // try next
    }
  }
  return Idioma.padrao().valor;
}

