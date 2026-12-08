import { describe, expect, it } from 'vitest';
import { hospedagemNoItem, itensAutomaticos, mensagemEstadia, validarEstadia } from './estadia';

const Viena = 'Europe/Vienna';
const dias = [
  { date: '2026-12-25', ultimoHorario: '18:00' },
  { date: '2026-12-26', ultimoHorario: '22:30' },
  { date: '2026-12-27', ultimoHorario: null },
  { date: '2026-12-28', ultimoHorario: '20:00' },
  { date: '2026-12-29', ultimoHorario: null },
];

describe('estadia da hospedagem', () => {
  it('monta check-in, pernoites e check-out e a noite 4 de 4 no dia 28', () => {
    const estadia = validarEstadia('2026-12-25T15:00:00+01:00', '2026-12-29T11:00:00+01:00');
    expect(estadia.ok).toBe(true);
    if (!estadia.ok) return;
    const itens = itensAutomaticos(estadia.checkIn, estadia.checkOut, Viena, dias);
    expect(itens.map((item) => [item.date, item.moment, item.startTime, item.nightIndex, item.nightsTotal])).toEqual([
      ['2026-12-25', 'check_in', '15:00', 1, 4],
      ['2026-12-25', 'overnight', '21:00', 1, 4],
      ['2026-12-26', 'overnight', '22:31', 2, 4],
      ['2026-12-27', 'overnight', '21:00', 3, 4],
      ['2026-12-28', 'overnight', '21:00', 4, 4],
      ['2026-12-29', 'check_out', '11:00', 4, 4],
    ]);
  });

  it('gera uma noite com check-in, pernoite e check-out no dia seguinte', () => {
    const estadia = validarEstadia('2026-12-25T15:00:00+01:00', '2026-12-26T11:00:00+01:00');
    if (!estadia.ok) throw new Error('estadia');
    const itens = itensAutomaticos(estadia.checkIn, estadia.checkOut, Viena, dias.slice(0, 2));
    expect(itens.map((item) => [item.date, item.moment, item.nightsTotal])).toEqual([
      ['2026-12-25', 'check_in', 1],
      ['2026-12-25', 'overnight', 1],
      ['2026-12-26', 'check_out', 1],
    ]);
  });

  it('não cria item em dia que a viagem não tem', () => {
    const estadia = validarEstadia('2026-12-25T15:00:00+01:00', '2026-12-29T11:00:00+01:00');
    if (!estadia.ok) throw new Error('estadia');
    const itens = itensAutomaticos(estadia.checkIn, estadia.checkOut, Viena, [{ date: '2026-12-26', ultimoHorario: null }]);
    expect(itens.map((item) => [item.date, item.moment, item.nightIndex])).toEqual([['2026-12-26', 'overnight', 2]]);
  });

  it('devolve o relógio local do check-in e do check-out', () => {
    const item = hospedagemNoItem({
      id: 'h1',
      name: 'Apartamento em Neubau',
      address: null,
      photoUrl: null,
      checkInAt: new Date('2026-12-25T14:00:00Z'),
      checkOutAt: new Date('2026-12-29T10:00:00Z'),
      dayDate: '2026-12-28',
      timeZone: Viena,
    });
    expect(item.checkInTime).toBe('15:00');
    expect(item.checkOutTime).toBe('11:00');
    expect(item.nightIndex).toBe(4);
    expect(item.nightsTotal).toBe(4);
  });

  it('recusa check-out que não é depois do check-in', () => {
    expect(validarEstadia('2026-12-29T11:00:00+01:00', '2026-12-25T15:00:00+01:00')).toEqual({ ok: false, motivo: 'ordem' });
    expect(mensagemEstadia('pt-BR', 'ordem')).toBe('O check-out precisa ser depois do check-in.');
    expect(mensagemEstadia('en', 'ordem')).toBe('Check-out must be after check-in.');
    expect(mensagemEstadia('es', 'manuaisFora')).toBe('Hay momentos manuales de este alojamiento fuera de la nueva estancia.');
  });
});
