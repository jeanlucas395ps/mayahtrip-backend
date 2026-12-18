import { describe, expect, it, vi } from 'vitest';
import {
  calcularRotaGoogle,
  decodificarPolyline,
  estimativaRotaFallback,
  modosPorDistanciaMetros,
  modosPorPontos,
} from './rota-google';

const mockResp = (distanceMeters = 1200, duration = '180s') => ({
  ok: true,
  json: async () => ({
    routes: [
      {
        distanceMeters,
        duration,
        polyline: { encodedPolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@' },
      },
    ],
  }),
});

describe('decodificarPolyline', () => {
  it('lê o exemplo clássico do Google', () => {
    const pontos = decodificarPolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
    expect(pontos[0].latitude).toBeCloseTo(38.5, 2);
    expect(pontos[0].longitude).toBeCloseTo(-120.2, 1);
    expect(pontos).toHaveLength(3);
  });
});

describe('KAN-285: modosPorDistanciaMetros (limites <1km, 1km, 1–5km, 5km, >5km)', () => {
  it('< 1 km: só a pé (WALK)', () => {
    expect(modosPorDistanciaMetros(0)).toEqual(['WALK']);
    expect(modosPorDistanciaMetros(999)).toEqual(['WALK']);
    expect(modosPorDistanciaMetros(999.9)).toEqual(['WALK']);
  });

  it('exatamente 1 km: a pé e de carro (WALK e DRIVE)', () => {
    expect(modosPorDistanciaMetros(1000)).toEqual(['WALK', 'DRIVE']);
  });

  it('entre 1 km e 5 km: a pé e de carro (WALK e DRIVE)', () => {
    expect(modosPorDistanciaMetros(2500)).toEqual(['WALK', 'DRIVE']);
  });

  it('exatamente 5 km: a pé e de carro (WALK e DRIVE)', () => {
    expect(modosPorDistanciaMetros(5000)).toEqual(['WALK', 'DRIVE']);
  });

  it('> 5 km: só de carro (DRIVE)', () => {
    expect(modosPorDistanciaMetros(5000.1)).toEqual(['DRIVE']);
    expect(modosPorDistanciaMetros(12000)).toEqual(['DRIVE']);
  });
});

describe('calcularRotaGoogle', () => {
  it('trecho < 1 km chama Routes API apenas com travelMode WALK', async () => {
    const buscar = vi.fn().mockResolvedValue(mockResp(550, '400s'));
    // ~500 m em Lisboa
    const rota = await calcularRotaGoogle(
      [
        { latitude: 38.7139, longitude: -9.1394 },
        { latitude: 38.7184, longitude: -9.1394 },
      ],
      buscar as unknown as typeof fetch,
      'chave',
    );
    expect(buscar).toHaveBeenCalledTimes(1);
    const body = JSON.parse((buscar.mock.calls[0][1] as RequestInit).body as string);
    expect(body.travelMode).toBe('WALK');
    expect(rota?.modosDisponiveis).toEqual(['WALK']);
    expect(rota?.distanciaMetros).toBe(550);
    expect(rota?.duracaoSegundos).toBe(400);
    expect(rota?.pontos.length).toBe(3);
  });

  it('trecho entre 1 km e 5 km chama Routes API com WALK e DRIVE', async () => {
    const buscar = vi
      .fn()
      .mockResolvedValueOnce(mockResp(2200, '1600s'))
      .mockResolvedValueOnce(mockResp(2500, '360s'));
    // ~2.2 km em Lisboa
    const rota = await calcularRotaGoogle(
      [
        { latitude: 38.7139, longitude: -9.1394 },
        { latitude: 38.7339, longitude: -9.1394 },
      ],
      buscar as unknown as typeof fetch,
      'chave',
    );
    expect(buscar).toHaveBeenCalledTimes(2);
    const modes = buscar.mock.calls.map((c) => JSON.parse((c[1] as RequestInit).body as string).travelMode);
    expect(modes).toEqual(['WALK', 'DRIVE']);
    expect(rota?.modosDisponiveis).toEqual(['WALK', 'DRIVE']);
    expect(rota?.rotasPorModo?.WALK?.duracaoSegundos).toBe(1600);
    expect(rota?.rotasPorModo?.DRIVE?.duracaoSegundos).toBe(360);
    expect(rota?.trechos).toHaveLength(1);
    expect(rota?.trechos?.[0].modosPermitidos).toEqual(['WALK', 'DRIVE']);
  });

  it('trecho > 5 km chama Routes API apenas com travelMode DRIVE', async () => {
    const buscar = vi.fn().mockResolvedValue(mockResp(12000, '900s'));
    // ~11 km
    const rota = await calcularRotaGoogle(
      [
        { latitude: 38.7139, longitude: -9.1394 },
        { latitude: 38.8139, longitude: -9.1394 },
      ],
      buscar as unknown as typeof fetch,
      'chave',
    );
    expect(buscar).toHaveBeenCalledTimes(1);
    const body = JSON.parse((buscar.mock.calls[0][1] as RequestInit).body as string);
    expect(body.travelMode).toBe('DRIVE');
    expect(rota?.modosDisponiveis).toEqual(['DRIVE']);
    expect(rota?.distanciaMetros).toBe(12000);
    expect(rota?.duracaoSegundos).toBe(900);
  });

  it('respeita modoPreferido DRIVE quando trecho permite ambos (1–5 km)', async () => {
    const buscar = vi
      .fn()
      .mockResolvedValueOnce(mockResp(2200, '1600s'))
      .mockResolvedValueOnce(mockResp(2500, '360s'));
    const rota = await calcularRotaGoogle(
      [
        { latitude: 38.7139, longitude: -9.1394 },
        { latitude: 38.7339, longitude: -9.1394 },
      ],
      buscar as unknown as typeof fetch,
      'chave',
      'DRIVE',
    );
    expect(rota?.distanciaMetros).toBe(2500);
    expect(rota?.duracaoSegundos).toBe(360);
  });

  it('KAN-337 / KAN-285: fallback haversine mantém compatibilidade e inclui trechos/modosDisponiveis', () => {
    // ~500 m (< 1 km) → só WALK (5 km/h)
    const r = estimativaRotaFallback([
      { latitude: 41.14961, longitude: -8.61099 },
      { latitude: 41.14574, longitude: -8.61422 },
    ]);
    expect(r.fallback).toBe(true);
    expect(r.modosDisponiveis).toEqual(['WALK']);
    expect(r.distanciaMetros).toBeGreaterThan(500);
    expect(r.distanciaMetros).toBeLessThan(2000);
    expect(r.duracaoSegundos).toBeGreaterThan(200);
    expect(r.duracaoSegundos).toBeLessThan(2000);
  });

  it('modosPorPontos devolve DRIVE quando todos os trechos > 5 km', () => {
    expect(
      modosPorPontos([
        { latitude: 38.7139, longitude: -9.1394 },
        { latitude: 38.8139, longitude: -9.1394 },
      ]),
    ).toEqual(['DRIVE']);
  });

  it('não chama o Google sem dois pontos ou sem chave', async () => {
    const buscar = vi.fn();
    expect(await calcularRotaGoogle([{ latitude: 1, longitude: 2 }], buscar as unknown as typeof fetch, 'k')).toBeNull();
    expect(await calcularRotaGoogle(
      [
        { latitude: 1, longitude: 2 },
        { latitude: 3, longitude: 4 },
      ],
      buscar as unknown as typeof fetch,
      '',
    )).toBeNull();
    expect(buscar).not.toHaveBeenCalled();
  });
});

