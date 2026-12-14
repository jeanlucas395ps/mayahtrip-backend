import { describe, expect, it } from 'vitest';
import { escolherCidadeDoLugar, fallbackNomeCidadeSql, nomeCidadeLocalizado } from './cidade-do-lugar';

/** Dados lidos pelo QA no banco do HML (KAN-359). */
const LISBOA = { id: '237df85b-6ca7-58d9-9ec4-a7781867fbf6', name: 'Lisbon', latitude: 38.7167, longitude: -9.1333, isRelevant: true };
const AMADORA = { id: '7b57bb0b-771e-54fb-9043-d3e9853247af', name: 'Amadora', latitude: 38.7538, longitude: -9.2308, isRelevant: false };
const TORRE_DE_BELEM = { lat: 38.6916, lng: -9.216 };

describe('KAN-359 cidade do lugar', () => {
  it('a Torre de Belém fica em Lisboa (antes: Amadora, centro mais próximo sem peso)', () => {
    const semPeso = escolherCidadeDoLugar(TORRE_DE_BELEM.lat, TORRE_DE_BELEM.lng, [{ ...LISBOA, isRelevant: false }, AMADORA]);
    expect(semPeso?.name).toBe('Amadora');
    expect(escolherCidadeDoLugar(TORRE_DE_BELEM.lat, TORRE_DE_BELEM.lng, [AMADORA, LISBOA])?.id).toBe(LISBOA.id);
  });

  it('um ponto dentro de Amadora continua em Amadora', () => {
    expect(escolherCidadeDoLugar(38.758, -9.235, [LISBOA, AMADORA])?.name).toBe('Amadora');
  });

  it('sem candidatos devolve null', () => {
    expect(escolherCidadeDoLugar(0, 0, [])).toBeNull();
  });
});

describe('KAN-359 nome da cidade no idioma', () => {
  it('o Coliseu mostra «Roma» em pt-BR e es; en fica «Rome»', () => {
    expect(nomeCidadeLocalizado('Rome', 'pt-BR')).toBe('Roma');
    expect(nomeCidadeLocalizado('Rome', 'es')).toBe('Roma');
    expect(nomeCidadeLocalizado('Rome', 'en')).toBe('Rome');
    expect(nomeCidadeLocalizado('Lisbon', 'pt-BR')).toBe('Lisboa');
  });

  it('a tradução do banco ganha; cidade fora do dicionário mantém o nome', () => {
    expect(nomeCidadeLocalizado('Rome', 'pt-BR', 'Roma (BD)')).toBe('Roma (BD)');
    expect(nomeCidadeLocalizado('Amadora', 'pt-BR')).toBe('Amadora');
    expect(nomeCidadeLocalizado(null, 'pt-BR')).toBeNull();
  });

  it('o SQL de fallback cobre pt-BR e es com as mesmas constantes', () => {
    const sql = fallbackNomeCidadeSql('$1');
    expect(sql).toContain("WHEN 'rome' THEN 'Roma'");
    expect(sql).toContain("WHEN 'lisbon' THEN 'Lisboa'");
    expect(sql).toContain("WHEN 'paris' THEN 'París'");
    expect(sql.startsWith('(CASE $1::text')).toBe(true);
  });
});
