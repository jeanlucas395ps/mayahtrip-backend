import { describe, expect, it } from 'vitest';
import { consentimentoVigente, novoConsentimento, VERSAO_CONSENTIMENTO_MAYA } from './consentimento-maya';

describe('consentimento da Maya', () => {
  it('aceita só granted na versão vigente', () => {
    expect(consentimentoVigente({ granted: true, version: VERSAO_CONSENTIMENTO_MAYA, at: '2026-12-09T00:00:00.000Z' })).toBe(true);
    expect(consentimentoVigente({ granted: false, version: VERSAO_CONSENTIMENTO_MAYA })).toBe(false);
    expect(consentimentoVigente({ granted: true, version: '2026-01' })).toBe(false);
    expect(consentimentoVigente(null)).toBe(false);
  });

  it('grava a versão vigente e a data', () => {
    expect(novoConsentimento(true, new Date('2026-12-09T12:00:00.000Z'))).toEqual({
      granted: true,
      version: VERSAO_CONSENTIMENTO_MAYA,
      at: '2026-12-09T12:00:00.000Z',
    });
  });
});
