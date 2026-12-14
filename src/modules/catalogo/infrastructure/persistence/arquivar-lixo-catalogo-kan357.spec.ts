import { describe, expect, it } from 'vitest';
import { ArquivarLixoCatalogoKan3571795600000000, NOMES_LIXO_KAN357 } from './migrations/1795600000000-ArquivarLixoCatalogoKan357';

function runnerFake(totalAtivos = 3) {
  const chamadas: { sql: string; params?: unknown[] }[] = [];
  return {
    chamadas,
    query: async (sql: string, params?: unknown[]) => {
      chamadas.push({ sql, params });
      if (/count\(\*\)/i.test(sql)) return [{ total: totalAtivos }];
      return [];
    },
  };
}

describe('KAN-357 migration: arquivar lixo do catálogo', () => {
  it('lista exatamente os 5 nomes do ticket (minúsculas, sem espaços nas pontas)', () => {
    expect([...NOMES_LIXO_KAN357].sort()).toEqual(
      [
        'marcelo eduardo da igreja',
        'meu estabelecimento',
        'palestrante cristão',
        'presença grego especial',
        'sococo da ema',
      ].sort(),
    );
    for (const n of NOMES_LIXO_KAN357) expect(n).toBe(n.trim().toLowerCase());
  });

  it('faz backup antes de arquivar, por nome exato (sem LIKE), e só os ativos', async () => {
    const r = runnerFake();
    await new ArquivarLixoCatalogoKan3571795600000000().up(r as never);
    const sqls = r.chamadas.map((c) => c.sql);
    const iBackup = sqls.findIndex((s) => /INSERT INTO catalog\.places_backup_kan357/.test(s));
    const iUpdate = sqls.findIndex((s) => /UPDATE catalog\.places\s+SET status = 'archived'/.test(s));
    expect(sqls.some((s) => /CREATE TABLE IF NOT EXISTS catalog\.places_backup_kan357/.test(s))).toBe(true);
    expect(iBackup).toBeGreaterThanOrEqual(0);
    expect(iUpdate).toBeGreaterThan(iBackup);
    for (const s of sqls) expect(s).not.toMatch(/\bI?LIKE\b/i);
    const upd = r.chamadas[iUpdate];
    expect(upd.sql).toMatch(/lower\(trim\(name\)\) = ANY\(\$1::text\[\]\)/);
    expect(upd.sql).toMatch(/status = 'active'/);
    expect(upd.params).toEqual([NOMES_LIXO_KAN357]);
    expect(r.chamadas[iBackup].params).toEqual([NOMES_LIXO_KAN357]);
  });

  it('down restaura o status a partir do backup e apaga a tabela de backup', async () => {
    const r = runnerFake();
    await new ArquivarLixoCatalogoKan3571795600000000().down(r as never);
    const sqls = r.chamadas.map((c) => c.sql).join('\n');
    expect(sqls).toMatch(/FROM catalog\.places_backup_kan357 b/);
    expect(sqls).toMatch(/DROP TABLE IF EXISTS catalog\.places_backup_kan357/);
  });
});
