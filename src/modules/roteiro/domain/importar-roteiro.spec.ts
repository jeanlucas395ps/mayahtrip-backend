import { describe, expect, it } from 'vitest';
import { proporRoteiro, textoDePdf } from './importar-roteiro';

const TEXTO = `Dia 1 — Roma
09:00 Coliseu
15:00 Fontana di Trevi

Dia 2 — Paris
10:00 Louvre
- Torre Eiffel
`;

describe('proporRoteiro', () => {
  it('KAN-228: texto de vários dias e cidades vira proposta com horários', () => {
    const dias = proporRoteiro(TEXTO);
    expect(dias).toEqual([
      {
        dayNumber: 1,
        cityName: 'Roma',
        stops: [
          { title: 'Coliseu', startTime: '09:00' },
          { title: 'Fontana di Trevi', startTime: '15:00' },
        ],
      },
      {
        dayNumber: 2,
        cityName: 'Paris',
        stops: [
          { title: 'Louvre', startTime: '10:00' },
          { title: 'Torre Eiffel', startTime: null },
        ],
      },
    ]);
  });

  it('aceita Day N e hora de um dígito', () => {
    const dias = proporRoteiro('Day 3: Lisbon\n9:30 Belém');
    expect(dias[0].dayNumber).toBe(3);
    expect(dias[0].cityName).toBe('Lisbon');
    expect(dias[0].stops[0]).toEqual({ title: 'Belém', startTime: '09:30' });
  });
});

describe('textoDePdf', () => {
  it('KAN-228 AC-D1: extrai o texto e não devolve os bytes', () => {
    const pdf = Buffer.from(
      '%PDF-1.1\nBT (Dia 1 - Roma) Tj (09:00 Coliseu) Tj ET\n%%EOF',
      'latin1',
    );
    const texto = textoDePdf(pdf);
    expect(texto).toContain('Dia 1 - Roma');
    expect(texto).toContain('09:00 Coliseu');
    expect(proporRoteiro(texto)[0].stops[0].title).toBe('Coliseu');
    expect(textoDePdf(pdf)).not.toContain('%PDF');
  });
});
