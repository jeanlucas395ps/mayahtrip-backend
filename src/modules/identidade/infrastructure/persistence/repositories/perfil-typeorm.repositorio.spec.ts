import { describe, expect, it, vi } from 'vitest';
import { DataSource } from 'typeorm';
import { PerfilTypeOrmRepositorio } from './perfil-typeorm.repositorio';

describe('PerfilTypeOrmRepositorio.jornadaPublica (KAN-387 / KAN-394)', () => {
  it('retorna nomesCidades ordenados por país a partir da query de jornada pública', async () => {
    const query = vi.fn().mockResolvedValue([
      {
        pais_id: 'pais-pt',
        iso2: 'PT',
        nome: 'Portugal',
        continente: 'Europa',
        cidades: '2',
        nomes_cidades: ['Lisboa', 'Porto'],
      },
      {
        pais_id: 'pais-br',
        iso2: 'BR',
        nome: 'Brasil',
        continente: 'América do Sul',
        cidades: '0',
        nomes_cidades: null,
      },
    ]);
    const repo = new PerfilTypeOrmRepositorio({ query } as unknown as DataSource);

    const resultado = await repo.jornadaPublica('user-1', 'pt-BR', { apenasPublicas: true });

    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toContain("ARRAY_AGG(");
    expect(sql).toContain("trc.entity_type = 'city'");
    expect(sql).toContain("nomes_cidades");
    expect(params).toEqual(['user-1', 'pt-BR']);

    expect(resultado).toEqual({
      paises: 2,
      cidades: 2,
      continentes: 2,
      resumoPaises: [
        {
          paisId: 'pais-pt',
          codigo: 'PT',
          nome: 'Portugal',
          bandeira: '🇵🇹',
          continente: 'Europa',
          cidades: 2,
          nomesCidades: ['Lisboa', 'Porto'],
        },
        {
          paisId: 'pais-br',
          codigo: 'BR',
          nome: 'Brasil',
          bandeira: '🇧🇷',
          continente: 'América do Sul',
          cidades: 0,
          nomesCidades: [],
        },
      ],
    });
  });
});

