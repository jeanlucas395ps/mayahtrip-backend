import { globSync } from 'node:fs';

/** Padrão das pastas de migrations (TypeORM CLI / scripts/run-migrations.ts). */
export const PADRAO_MIGRATIONS = 'src/modules/**/infrastructure/persistence/migrations/*.ts';

/** Testes nunca podem ser carregados como migration (KAN-190: o runner quebrava). */
export function ehArquivoDeTeste(caminho: string): boolean {
  return /\.(spec|test)\.ts$/.test(caminho);
}

/**
 * Lista explícita de migrations, sem *.spec.ts / *.test.ts.
 * O glob do TypeORM não suporta negação, por isso a lista é resolvida aqui.
 */
export function arquivosDeMigration(
  cwd: string = process.cwd(),
  listar: (padrao: string, opcoes: { cwd: string }) => string[] = globSync,
): string[] {
  return listar(PADRAO_MIGRATIONS, { cwd })
    .filter((caminho) => !ehArquivoDeTeste(caminho))
    .sort();
}
