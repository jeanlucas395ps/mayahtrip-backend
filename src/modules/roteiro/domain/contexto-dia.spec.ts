import { describe, expect, it } from 'vitest';
import { condicaoDe, contextoDoDia } from './contexto-dia';

function json(corpo: unknown, ok = true): Response {
  return new Response(JSON.stringify(corpo), { status: ok ? 200 : 500 });
}

describe('KAN-234 contexto do dia', () => {
  it('devolve condição, temperatura e o feriado da data', async () => {
    const buscar = (async (url: string | URL | Request) => {
      const alvo = String(url);
      if (alvo.includes('geocoding')) return json({ results: [{ latitude: 41.9, longitude: 12.5, country_code: 'IT' }] });
      if (alvo.includes('forecast')) {
        return json({ daily: { time: ['2027-04-25'], weather_code: [0], temperature_2m_max: [18.6] } });
      }
      return json([{ date: '2027-04-25', localName: 'Festa della Liberazione', name: 'Liberation Day' }]);
    }) as typeof fetch;

    const lido = await contextoDoDia({ cidade: 'Roma', data: '2027-04-25', buscar });
    expect(lido).toEqual({
      condition: 'céu limpo',
      temperatureC: 19,
      holiday: 'Festa della Liberazione',
      holidayUnavailable: false,
      unavailable: false,
    });
  });

  it('fonte fora do ar vira estado vazio, sem inventar tempo nem feriado', async () => {
    const buscar = (async () => {
      throw new Error('rede');
    }) as typeof fetch;
    const lido = await contextoDoDia({ cidade: 'Roma', data: '2027-04-01', buscar });
    expect(lido.condition).toBeNull();
    expect(lido.temperatureC).toBeNull();
    expect(lido.holiday).toBeNull();
    expect(lido.unavailable).toBe(true);
    expect(lido.holidayUnavailable).toBe(true);
  });

  it('cidade ou data ausente não chama a rede', async () => {
    let chamadas = 0;
    const buscar = (async () => {
      chamadas += 1;
      return json({});
    }) as typeof fetch;
    await contextoDoDia({ cidade: '', data: '2027-04-01', buscar });
    await contextoDoDia({ cidade: 'Roma', data: 'abril', buscar });
    expect(chamadas).toBe(0);
  });

  it('mapeia o código do tempo', () => {
    expect(condicaoDe(0)).toBe('céu limpo');
    expect(condicaoDe(63)).toBe('chuva');
    expect(condicaoDe(95)).toBe('tempestade');
  });
});
