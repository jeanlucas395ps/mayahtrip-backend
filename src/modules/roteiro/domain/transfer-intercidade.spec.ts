import { describe, expect, it } from 'vitest';
import {
  aplicarRegraUltimoDia,
  aplicarTransferDeTrocaNoDia,
  estimarTransferEntreCidades,
  planejarCidadesDosDias,
  removerTransicoesDoDia,
} from './transfer-intercidade';
import type { AtividadeValida } from './geracao-dia';

function parada(overrides: Partial<AtividadeValida>): AtividadeValida {
  return {
    time: '09:00',
    title: 'Parada teste',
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

describe('KAN-332: transfer-intercidade', () => {
  it('escolhe trem para <= 600 km (Milão → Zürich ~217 km) e voo para > 600 km (Porto → Paris ~1215 km)', () => {
    const mz = estimarTransferEntreCidades(
      'Milão',
      'Zürich',
      { lat: 45.4642, lng: 9.19 },
      { lat: 47.3769, lng: 8.5417 },
    );
    expect(mz.mode).toBe('train');
    expect(mz.durationMinutes).toBeGreaterThanOrEqual(165);
    expect(mz.durationMinutes).toBeLessThanOrEqual(240);
    expect(mz.title).toBe('Milão → Zürich');

    const pp = estimarTransferEntreCidades(
      'Porto',
      'Paris',
      { lat: 41.1579, lng: -8.6291 },
      { lat: 48.8566, lng: 2.3522 },
    );
    expect(pp.mode).toBe('flight');
    expect(pp.durationMinutes).toBeGreaterThanOrEqual(180);
    expect(pp.title).toBe('Porto → Paris');
  });

  it('planeja cidades de forma contígua evitando vaivém (AC-O1/AC-O2)', () => {
    const dias = Array.from({ length: 7 }, (_, i) => ({
      id: `d${i + 1}`,
      day_number: i + 1,
      date: `2027-02-0${i + 1}`,
      title: null,
      cidade_planejada: null,
      cidade_planejada_id: null,
    }));
    const plano2 = planejarCidadesDosDias(dias, [
      { id: 'td1', cityId: 'c1', cityName: 'Milão' },
      { id: 'td2', cityId: 'c2', cityName: 'Zürich' },
    ]);
    // Contíguo: exatamente 1 troca de cidade
    let trocas2 = 0;
    for (let i = 1; i < plano2.length; i++) {
      if (plano2[i].cidade !== plano2[i - 1].cidade) trocas2++;
    }
    expect(trocas2).toBe(1);

    const plano3 = planejarCidadesDosDias(dias, [
      { id: 'td1', cityId: 'c1', cityName: 'Lisboa' },
      { id: 'td2', cityId: 'c2', cityName: 'Porto' },
      { id: 'td3', cityId: 'c3', cityName: 'Paris' },
    ]);
    let trocas3 = 0;
    for (let i = 1; i < plano3.length; i++) {
      if (plano3[i].cidade !== plano3[i - 1].cidade) trocas3++;
    }
    expect(trocas3).toBe(2);
  });

  it('insere transfer no dia de troca e desloca paradas sem sobreposição (AC-O1)', () => {
    const res = aplicarTransferDeTrocaNoDia(
      [
        parada({ time: '09:00', title: 'Bahnhofstrasse', durationMinutes: 90 }),
        parada({ time: '11:00', title: 'Grossmünster', durationMinutes: 60 }),
      ],
      {
        origem: 'Milão',
        destino: 'Zürich',
        coordsOrigem: { lat: 45.4642, lng: 9.19 },
        coordsDestino: { lat: 47.3769, lng: 8.5417 },
      },
    );
    expect(res.atividades[0].transition).toBe(true);
    expect(res.atividades[0].kind).toBe('train');
    expect(res.atividades[0].originLabel).toBe('Milão');
    expect(res.atividades[0].destinationLabel).toBe('Zürich');
    // Primeira parada real começa após fim do transfer + 30 min
    expect(res.atividades[1].time > res.transfer.endTime).toBe(true);
  });

  it('limita último dia até 15:00 e adiciona cartão Volta para casa (AC-O3)', () => {
    const res = aplicarRegraUltimoDia(
      [
        parada({ time: '09:30', title: 'Café da manhã', durationMinutes: 60 }),
        parada({ time: '12:00', title: 'Almoço', durationMinutes: 90 }),
        parada({ time: '14:00', title: 'Passeio rápido', durationMinutes: 90 }), // encurta para 60 min (até 15:00)
        parada({ time: '16:00', title: 'Museu tarde', durationMinutes: 90 }), // removido
        parada({ time: '19:30', title: 'Jantar', durationMinutes: 90 }), // removido
      ],
      { cidadeDoDia: 'Zürich' },
    );
    expect(res.map((a) => a.title)).toEqual(['Café da manhã', 'Almoço', 'Passeio rápido', 'Volta para casa']);
    expect(res[2].durationMinutes).toBe(60);
    const volta = res[res.length - 1];
    expect(volta.time).toBe('15:00');
    expect(volta.kind).toBe('train');
  });

  it('remove transições em viagem de 1 cidade (AC-O4)', () => {
    const res = removerTransicoesDoDia([
      parada({ time: '09:00', title: 'Ribeira', city: 'Porto' }),
      parada({ time: '11:00', title: 'Transição para Vila Nova de Gaia', transition: true }),
      parada({ time: '12:00', title: 'Caves do Vinho do Porto', city: 'Vila Nova de Gaia' }),
    ]);
    expect(res.every((a) => !a.transition)).toBe(true);
    expect(res).toHaveLength(2);
  });
});

