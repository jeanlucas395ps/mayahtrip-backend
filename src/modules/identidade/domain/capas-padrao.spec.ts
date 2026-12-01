import { describe, expect, it } from 'vitest';
import {
  CAPAS_PADRAO,
  chaveCapaPadrao,
  chaveCapaPadraoAleatoria,
  ehCapaPadrao,
  idCapaPadraoDeChave,
  PASTA_CAPAS_PADRAO,
} from './capas-padrao';

describe('capas padrao', () => {
  it('tem exatamente 5 capas com chave na pasta defaults', () => {
    expect(CAPAS_PADRAO).toHaveLength(5);
    for (const c of CAPAS_PADRAO) {
      expect(chaveCapaPadrao(c.id)).toBe(`${PASTA_CAPAS_PADRAO}/${c.arquivo}`);
      expect(ehCapaPadrao(chaveCapaPadrao(c.id))).toBe(true);
      expect(idCapaPadraoDeChave(chaveCapaPadrao(c.id))).toBe(c.id);
    }
  });

  it('recusa id desconhecido e não marca upload de usuário como default', () => {
    expect(() => chaveCapaPadrao('paris')).toThrow(/desconhecida/);
    expect(ehCapaPadrao('covers/u1/abc')).toBe(false);
    expect(ehCapaPadrao(null)).toBe(false);
    expect(idCapaPadraoDeChave('covers/u1/abc')).toBeNull();
  });

  it('sorteia uma chave válida', () => {
    const chave = chaveCapaPadraoAleatoria();
    expect(ehCapaPadrao(chave)).toBe(true);
  });
});
