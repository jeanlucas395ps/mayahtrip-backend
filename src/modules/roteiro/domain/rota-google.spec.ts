import { describe, expect, it, vi } from 'vitest';
import { calcularRotaGoogle, decodificarPolyline } from './rota-google';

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
