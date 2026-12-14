import { describe, expect, it } from 'vitest';
import { normalizarEtiquetas } from './etiquetas-review';

describe('KAN-322: normalizarEtiquetas', () => {
  it('aceita array, JSON e CSV', () => {
    expect(normalizarEtiquetas(['Romântico', 'Fila grande'])).toEqual(['Romântico', 'Fila grande']);
    expect(normalizarEtiquetas('["Romântico","Fila grande"]')).toEqual(['Romântico', 'Fila grande']);
    expect(normalizarEtiquetas(' Romântico , Fila grande ')).toEqual(['Romântico', 'Fila grande']);
  });
  it('descarta vazias, não-texto, longas e repetidas; no máximo 10', () => {
    expect(normalizarEtiquetas(['', '  ', 3, 'x'.repeat(41), 'Romântico', 'romântico'])).toEqual(['Romântico']);
    expect(normalizarEtiquetas(Array.from({ length: 15 }, (_, i) => `t${i}`))).toHaveLength(10);
  });
  it('sem etiquetas devolve lista vazia', () => {
    expect(normalizarEtiquetas(undefined)).toEqual([]);
    expect(normalizarEtiquetas('[quebrado')).toEqual([]);
    expect(normalizarEtiquetas({})).toEqual([]);
  });
});
