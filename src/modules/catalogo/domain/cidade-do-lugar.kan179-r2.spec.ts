import { describe, expect, it } from 'vitest';
import { dicaDeCidade, escolherCidadeDoLugar } from './cidade-do-lugar';

/**
 * KAN-179 (QA 10579): lugares perto da divisa de São Paulo caíam na cidade
 * vizinha (Osasco, Guarulhos) porque o centro dela está mais perto. O município
 * que o Nominatim/endereço cita passa a decidir.
 */
const sp = { id: 'sp', name: 'São Paulo', canonico: 'São Paulo', latitude: -23.5475, longitude: -46.6361, isRelevant: false };
const osasco = { id: 'osa', name: 'Osasco', canonico: 'Osasco', latitude: -23.5325, longitude: -46.7917, isRelevant: false };
const guarulhos = { id: 'gru', name: 'Guarulhos', canonico: 'Guarulhos', latitude: -23.4628, longitude: -46.5333, isRelevant: false };

describe('KAN-179 QA 10579: cidade do lugar perto da divisa do município', () => {
  it('sem dica, o centro mais perto vence (comportamento reprovado)', () => {
    expect(escolherCidadeDoLugar(-23.6004, -46.728, [sp, osasco])?.id).toBe('osa');
  });

  it('Praça Cidade de Lisboa: com o município do Nominatim, fica em São Paulo', () => {
    expect(escolherCidadeDoLugar(-23.6004, -46.728, [sp, osasco], dicaDeCidade('São Paulo', 'Praça Cidade de Lisboa, Butantã, São Paulo'))?.id).toBe('sp');
  });

  it('Praça Venâncio José Lisboa: com a dica, São Paulo em vez de Guarulhos', () => {
    expect(escolherCidadeDoLugar(-23.5018, -46.5141, [sp, guarulhos], dicaDeCidade('São Paulo', null))?.id).toBe('sp');
  });

  it('dicaDeCidade junta só os textos preenchidos e devolve null quando não há nenhum', () => {
    expect(dicaDeCidade('São Paulo', ' ', null, undefined, 'Butantã')).toBe('São Paulo, Butantã');
    expect(dicaDeCidade(null, undefined, '  ')).toBeNull();
  });
});
