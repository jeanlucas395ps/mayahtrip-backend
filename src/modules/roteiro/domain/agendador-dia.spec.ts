import { describe, expect, it } from 'vitest';
import {
  agendarAtividadesDoDia,
  calcularPorDoSolMinutos,
  ehAtividadeLuzDoDia,
  validarCronogramaDoDia,
  type HorarioFuncionamentoDia,
} from './agendador-dia';
import type { AtividadeValida } from './geracao-dia';

function stop(overrides: Partial<AtividadeValida>): AtividadeValida {
  return {
    time: '09:00',
    title: 'Parada',
    description: null,
    city: 'Zürich',
    style: 'atividades',
    durationMinutes: 90,
    estimatedCost: null,
    tips: [],
    locationName: null,
    locationAddress: null,
    locationLat: null,
    locationLng: null,
    transition: false,
    fromCity: null,
    toCity: null,
    transportMode: null,
    ...overrides,
  };
}

describe('KAN-333: agendador-dia (duração, deslocamento, openingHours e luz do dia)', () => {
  it('AC-O3: em fevereiro em Zürich, mirantes e parques (Uetliberg, Lago de Zurique, Jardim) terminam antes do pôr do sol (~17:35)', () => {
    const porDoSol = calcularPorDoSolMinutos('2027-02-07', 47.3769);
    expect(porDoSol).toBeGreaterThanOrEqual(17 * 60);
    expect(porDoSol).toBeLessThanOrEqual(18 * 60);

    expect(ehAtividadeLuzDoDia('Uetliberg', 'atividades')).toBe(true);
    expect(ehAtividadeLuzDoDia('Lago de Zurique', 'atividades')).toBe(true);
    expect(ehAtividadeLuzDoDia('Jardim da Cidade de Zurique', 'atividades')).toBe(true);

    const agendadas = agendarAtividadesDoDia(
      [
        stop({ time: '09:00', title: 'Kunsthaus Zürich', durationMinutes: 90 }),
        stop({ time: '17:30', title: 'Lago de Zurique', durationMinutes: 60 }),
        stop({ time: '19:00', title: 'Jardim da Cidade de Zurique', durationMinutes: 60 }),
        stop({ time: '20:30', title: 'Uetliberg', durationMinutes: 90 }),
        stop({ time: '19:30', title: 'Jantar no Restaurant Swiss Chuchi', style: 'alimentacao', durationMinutes: 90 }),
      ],
      { date: '2027-02-07', lat: 47.3769 },
    );

    const validacao = validarCronogramaDoDia(agendadas, { date: '2027-02-07', lat: 47.3769 });
    expect(validacao.valido, validacao.erros.join('; ')).toBe(true);
    expect(agendadas.some((a) => a.title === 'Uetliberg')).toBe(true);
    expect(agendadas.some((a) => a.title === 'Lago de Zurique')).toBe(true);
  });

  it('AC-O1 + AC-O4: elimina duração irreal (15 min) e template fixo 09:00/10:30/12:00/13:30, somando duração real + deslocamento', () => {
    const agendadas = agendarAtividadesDoDia(
      [
        stop({ time: '09:00', title: 'Museu Nacional', durationMinutes: 15 }),
        stop({ time: '10:30', title: 'Café Majestic', style: 'alimentacao', durationMinutes: 15 }),
        stop({ time: '12:00', title: 'Praça da Liberdade', durationMinutes: 15 }),
        stop({ time: '13:30', title: 'Almoço na Ribeira', style: 'alimentacao', durationMinutes: 15 }),
      ],
      { date: '2027-04-05', lat: 41.1579 },
    );

    expect(agendadas.every((a) => a.durationMinutes >= 30)).toBe(true);
    const horarios = agendadas.map((a) => a.time);
    expect(horarios).not.toEqual(['09:00', '10:30', '12:00', '13:30']);
    // Durações variadas (museu 105, café 45, praça 50, almoço 75)
    expect(new Set(agendadas.map((a) => a.durationMinutes)).size).toBeGreaterThanOrEqual(3);

    const validacao = validarCronogramaDoDia(agendadas, { date: '2027-04-05', lat: 41.1579 });
    expect(validacao.valido, validacao.erros.join('; ')).toBe(true);
  });

  it('AC-O2: respeita openingHours do dia da semana (descarta fechado e encaixa dentro de open..close)', () => {
    // 2027-02-07 é domingo (weekday = 0)
    const mapa = new Map<string, HorarioFuncionamentoDia[]>([
      ['museu fechado domingo', [{ weekday: 0, open: null, close: null, closed: true }]],
      ['galeria tardia', [{ weekday: 0, open: '11:00', close: '17:00', closed: false }]],
    ]);

    const agendadas = agendarAtividadesDoDia(
      [
        stop({ time: '09:00', title: 'Museu Fechado Domingo', durationMinutes: 90 }),
        stop({ time: '09:00', title: 'Galeria Tardia', durationMinutes: 90 }),
      ],
      { date: '2027-02-07', lat: 45.4642, openingHoursPorTitulo: mapa },
    );

    expect(agendadas.map((a) => a.title)).toEqual(['Galeria Tardia']);
    expect(agendadas[0].time >= '11:00').toBe(true);
    const validacao = validarCronogramaDoDia(agendadas, {
      date: '2027-02-07',
      lat: 45.4642,
      openingHoursPorTitulo: mapa,
    });
    expect(validacao.valido, validacao.erros.join('; ')).toBe(true);
  });
});

