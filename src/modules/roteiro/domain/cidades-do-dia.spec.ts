import { describe, expect, it } from 'vitest';
import { mensagemCidadesDoDia, validarCidadesDoDia } from './cidades-do-dia';

const viena = { id: 'viena', name: 'Viena', countryCode: 'AT' };
const bratislava = { id: 'bratislava', name: 'Bratislava', countryCode: 'SK' };
const destinos = [viena, bratislava];

describe('cidades do dia (KAN-243)', () => {
  it('aceita várias cidades na ordem enviada, uma só, ou nenhuma', () => {
    expect(validarCidadesDoDia(['viena', 'bratislava'], destinos)).toEqual({
      ok: true,
      cities: [
        { destinationId: 'viena', name: 'Viena', countryCode: 'AT', position: 0 },
        { destinationId: 'bratislava', name: 'Bratislava', countryCode: 'SK', position: 1 },
      ],
    });
    expect(validarCidadesDoDia(['bratislava'], destinos)).toEqual({
      ok: true,
      cities: [{ destinationId: 'bratislava', name: 'Bratislava', countryCode: 'SK', position: 0 }],
    });
    expect(validarCidadesDoDia([], destinos)).toEqual({ ok: true, cities: [] });
  });

  it('recusa destino de outra viagem ou id repetido, sem montar a lista', () => {
    expect(validarCidadesDoDia(['viena', 'praga'], destinos)).toEqual({ ok: false, motivo: 'fora', id: 'praga' });
    expect(validarCidadesDoDia(['viena', 'viena'], destinos)).toEqual({ ok: false, motivo: 'repetida', id: 'viena' });
  });

  it('explica a falha em pt-BR, en e es', () => {
    expect(mensagemCidadesDoDia('pt-BR', 'fora', 'praga')).toBe('O destino praga não pertence a esta viagem.');
    expect(mensagemCidadesDoDia('en', 'repetida', 'viena')).toBe('Destination viena is duplicated.');
    expect(mensagemCidadesDoDia('es', 'excesso')).toBe('La lista no puede tener más ciudades que el viaje.');
  });
});
