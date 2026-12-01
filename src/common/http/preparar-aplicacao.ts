import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';

/** Versão atual da API de produto. ADR 0003 e `.specs/051-versao-da-api.md`. */
export const VERSAO_API = '1';
export const VERSAO_URI = `v${VERSAO_API}`;

export function prepararAplicacao(app: INestApplication): void {
  // Rota de produto sem versão explícita entra em /v1. Uma rota futura
  // só sai da v1 quando declarar outra versão.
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

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
}

/**
 * Preferência: `CORS_ALLOWED_ORIGINS` (vírgula).
 * Fallback legado: `PANEL_ORIGIN`.
 * `*` libera qualquer origem só em development e test.
 * Em production, `*` impede o boot.
 * Em development/test sem config: libera origens locais comuns (painel, Flutter web).
 */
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
