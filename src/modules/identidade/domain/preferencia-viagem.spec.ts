import { describe, expect, it } from 'vitest';
import { normalizarViagem, PreferenciaViagemInvalidaError, preferenciaDeViagem } from './preferencia-viagem';

describe('preferência de viagem', () => {
  it('sem gravação devolve o padrão equilibrado com gastronomia', () => {
    expect(preferenciaDeViagem(null)).toEqual({
      ritmo: 'equilibrado',
      orcamento: 'moderado',
      interesses: ['Gastronomia'],
      dietas: [],
    });
  });

  it('aceita intenso, arte e natureza', () => {
    expect(normalizarViagem({ ritmo: 'intenso', interesses: ['Arte', 'Natureza'], dietas: ['vegana'] })).toMatchObject({
      ritmo: 'intenso',
      interesses: ['Arte', 'Natureza'],
      dietas: ['vegana'],
    });
  });

  it('recusa interesse fora da lista', () => {
    expect(() => normalizarViagem({ interesses: ['Futebol'] })).toThrow(PreferenciaViagemInvalidaError);
  });
});
