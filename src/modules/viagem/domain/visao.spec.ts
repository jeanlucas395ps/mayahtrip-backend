import { describe, expect, it } from 'vitest';
import { podeConvidar, podeRemover, visaoDe } from './visao';

const COMPLETA = { itinerary: true, edit: true, expenses: true, documents: true };

describe('permissões por papel na viagem', () => {
  it.each(['owner', 'supreme_traveler', 'experienced_traveler'] as const)('%s vê e edita roteiro, gastos e documentos', (papel) => {
    expect(visaoDe(papel)).toEqual(COMPLETA);
  });

  it('o assistente júnior só lê roteiro e documentos: não edita nem vê gastos', () => {
    expect(visaoDe('junior_assistant')).toEqual({ itinerary: true, edit: false, expenses: false, documents: true });
  });

  it.each([
    ['owner', true, true],
    ['supreme_traveler', true, true],
    ['experienced_traveler', true, false],
    ['junior_assistant', false, false],
  ] as const)('%s: convidar=%s, remover=%s', (papel, convida, remove) => {
    expect(podeConvidar(papel)).toBe(convida);
    expect(podeRemover(papel)).toBe(remove);
  });
});
