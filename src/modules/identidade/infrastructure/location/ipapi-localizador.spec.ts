import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IpapiLocalizador } from './ipapi-localizador';

describe('IpapiLocalizador', () => {
  const loc = new IpapiLocalizador();
  const responder = (corpo: unknown, ok = true) => vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, json: async () => corpo }));
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['', '::1', '0.0.0.0', '127.0.0.1', '10.0.0.4', '192.168.0.2', '169.254.1.1', '172.16.0.1', '172.31.255.255', 'fc00::1', 'fd12::1', 'fe80::1', '::ffff:10.1.1.1'])('não consulta IP privado %s', async (ip) => {
    vi.stubGlobal('fetch', vi.fn());
    expect(await loc.porIp(ip)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('devolve o lugar para IP público (inclusive IPv4-mapeado)', async () => {
    responder({ country_code: 'BR', country_name: 'Brasil', city: 'SP', currency: 'BRL', timezone: 'America/Sao_Paulo' });
    expect(await loc.porIp('::ffff:8.8.8.8')).toEqual({ pais: 'BR', paisNome: 'Brasil', cidade: 'SP', moeda: 'BRL', fuso: 'America/Sao_Paulo' });
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0]).toBe('https://ipapi.co/8.8.8.8/json/');
    responder({ country_code: 'US' });
    expect(await loc.porIp('172.32.0.1')).toEqual({ pais: 'US', paisNome: null, cidade: null, moeda: null, fuso: null });
  });

  it('devolve null em HTTP de erro, resposta de erro ou falha de rede', async () => {
    responder({}, false);
    expect(await loc.porIp('8.8.8.8')).toBeNull();
    responder({ error: true, country_code: 'BR' });
    expect(await loc.porIp('8.8.8.8')).toBeNull();
    responder({});
    expect(await loc.porIp('8.8.8.8')).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rede')));
    expect(await loc.porIp('8.8.8.8')).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('x'));
    expect(await loc.porIp('8.8.8.8')).toBeNull();
  });
});
