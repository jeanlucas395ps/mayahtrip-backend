import { describe, expect, it } from 'vitest';
import { mensagemTransporte, validarTransporte } from './transporte';

const Viena = 'Europe/Vienna';

describe('transporte do dia', () => {
  it('aceita ônibus, carro e barco com partida e chegada próprias', () => {
    for (const kind of ['bus', 'car', 'boat', 'flight', 'train']) {
      const resultado = validarTransporte({
        kind,
        departureAt: '2026-12-28T09:00:00+01:00',
        arrivalAt: '2026-12-28T10:30:00+01:00',
        dayDate: '2026-12-28',
        timeZone: Viena,
      });
      expect(resultado.ok).toBe(true);
      if (!resultado.ok) return;
      expect(resultado.startTime).toBe('09:00');
      expect(resultado.endTime).toBe('10:30');
      expect(resultado.arrivesNextDay).toBe(false);
      expect(resultado.departureAtIso.startsWith('2026-12-28T09:00:00+01:00')).toBe(true);
    }
  });

  it('recusa a chegada quando ela não é depois da partida', () => {
    const resultado = validarTransporte({
      kind: 'train',
      departureAt: '2026-12-28T10:15:00+01:00',
      arrivalAt: '2026-12-28T09:10:00+01:00',
      dayDate: '2026-12-28',
      timeZone: Viena,
    });
    expect(resultado).toEqual({ ok: false, motivo: 'chegada' });
  });

  it('marca que chega no dia seguinte e exige o dia da partida', () => {
    const noDia = validarTransporte({
      kind: 'bus',
      departureAt: '2026-12-28T22:00:00+01:00',
      arrivalAt: '2026-12-29T01:00:00+01:00',
      dayDate: '2026-12-28',
      timeZone: Viena,
    });
    expect(noDia.ok).toBe(true);
    if (noDia.ok) expect(noDia.arrivesNextDay).toBe(true);

    const outroDia = validarTransporte({
      kind: 'bus',
      departureAt: '2026-12-29T09:00:00+01:00',
      arrivalAt: '2026-12-29T11:00:00+01:00',
      dayDate: '2026-12-28',
      timeZone: Viena,
    });
    expect(outroDia).toEqual({ ok: false, motivo: 'dia' });
  });

  it('monta a partida a partir do horário antigo quando o dia tem data', () => {
    const resultado = validarTransporte({
      kind: 'flight',
      startTime: '09:10',
      endTime: '10:15',
      dayDate: '2026-12-28',
      timeZone: Viena,
    });
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.departureAtIso.startsWith('2026-12-28T09:10:00+01:00')).toBe(true);
    expect(resultado.arrivalAtIso.startsWith('2026-12-28T10:15:00+01:00')).toBe(true);
  });

  it('traduz a recusa da chegada', () => {
    expect(mensagemTransporte('pt-BR', 'chegada')).toBe('A chegada precisa ser depois da partida.');
    expect(mensagemTransporte('en', 'chegada')).toBe('Arrival must be after departure.');
    expect(mensagemTransporte('es', 'dia')).toBe('El transporte pertenece al día de la salida.');
  });
});
