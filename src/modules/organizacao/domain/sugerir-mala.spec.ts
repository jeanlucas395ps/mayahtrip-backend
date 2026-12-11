import { describe, expect, it } from 'vitest';
import { impressaoDaMala, nomeDocumentoPadrao, sugerirMala } from './sugerir-mala';

describe('sugestões da mala', () => {
  it('KAN-346: Porto em janeiro não cita outra cidade nem outro mês', () => {
    const itens = sugerirMala({ cidades: ['Porto'], mes: 1, dias: 4, paradas: ['Ribeira', 'Livraria Lello'] });
    const texto = JSON.stringify(itens);
    expect(texto).toContain('Porto');
    expect(texto).toContain('Janeiro');
    expect(texto).not.toMatch(/Fontana|Roma|março|Trevi/i);
  });

  it('muda a impressão quando o destino muda', () => {
    const porto = impressaoDaMala({ cidades: ['Porto'], mes: 1, dias: 3, paradas: [] });
    const milao = impressaoDaMala({ cidades: ['Milão'], mes: 2, dias: 3, paradas: [] });
    expect(porto).not.toBe(milao);
  });
});

describe('documento padrão', () => {
  it('KAN-346: residente em Portugal na UE vê Cartão de Cidadão ou Passaporte', () => {
    expect(nomeDocumentoPadrao('PT', ['PT'])).toBe('Cartão de Cidadão ou Passaporte');
    expect(nomeDocumentoPadrao('pt', ['FR', 'ES'])).toBe('Cartão de Cidadão ou Passaporte');
  });

  it('residente no Brasil indo à Europa leva passaporte', () => {
    expect(nomeDocumentoPadrao('BR', ['PT'])).toBe('Passaporte');
  });

  it('viagem doméstica no Brasil mantém o catálogo', () => {
    expect(nomeDocumentoPadrao('BR', ['BR'])).toBeNull();
  });
});
