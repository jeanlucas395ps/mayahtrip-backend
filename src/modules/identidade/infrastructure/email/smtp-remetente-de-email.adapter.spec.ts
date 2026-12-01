import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Idioma } from '../../domain/value-objects/idioma.vo';

const mocks = vi.hoisted(() => ({ createTransport: vi.fn() }));
vi.mock('nodemailer', () => ({ createTransport: mocks.createTransport }));

import { SmtpRemetenteDeEmailAdapter } from './smtp-remetente-de-email.adapter';

describe('SmtpRemetenteDeEmailAdapter', () => {
  const verify = vi.fn();
  const sendMail = vi.fn();
  const env = process.env.NODE_ENV;
  const config = (extra: Record<string, unknown> = {}) => ({ host: 'smtp.x', port: 465, user: 'u', password: 'p', from: 'MayahTrip <a@x>', publicAppUrl: 'https://app/', ...extra });
  const criar = (extra: Record<string, unknown> = {}) => new SmtpRemetenteDeEmailAdapter(config(extra) as never, { codeTtlMinutes: 10 } as never);
  const codigo = { paraEmail: 'p@x.co', nome: 'Ana', codigo: '1234', idioma: new Idioma('pt-BR') };
  const convite = { paraEmail: 'p@x.co', nomeDeQuemConvida: 'Beto', viagem: 'Rio', token: 'tok', idioma: new Idioma('en') };

  beforeEach(() => {
    verify.mockReset().mockResolvedValue(true);
    sendMail.mockReset().mockResolvedValue({ messageId: 'm1' });
    mocks.createTransport.mockReset().mockImplementation(() => ({ verify, sendMail }));
    for (const n of ['log', 'warn', 'error'] as const) vi.spyOn(Logger.prototype, n).mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    process.env.NODE_ENV = env;
  });

  it('envia o código e reaproveita o transportador', async () => {
    const a = criar();
    expect(await a.enviarCodigoDeVerificacao(codigo)).toEqual({ entregue: true });
    await a.enviarCodigoDeVerificacao({ ...codigo, proposito: 'recuperacao' });
    expect(mocks.createTransport).toHaveBeenCalledTimes(1);
    expect(mocks.createTransport.mock.calls[0][0]).toMatchObject({ port: 465, secure: true, requireTLS: false, auth: { user: 'u', pass: 'p' } });
    expect(sendMail.mock.calls[0][0]).toMatchObject({ to: 'p@x.co', from: 'MayahTrip <a@x>' });
    expect(sendMail.mock.calls[0][0].text).toContain('Ana');
  });

  it('cai para a porta alternativa e avisa SMTP sem credenciais', async () => {
    verify.mockRejectedValueOnce(new Error('timeout')).mockResolvedValue(true);
    await criar({ port: 587, user: '' }).enviarCodigoDeVerificacao(codigo);
    expect(mocks.createTransport.mock.calls.map((c) => c[0].port)).toEqual([587, 465]);
    expect(mocks.createTransport.mock.calls[0][0]).toMatchObject({ requireTLS: true, auth: undefined });
  });

  it('refaz o transportador uma vez se o envio falhar', async () => {
    sendMail.mockRejectedValueOnce(new Error('ETIMEDOUT'));
    expect(await criar().enviarCodigoDeVerificacao(codigo)).toEqual({ entregue: true });
    expect(mocks.createTransport).toHaveBeenCalledTimes(2);
  });

  it('em desenvolvimento, devolve o código quando o SMTP está fora; em produção, propaga', async () => {
    verify.mockRejectedValue(Object.assign(new Error('fora'), { code: 'ETIMEDOUT' }));
    process.env.NODE_ENV = 'development';
    expect(await criar().enviarCodigoDeVerificacao(codigo)).toEqual({ entregue: false, codigoDev: '1234' });
    await expect(criar().enviarConvite(convite)).resolves.toBeUndefined();
    process.env.NODE_ENV = 'production';
    await expect(criar().enviarCodigoDeVerificacao(codigo)).rejects.toThrow('fora');
    await expect(criar().enviarConvite(convite)).rejects.toThrow('fora');
  });

  it('trata falha que não é Error', async () => {
    verify.mockRejectedValue('texto');
    process.env.NODE_ENV = 'development';
    const a = criar();
    expect(await a.enviarCodigoDeVerificacao(codigo)).toMatchObject({ entregue: false });
    process.env.NODE_ENV = 'production';
    await expect(criar().enviarCodigoDeVerificacao(codigo)).rejects.toThrow('SMTP indisponível');
  });

  it('monta o link do convite com e sem URL pública', async () => {
    await criar().enviarConvite(convite);
    expect(sendMail.mock.calls[0][0].text).toContain('https://app/convite/tok');
    await criar({ publicAppUrl: '' }).enviarConvite(convite);
    expect(sendMail.mock.calls[1][0].text).toContain('/convite/tok');
  });
});
