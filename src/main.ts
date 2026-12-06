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
  // Só cria pasta local quando NÃO há GCS (UPLOADS_DIR preenchido forçava local e escondia o bucket).
  const bucket = (process.env.GCS_BUCKET || process.env.GCS_BUCKET_PLACES || '').trim();
  const temGcs = Boolean(bucket && ((process.env.GCS_KEY_FILE ?? '').trim() || (process.env.GCS_PROJECT_ID ?? '').trim()));
  if (!temGcs) {
    const uploads = (process.env.UPLOADS_DIR ?? '').trim() || resolve(process.cwd(), 'uploads');
    await mkdir(uploads, { recursive: true });
    if (!(process.env.UPLOADS_DIR ?? '').trim()) {
      process.env.UPLOADS_DIR = uploads;
    }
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
