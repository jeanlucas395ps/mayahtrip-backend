import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import compression from 'compression';
import type { Request, Response, NextFunction } from 'express';
import { runWithRequestLocale } from '../i18n/locale-context';
import { middlewareCachePublico } from './cache-publico';
import { exceptionFactoryComEscopo } from './identidade-exception-factory';
import { VERSAO_API } from './versao';
export { VERSAO_API, VERSAO_URI } from './versao';

/** Limiar ≈ 1 KB: respostas menores não pagam compressão. */
const LIMIAR_COMPRESSAO_BYTES = 1024;

export function prepararAplicacao(app: INestApplication): void {
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: VERSAO_API,
  });

  const origins = origensCors();
  if (origins === true || origins.length > 0) {
    app.enableCors({
      origin: origins === true ? true : origins.length === 1 ? origins[0] : origins,
      credentials: true,
    });
  }

  const qualquer = app as unknown as { use?: (...args: unknown[]) => unknown };
  if (typeof qualquer.use === 'function') {
    qualquer.use(compression({ threshold: LIMIAR_COMPRESSAO_BYTES }));
    qualquer.use(middlewareCachePublico);
    qualquer.use((req: Request, _res: Response, next: NextFunction) => {
      runWithRequestLocale(req, next);
    });
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: exceptionFactoryComEscopo,
    }),
  );
}

export { formatarMensagensPadrao, isRotaIdentidade } from './identidade-exception-factory';

export function origensCors(): string[] | true {
  const ambiente = process.env.NODE_ENV ?? 'development';
  const bruto = (process.env.CORS_ALLOWED_ORIGINS ?? process.env.PANEL_ORIGIN ?? '').trim();
  if (bruto === '*' || bruto.toLowerCase() === 'true') {
    if (ambiente === 'production') {
      throw new Error('CORS_ALLOWED_ORIGINS não pode ser * em production.');
    }
    return true;
  }
  if (bruto) {
    return bruto
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }

  if (ambiente === 'development' || ambiente === 'test') {
    return [
      'http://127.0.0.1:4200',
      'http://localhost:4200',
      'http://127.0.0.1:8080',
      'http://localhost:8080',
      'http://127.0.0.1:4300',
      'http://localhost:4300',
      'http://127.0.0.1:5173',
      'http://localhost:5173',
    ];
  }

  return [];
}
