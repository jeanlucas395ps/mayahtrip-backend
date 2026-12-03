import 'reflect-metadata';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { montarDocumentacao } from './common/docs/documentacao';
import { prepararAplicacao } from './common/http/preparar-aplicacao';
import { createLogger } from './common/logging/winston.factory';

async function bootstrap(): Promise<void> {
  // KAN-185: pasta de uploads no arranque (evita ENOENT/EACCES opacos no HML).
  const uploads = (process.env.UPLOADS_DIR ?? '').trim() || resolve(process.cwd(), 'uploads');
  await mkdir(uploads, { recursive: true });
  if (!(process.env.UPLOADS_DIR ?? '').trim()) {
    process.env.UPLOADS_DIR = uploads;
  }

  const app = await NestFactory.create(AppModule, {
    logger: createLogger(process.env.NODE_ENV ?? 'development'),
  });

  prepararAplicacao(app);
  // O Apache local é o único proxy. Com isto, req.ip é o cliente e o
  // scrape do Prometheus em 127.0.0.1 continua a ser loopback.
  app.getHttpAdapter().getInstance().set('trust proxy', 'loopback');

  const config = app.get(ConfigService);
  const port = config.get<number>('app.port', 3000);

  montarDocumentacao(app);
  await app.listen(port);
}

bootstrap();
