import { describe, expect, it } from 'vitest';
import { lugarCabeNoRoteiro, TIPOS_LUGAR_ROTEIRO } from './tipos-lugar-roteiro';

describe('tipos de lugar do roteiro', () => {
  it('não repete tipo e deixa hospedagem e farmácia de fora', () => {
    expect(new Set(TIPOS_LUGAR_ROTEIRO).size).toBe(TIPOS_LUGAR_ROTEIRO.length);
    expect(TIPOS_LUGAR_ROTEIRO).not.toContain('lodging');
    expect(TIPOS_LUGAR_ROTEIRO).not.toContain('pharmacy');
    expect(TIPOS_LUGAR_ROTEIRO).toContain('book_store');
    expect(TIPOS_LUGAR_ROTEIRO).toContain('supermarket');
    expect(TIPOS_LUGAR_ROTEIRO).toContain('grocery_store');
    expect(TIPOS_LUGAR_ROTEIRO).toContain('farmers_market');
    expect(TIPOS_LUGAR_ROTEIRO).toContain('airport');
    expect(TIPOS_LUGAR_ROTEIRO).toContain('train_station');
  });

  it('aceita um tipo da lista e descarta o que ficou de fora', () => {
    expect(lugarCabeNoRoteiro(['point_of_interest', 'Book_Store'])).toBe(true);
    expect(lugarCabeNoRoteiro(['locality', 'political'])).toBe(false);
    expect(lugarCabeNoRoteiro(['pharmacy'])).toBe(false);
    expect(lugarCabeNoRoteiro([])).toBe(false);
  });
});
