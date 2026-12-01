import { describe, expect, it } from 'vitest';
import { fecharDivisao } from './divisao';

describe('fecharDivisao', () => {
  it('recusa lista vazia, pessoa repetida e tipos misturados', () => {
    expect(fecharDivisao(10, [])).toBe('divisao');
    expect(
      fecharDivisao(10, [
        { participantId: 'a', allocationType: 'equal' },
        { participantId: 'a', allocationType: 'equal' },
      ]),
    ).toBe('divisao');
    expect(
      fecharDivisao(10, [
        { participantId: 'a', allocationType: 'equal' },
        { participantId: 'b', allocationType: 'percent', allocationValue: 100 },
      ]),
    ).toBe('divisao');
  });

  it('divide igualmente e joga o resto de centavos na última parte', () => {
    const partes = fecharDivisao(10, [
      { participantId: 'c', allocationType: 'equal' },
      { participantId: 'a', allocationType: 'equal' },
      { participantId: 'b', allocationType: 'equal' },
    ]);
    expect(partes).toEqual([
      { participantId: 'a', allocationType: 'equal', allocationValue: null, shareAmount: 3.33 },
      { participantId: 'b', allocationType: 'equal', allocationValue: null, shareAmount: 3.33 },
      { participantId: 'c', allocationType: 'equal', allocationValue: null, shareAmount: 3.34 },
    ]);
  });

  it('divide por percentual fechando em 100% e ajustando o último centavo', () => {
    const partes = fecharDivisao(100, [
      { participantId: 'a', allocationType: 'percent', allocationValue: 33.33 },
      { participantId: 'b', allocationType: 'percent', allocationValue: 33.33 },
      { participantId: 'c', allocationType: 'percent', allocationValue: 33.34 },
    ]);
    expect(partes).not.toBe('divisao');
    const total = (partes as { shareAmount: number }[]).reduce((soma, parte) => soma + parte.shareAmount, 0);
    expect(Math.round(total * 100) / 100).toBe(100);
    expect(fecharDivisao(100, [{ participantId: 'a', allocationType: 'percent', allocationValue: 90 }])).toBe('divisao');
    expect(fecharDivisao(100, [{ participantId: 'a', allocationType: 'percent' }])).toBe('divisao');
  });

  it('aceita valores fixos só quando somam o total', () => {
    expect(
      fecharDivisao(50, [
        { participantId: 'a', allocationType: 'fixed', allocationValue: 20 },
        { participantId: 'b', allocationType: 'fixed', allocationValue: 30 },
      ]),
    ).toEqual([
      { participantId: 'a', allocationType: 'fixed', allocationValue: 20, shareAmount: 20 },
      { participantId: 'b', allocationType: 'fixed', allocationValue: 30, shareAmount: 30 },
    ]);
    expect(fecharDivisao(50, [{ participantId: 'a', allocationType: 'fixed', allocationValue: 20 }])).toBe('divisao');
    expect(fecharDivisao(50, [{ participantId: 'a', allocationType: 'fixed' }])).toBe('divisao');
  });
});
