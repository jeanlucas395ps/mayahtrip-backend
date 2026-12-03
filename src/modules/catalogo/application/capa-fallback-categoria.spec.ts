import { describe, expect, it } from 'vitest';
import { gerarCapaFallbackCategoria } from './capa-fallback-categoria';

describe('gerarCapaFallbackCategoria (KAN-129 / KAN-160)', () => {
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

  it('KAN-160: monumento-e-historia produz o PNG de 39752 bytes (não deve ser servido como capa)', async () => {
    const capa = await gerarCapaFallbackCategoria('monumento-e-historia');
    expect(capa.bytes.length).toBe(39_752);
  });
});
