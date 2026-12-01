import { describe, expect, it } from 'vitest';
import { EVENTOS, linhasDeModelo } from './modelos';

describe('modelos de aviso', () => {
  const linhas = linhasDeModelo();

  it('gera um modelo para cada evento × idioma × canal', () => {
    expect(linhas).toHaveLength(EVENTOS.length * 3 * 2);
    for (const evento of EVENTOS) {
      for (const locale of ['pt-BR', 'en', 'es']) {
        for (const channel of ['in_app', 'push']) {
          expect(linhas.filter((l) => l.eventType === evento && l.locale === locale && l.channel === channel), `${evento}/${locale}/${channel}`).toHaveLength(1);
        }
      }
    }
  });

  it('todo modelo tem título e corpo preenchidos', () => {
    for (const linha of linhas) {
      expect(linha.title.trim().length, `${linha.eventType}/${linha.locale}`).toBeGreaterThan(0);
      expect(linha.body.trim().length, `${linha.eventType}/${linha.locale}`).toBeGreaterThan(0);
    }
  });

  it('o texto muda de acordo com o idioma', () => {
    const doEvento = linhas.filter((l) => l.eventType === 'report.dismissed' && l.channel === 'push');
    expect(new Set(doEvento.map((l) => l.body)).size).toBe(3);
  });
});
