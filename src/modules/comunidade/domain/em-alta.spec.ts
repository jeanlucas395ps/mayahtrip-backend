import { describe, expect, it } from 'vitest';
import {
  chaveDoVisualizador,
  dispositivoUuidValido,
  elegivelEmAlta,
  escolherJanelaEmAlta,
  scoreEmAlta,
  viewDentroDe24h,
} from './em-alta';

describe('KAN-147 ranking e views (domínio)', () => {
  describe('scoreEmAlta', () => {
    it('soma likes + comentários + views (D-2)', () => {
      expect(scoreEmAlta(2, 3, 5)).toBe(10);
      expect(scoreEmAlta(0, 0, 1)).toBe(1);
      expect(scoreEmAlta(0, 0, 0)).toBe(0);
    });

    it('desempate fica a cargo da data (score igual não inventa ordem)', () => {
      expect(scoreEmAlta(1, 1, 1)).toBe(scoreEmAlta(3, 0, 0));
    });
  });

  describe('elegivelEmAlta / fallback de janela', () => {
    it('só score > 0 entra no ranking', () => {
      expect(elegivelEmAlta(0)).toBe(false);
      expect(elegivelEmAlta(1)).toBe(true);
    });

    it('usa semana anterior quando a actual não tem elegíveis', () => {
      expect(escolherJanelaEmAlta(true)).toBe('atual');
      expect(escolherJanelaEmAlta(false)).toBe('anterior');
    });
  });

  describe('viewDentroDe24h (idempotência)', () => {
    const agora = new Date('2026-12-02T12:00:00.000Z');

    it('primeira view (sem histórico) não está na janela — pode contar', () => {
      expect(viewDentroDe24h(null, agora)).toBe(false);
      expect(viewDentroDe24h(undefined, agora)).toBe(false);
    });

    it('refresh dentro de 24 h não conta de novo', () => {
      const haUmaHora = new Date('2026-12-02T11:00:00.000Z');
      expect(viewDentroDe24h(haUmaHora, agora)).toBe(true);
    });

    it('após 24 h pode contar outra vez', () => {
      const ha25h = new Date('2026-12-01T11:00:00.000Z');
      expect(viewDentroDe24h(ha25h, agora)).toBe(false);
    });
  });

  describe('X-Device-Id / chave do visualizador', () => {
    const device = '550e8400-e29b-41d4-a716-446655440000';

    it('aceita só UUID v4 no header de dispositivo', () => {
      expect(dispositivoUuidValido(device)).toBe(true);
      expect(dispositivoUuidValido('not-a-uuid')).toBe(false);
      expect(dispositivoUuidValido('550e8400-e29b-11d4-a716-446655440000')).toBe(false); // v1
      expect(dispositivoUuidValido('')).toBe(false);
      expect(dispositivoUuidValido(null)).toBe(false);
    });

    it('prioriza userId; senão device; sem ambos devolve null', () => {
      expect(chaveDoVisualizador('user-1', device)).toBe('u:user-1');
      expect(chaveDoVisualizador(null, device)).toBe(`d:${device}`);
      expect(chaveDoVisualizador(null, 'bad')).toBeNull();
      expect(chaveDoVisualizador(null, null)).toBeNull();
    });
  });
});
