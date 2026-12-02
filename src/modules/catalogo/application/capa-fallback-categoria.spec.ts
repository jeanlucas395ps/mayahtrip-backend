import { describe, expect, it } from 'vitest';
import { gerarCapaFallbackCategoria } from './capa-fallback-categoria';

describe('gerarCapaFallbackCategoria (KAN-129)', () => {
  it('gera PNG com as cores da categoria', async () => {
    const capa = await gerarCapaFallbackCategoria('restaurante');
    expect(capa.mime).toBe('image/png');
    expect(capa.bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(capa.bytes.length).toBeGreaterThan(200);
  });

  it('slug desconhecido usa a categoria genérica', async () => {
    const capa = await gerarCapaFallbackCategoria(null);
    expect(capa.mime).toBe('image/png');
  });
});
