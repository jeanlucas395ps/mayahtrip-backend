export const VERSAO_CONSENTIMENTO_MAYA = '2026-12';

export interface ConsentimentoMaya {
  granted: boolean;
  version: string;
  at: string;
}

/** Aceite vigente: granted e a versão do texto atual. Versão antiga pede de novo. */
export function consentimentoVigente(valor: unknown): boolean {
  if (!valor || typeof valor !== 'object') return false;
  const item = valor as { granted?: unknown; version?: unknown };
  return item.granted === true && item.version === VERSAO_CONSENTIMENTO_MAYA;
}

export function novoConsentimento(granted: boolean, agora: Date): ConsentimentoMaya {
  return { granted, version: VERSAO_CONSENTIMENTO_MAYA, at: agora.toISOString() };
}
