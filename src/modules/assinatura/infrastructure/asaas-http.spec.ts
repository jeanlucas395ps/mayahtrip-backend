import { describe, expect, it, vi } from 'vitest';
import { AsaasHttp, idDe, textoDe } from './asaas-http';

function resposta(status: number, corpo: string): Response {
  return { ok: status >= 200 && status < 300, status, text: () => Promise.resolve(corpo) } as Response;
}

describe('AsaasHttp', () => {
  it('lê a URL informada e a chave só no header', async () => {
    const buscar = vi.fn().mockResolvedValue(resposta(200, '{"id":"cus_1"}'));
    const http = new AsaasHttp(buscar, { ASAAS_API_KEY: 'chave', ASAAS_API_URL: 'https://sandbox.asaas.com/api/v3/' });
    expect(http.configurado()).toBe(true);
    const lida = await http.pedir('POST', '/customers', { name: 'Ana' });
    expect(lida).toEqual({ ok: true, status: 200, json: { id: 'cus_1' } });
    expect(buscar).toHaveBeenCalledWith('https://sandbox.asaas.com/api/v3/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', access_token: 'chave' },
      body: '{"name":"Ana"}',
    });
  });

  it('usa o sandbox quando o ambiente não é produção', () => {
    expect(new AsaasHttp(vi.fn(), {}).base()).toBe('https://api-sandbox.asaas.com/v3');
    expect(new AsaasHttp(vi.fn(), { ASAAS_ENV: 'production' }).base()).toBe('https://api.asaas.com/v3');
    expect(new AsaasHttp(vi.fn(), {}).configurado()).toBe(false);
  });

  it('aceita corpo vazio, JSON inválido e resposta que não é objeto', async () => {
    const buscar = vi
      .fn()
      .mockResolvedValueOnce(resposta(204, ''))
      .mockResolvedValueOnce(resposta(200, 'nao-json'))
      .mockResolvedValueOnce(resposta(200, '"texto"'));
    const http = new AsaasHttp(buscar, { ASAAS_API_KEY: 'chave' });
    expect((await http.pedir('GET', '/vazio')).json).toBeNull();
    expect((await http.pedir('GET', '/ruim')).json).toBeNull();
    expect((await http.pedir('GET', '/texto')).json).toBeNull();
    expect(buscar.mock.calls[0][1].body).toBeUndefined();
  });

  it('extrai texto e id', () => {
    expect(textoDe('ok')).toBe('ok');
    expect(textoDe('')).toBeNull();
    expect(textoDe(1)).toBeNull();
    expect(idDe({ id: 'pay_1' })).toBe('pay_1');
    expect(idDe(null)).toBeNull();
    expect(idDe({})).toBeNull();
  });
});
