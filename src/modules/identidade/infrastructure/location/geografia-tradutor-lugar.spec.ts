import { describe, expect, it, vi } from 'vitest';
import { GeografiaTradutorDeLugar } from './geografia-tradutor-lugar';

function comRotas(pais: unknown[], cidade: unknown[]) {
  const query = vi.fn(async (sql: string) => (sql.includes('FROM geography.cities') ? cidade : pais));
  return { tradutor: new GeografiaTradutorDeLugar({ query } as never), query };
}

describe('GeografiaTradutorDeLugar (KAN-166)', () => {
  it('traduz cidade (procurada pelo nome em inglês dentro do país) e país', async () => {
    const { tradutor, query } = comRotas([{ nome: 'Portugal' }], [{ nome: 'Lisboa' }]);
    const r = await tradutor.traduzir({ cidade: 'Lisbon', paisCodigo: 'pt', paisNome: 'Portugal' }, 'pt-BR');
    expect(r).toEqual({ cidade: 'Lisboa', pais: 'Portugal' });
    const sqlCidade = query.mock.calls.find((c) => String(c[0]).includes('FROM geography.cities'));
    expect(sqlCidade?.[1]).toEqual(['PT', 'Lisbon', 'pt-BR']);
    expect(String(sqlCidade?.[0])).toContain('geographic_translations');
  });

  it('sem correspondência ou tradução devolve o nome original', async () => {
    const { tradutor } = comRotas([], []);
    expect(await tradutor.traduzir({ cidade: 'Moscavide', paisCodigo: 'PT', paisNome: 'Portugal' }, 'es')).toEqual({
      cidade: 'Moscavide',
      pais: 'Portugal',
    });
  });

  it('código de país inválido ou erro no BD não quebram (nome original)', async () => {
    const { tradutor, query } = comRotas([], []);
    expect(await tradutor.traduzir({ cidade: 'X', paisCodigo: null, paisNome: 'Y' }, 'en')).toEqual({ cidade: 'X', pais: 'Y' });
    expect(query).not.toHaveBeenCalled();
    const falha = new GeografiaTradutorDeLugar({ query: vi.fn().mockRejectedValue(new Error('db')) } as never);
    expect(await falha.traduzir({ cidade: 'Lisbon', paisCodigo: 'PT', paisNome: 'Portugal' }, 'pt-BR')).toEqual({
      cidade: 'Lisbon',
      pais: 'Portugal',
    });
  });
});
