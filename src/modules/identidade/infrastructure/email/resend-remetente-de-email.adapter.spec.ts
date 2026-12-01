import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Idioma } from '../../domain/value-objects/idioma.vo';
import { ResendRemetenteDeEmailAdapter } from './resend-remetente-de-email.adapter';

describe('ResendRemetenteDeEmailAdapter', () => {
  const env = process.env.NODE_ENV;
  const criar = (publicAppUrl = 'https://app/') =>
    new ResendRemetenteDeEmailAdapter({ from: 'MayahTrip <a@x>', publicAppUrl } as never, { codeTtlMinutes: 10 } as never, 'chave');
  const codigo = { paraEmail: 'p@x.co', nome: 'Ana', codigo: '1234', idioma: new Idioma('pt-BR') };
  const convite = { paraEmail: 'p@x.co', nomeDeQuemConvida: 'Beto', viagem: 'Rio', token: 'tok', idioma: new Idioma('es') };
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    for (const n of ['log', 'warn', 'error'] as const) vi.spyOn(Logger.prototype, n).mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    process.env.NODE_ENV = env;
  });

  it('envia código e convite pela API HTTP com a chave', async () => {
    expect(await criar().enviarCodigoDeVerificacao({ ...codigo, proposito: 'recuperacao' })).toEqual({ entregue: true });
    await criar().enviarConvite(convite);
    await criar('').enviarConvite(convite);
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.resend.com/emails');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer chave');
    const corpo = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(corpo).toMatchObject({ from: 'MayahTrip <a@x>', to: ['p@x.co'] });
    expect(corpo.text).toContain('https://app/convite/tok');
    expect(JSON.parse(fetchMock.mock.calls[2][1].body).text).toContain('/convite/tok');
  });

  it('em desenvolvimento absorve a falha; em produção propaga', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403, text: async () => 'nao' });
    process.env.NODE_ENV = 'development';
    expect(await criar().enviarCodigoDeVerificacao(codigo)).toEqual({ entregue: false, codigoDev: '1234' });
    await expect(criar().enviarConvite(convite)).resolves.toBeUndefined();
    process.env.NODE_ENV = 'production';
    await expect(criar().enviarCodigoDeVerificacao(codigo)).rejects.toThrow('Resend HTTP 403: nao');
    await expect(criar().enviarConvite(convite)).rejects.toThrow('Resend HTTP 403');
    fetchMock.mockRejectedValue('x');
    await expect(criar().enviarConvite(convite)).rejects.toBe('x');
  });
});
