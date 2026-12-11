import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { arquivosDeMigration } from './config/arquivos-de-migration';

config();

/**
 * Fonte de dados usada só pelo CLI do TypeORM (migration:generate/run),
 * fora do contexto do Nest. `db-use-migrations` (nestjs-best-practices):
 * `synchronize` sempre falso aqui.
 */
export const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: ['src/modules/**/infrastructure/persistence/entities/*.entity.ts'],
  // KAN-190: lista sem *.spec.ts / *.test.ts (o glob do TypeORM não aceita negação).
  migrations: arquivosDeMigration(),
  synchronize: false,
  // Permite `transaction = false` em migrations (ex.: ALTER TYPE … ADD VALUE).
  migrationsTransactionMode: 'each',
});
