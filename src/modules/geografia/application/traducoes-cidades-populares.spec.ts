import { describe, expect, it } from 'vitest';
import {
  NEW_YORK_CITY_ID,
  TRADUCOES_CIDADES_POPULARES,
  traducaoCidadePopular,
} from './traducoes-cidades-populares';

describe('traducoes-cidades-populares (KAN-130)', () => {
  it('AC-O1/O2: New York (US) → Nova York / Nueva York / New York', () => {
    expect(traducaoCidadePopular('New York', 'US', 'pt-BR')).toBe('Nova York');
    expect(traducaoCidadePopular('new york', 'us', 'es')).toBe('Nueva York');
    expect(traducaoCidadePopular('New York', 'US', 'en')).toBe('New York');
    expect(NEW_YORK_CITY_ID).toBe('1ca337e4-2895-5e5c-b367-684b39b27047');
  });

  it('auditoria pt-BR/es das demais populares (lista 1583) sem inglês residual', () => {
    const pt = Object.fromEntries(
      TRADUCOES_CIDADES_POPULARES.map((t) => [`${t.nome}|${t.iso2}`, t['pt-BR']]),
    );
    const es = Object.fromEntries(
      TRADUCOES_CIDADES_POPULARES.map((t) => [`${t.nome}|${t.iso2}`, t.es]),
    );
    expect(pt['rome|IT']).toBe('Roma');
    expect(pt['madrid|ES']).toBe('Madri');
    expect(pt['london|GB']).toBe('Londres');
    expect(pt['milan|IT']).toBe('Milão');
    expect(pt['berlin|DE']).toBe('Berlim');
    expect(pt['vienna|AT']).toBe('Viena');
    expect(pt['prague|CZ']).toBe('Praga');
    expect(pt['budapest|HU']).toBe('Budapeste');
    expect(es['paris|FR']).toBe('París');
    expect(es['milan|IT']).toBe('Milán');
    expect(es['berlin|DE']).toBe('Berlín');
    expect(es['new york|US']).toBe('Nueva York');
  });

  it('não inventa tradução fora da lista popular auditada', () => {
    expect(traducaoCidadePopular('New York City', 'US', 'pt-BR')).toBeUndefined();
    expect(traducaoCidadePopular('New York', 'CA', 'pt-BR')).toBeUndefined();
  });
});
