import { globSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PADRAO_MIGRATIONS, arquivosDeMigration, ehArquivoDeTeste } from './arquivos-de-migration';

describe('arquivosDeMigration (KAN-190 retrabalho)', () => {
  it('exclui *.spec.ts e *.test.ts da lista entregue ao TypeORM', () => {
    const falsos = [
      'src/modules/a/infrastructure/persistence/migrations/2-B.ts',
      'src/modules/a/infrastructure/persistence/migrations/1-A.ts',
      'src/modules/a/infrastructure/persistence/migrations/1-A.spec.ts',
      'src/modules/a/infrastructure/persistence/migrations/1-A.test.ts',
    ];
    expect(arquivosDeMigration('/x', () => falsos)).toEqual([
      'src/modules/a/infrastructure/persistence/migrations/1-A.ts',
      'src/modules/a/infrastructure/persistence/migrations/2-B.ts',
    ]);
    expect(ehArquivoDeTeste('x.spec.ts')).toBe(true);
    expect(ehArquivoDeTeste('x.test.ts')).toBe(true);
    expect(ehArquivoDeTeste('1794852431592-JobStatsSseKan193.ts')).toBe(false);
  });

  it('no repositório real não há teste em pasta de migrations e as migrations 1589–1592 estão na lista', () => {
    const tudo = globSync(PADRAO_MIGRATIONS.replace('*.ts', '*'), { cwd: process.cwd() });
    expect(tudo.filter(ehArquivoDeTeste)).toEqual([]);
    const lista = arquivosDeMigration();
    for (const ts of ['1794852431589', '1794852431590', '1794852431591', '1794852431592']) {
      expect(lista.some((c) => c.includes(`/${ts}-`))).toBe(true);
    }
    expect(lista.every((c) => !ehArquivoDeTeste(c))).toBe(true);
  });
});

describe('exports das migrations (KAN-190 retrabalho)', () => {
  it('cada arquivo de migration só exporta a classe com timestamp (o TypeORM instancia toda função exportada)', async () => {
    const lista = arquivosDeMigration();
    expect(lista.length).toBeGreaterThan(0);
    for (const caminho of lista) {
      const modulo = (await import(/* @vite-ignore */ `../../${caminho}`)) as Record<string, unknown>;
      const funcoes = Object.entries(modulo).filter(([, v]) => typeof v === 'function');
      expect(funcoes.length, caminho).toBeGreaterThan(0);
      for (const [nome, valor] of funcoes) {
        const instancia = new (valor as new () => { name?: string; up?: unknown })();
        expect(nome, caminho).toMatch(/\d{13}$/);
        expect(typeof instancia.up, caminho).toBe('function');
        if (instancia.name) expect(instancia.name, caminho).toMatch(/\d{13}$/);
      }
    }
  });
});
