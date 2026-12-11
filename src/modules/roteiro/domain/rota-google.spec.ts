import { describe, expect, it, vi } from 'vitest';
import { calcularRotaGoogle, decodificarPolyline, estimativaRotaFallback } from './rota-google';

describe('decodificarPolyline', () => {
  it('lê o exemplo clássico do Google', () => {
    const pontos = decodificarPolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
    expect(pontos[0].latitude).toBeCloseTo(38.5, 2);
    expect(pontos[0].longitude).toBeCloseTo(-120.2, 1);
    expect(pontos).toHaveLength(3);
  });
});

describe('calcularRotaGoogle', () => {
  it('devolve a linha quando a Routes API responde', async () => {
    const buscar = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        routes: [
          {
            distanceMeters: 1200,
            duration: '180s',
            polyline: { encodedPolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@' },
          },
        ],
      }),
    });
    const rota = await calcularRotaGoogle(
      [
        { latitude: 38.5, longitude: -120.2 },
        { latitude: 40.7, longitude: -120.95 },
      ],
      buscar as unknown as typeof fetch,
      'chave',
    );
    expect(rota?.distanciaMetros).toBe(1200);
    expect(rota?.duracaoSegundos).toBe(180);
    expect(rota?.pontos.length).toBe(3);
    expect(buscar).toHaveBeenCalledWith(
      'https://routes.googleapis.com/directions/v2:computeRoutes',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'X-Goog-Api-Key': 'chave' }),
      }),
    );
  });

  it('KAN-337: fallback haversine usa 5 km/h (a pé) com tortuosidade 1.3', () => {
    // Porto centro → Torre dos Clérigos ≈ 1.1 km em linha reta
    const r = estimativaRotaFallback([
      { latitude: 41.14961, longitude: -8.61099 },
      { latitude: 41.14574, longitude: -8.61422 },
    ]);
    expect(r.fallback).toBe(true);
    expect(r.distanciaMetros).toBeGreaterThan(500);
    expect(r.distanciaMetros).toBeLessThan(2000);
    // duração = distância real / 1.389 m/s; para ~700 m real → ~500 s
    expect(r.duracaoSegundos).toBeGreaterThan(200);
    expect(r.duracaoSegundos).toBeLessThan(2000);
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
