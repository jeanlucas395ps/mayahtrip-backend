import { describe, expect, it } from 'vitest';
import { mensagemDocumento } from './mensagens-documento';
import { mensagemPreferencia } from './mensagens-preferencia';

describe('mensagens traduzidas', () => {
  it.each(['tipo', 'arquivo', 'tamanho', 'carteira', 'codigo', 'ausente'] as const)('documento "%s" existe nos três idiomas e todos diferem', (chave) => {
    const textos = (['pt-BR', 'en', 'es'] as const).map((idioma) => mensagemDocumento(chave, idioma));
    expect(textos.every((t) => t.length > 5)).toBe(true);
    expect(new Set(textos).size).toBe(3);
  });

  it.each(['idioma', 'moeda'] as const)('preferência "%s" existe nos três idiomas e todos diferem', (chave) => {
    const textos = (['pt-BR', 'en', 'es'] as const).map((idioma) => mensagemPreferencia(chave, idioma));
    expect(new Set(textos).size).toBe(3);
  });
});
