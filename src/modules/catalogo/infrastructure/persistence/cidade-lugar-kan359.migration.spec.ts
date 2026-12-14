import { describe, expect, it, vi } from 'vitest';
import { NOMES_CIDADE, PESO_CIDADE_RELEVANTE } from '../../domain/cidade-do-lugar';
import { CidadeLugarKan3591795800000000 } from './migrations/1795800000000-CidadeLugarKan359';

describe('migration KAN-359 (cidade do lugar + nomes localizados)', () => {
  it('faz backup antes de trocar city_id, usa o peso das relevantes e só insere traduções em falta', async () => {
    const query = vi.fn().mockResolvedValue([]);
    await new CidadeLugarKan3591795800000000().up({ query } as never);
    const sqls = query.mock.calls.map((c) => String(c[0]));
    const backup = sqls.findIndex((s) => s.includes('INSERT INTO catalog.places_city_backup_kan359'));
    const update = sqls.findIndex((s) => s.includes('UPDATE catalog.places p'));
    expect(backup).toBeGreaterThan(-1);
    expect(update).toBeGreaterThan(backup);
    expect(query.mock.calls[backup][1]).toEqual([PESO_CIDADE_RELEVANTE]);
    expect(sqls[backup]).toContain('nova.is_relevant');
    const traducoes = query.mock.calls.filter((c) => String(c[0]).includes('geographic_translations'));
    expect(traducoes).toHaveLength(Object.keys(NOMES_CIDADE).length * 2);
    expect(traducoes.every((c) => String(c[0]).includes('DO NOTHING'))).toBe(true);
    expect(traducoes.map((c) => c[1])).toContainEqual(['pt-BR', 'Roma', 'rome', 'IT']);
    expect(traducoes.map((c) => c[1])).toContainEqual(['pt-BR', 'Lisboa', 'lisbon', 'PT']);
    expect(sqls.some((s) => /DELETE|DROP/.test(s))).toBe(false);
  });

  it('down devolve o city_id antigo e apaga só as traduções inseridas', async () => {
    const query = vi.fn().mockResolvedValue([]);
    await new CidadeLugarKan3591795800000000().down({ query } as never);
    const sqls = query.mock.calls.map((c) => String(c[0])).join('\n');
    expect(sqls).toContain('SET city_id = b.old_city_id');
    expect(sqls).toContain('USING catalog.city_translations_kan359');
  });
});
