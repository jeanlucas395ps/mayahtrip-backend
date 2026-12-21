import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GoogleValidadorTokenAdapter } from './google-validador-token.adapter';

const futuro = () => String(Math.floor(Date.now() / 1000) + 3600);
const base = () => ({
  sub: 's1',
  email: 'a@b.co',
  name: ' Ana ',
  email_verified: 'true',
  aud: 'web',
  iss: 'https://accounts.google.com',
  exp: futuro(),
});

describe('GoogleValidadorTokenAdapter', () => {
  const adapter = new GoogleValidadorTokenAdapter();
  const env = { ...process.env };
  const responder = (corpo: unknown, ok = true, status = 200) =>
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, status, json: async () => corpo }));

  beforeEach(() => {
    for (const k of ['GOOGLE_CLIENT_ID', 'GOOGLE_WEB_CLIENT_ID', 'GOOGLE_IOS_CLIENT_ID', 'GOOGLE_ANDROID_CLIENT_ID']) {
      delete process.env[k];
    }
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    process.env = { ...env };
  });

  it('recusa token quando nenhuma audiência está configurada (OWASP ASVS V2/V3)', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await adapter.validar('token-secreto')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(Logger.prototype.warn).toHaveBeenCalledWith('Google recusado: reason=missing_audience_config');
  });

  it('aceita id_token válido com audiência configurada e usa o e-mail se não houver nome', async () => {
    process.env.GOOGLE_CLIENT_ID = 'web';
    responder(base());
    expect(await adapter.validar('t')).toEqual({ sub: 's1', email: 'a@b.co', nome: 'Ana' });
    responder({ ...base(), name: undefined, email_verified: true });
    expect(await adapter.validar('t')).toMatchObject({ nome: 'a@b.co' });
    const url = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as URL;
    expect(url.searchParams.get('id_token')).toBe('t');
  });

  it('recusa HTTP de erro, dados incompletos, e-mail não verificado e iss inválido', async () => {
    process.env.GOOGLE_CLIENT_ID = 'web';
    responder({}, false, 400);
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), sub: '' });
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), email_verified: 'false' });
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), iss: 'https://evil.example.com' });
    expect(await adapter.validar('t')).toBeNull();
  });

  it('confere audiência (aud ou azp) inclusive via GOOGLE_WEB_CLIENT_ID e listas separadas por vírgula', async () => {
    process.env.GOOGLE_IOS_CLIENT_ID = ' ios-testflight , ios-dev ';
    process.env.GOOGLE_WEB_CLIENT_ID = 'web-alt';
    responder({ ...base(), aud: 'outro' });
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), aud: 'outro', azp: 'ios-testflight' });
    expect(await adapter.validar('t')).not.toBeNull();
    responder({ ...base(), aud: 'ios-dev' });
    expect(await adapter.validar('t')).not.toBeNull();
    responder({ ...base(), aud: 'web-alt' });
    expect(await adapter.validar('t')).not.toBeNull();
  });

  it('valida access_token via tokeninfo + userinfo para fallback Web', async () => {
    process.env.GOOGLE_CLIENT_ID = 'web';
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ sub: 's2', email: 'web@b.co', email_verified: 'true', aud: 'web', exp: futuro() }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ name: 'Jean Web' }),
      });
    vi.stubGlobal('fetch', fetchMock);

    expect(await adapter.validar('acc-tok', 'access_token')).toEqual({
      sub: 's2',
      email: 'web@b.co',
      nome: 'Jean Web',
    });
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('access_token')).toBe('acc-tok');
    expect(fetchMock.mock.calls[1][0]).toBe('https://www.googleapis.com/oauth2/v3/userinfo');
  });

  it('recusa token expirado ou sem exp sem vazar o token no log', async () => {
    process.env.GOOGLE_CLIENT_ID = 'web';
    responder({ ...base(), exp: '1' });
    expect(await adapter.validar('segredo-nao-logar')).toBeNull();
    responder({ ...base(), exp: undefined });
    expect(await adapter.validar('segredo-nao-logar')).toBeNull();
    const logs = (Logger.prototype.warn as unknown as ReturnType<typeof vi.fn>).mock.calls.flat().join(' ');
    expect(logs).toContain('reason=token_expired');
    expect(logs).not.toContain('segredo-nao-logar');
  });

  it('devolve null se a rede falhar', async () => {
    process.env.GOOGLE_CLIENT_ID = 'web';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rede')));
    expect(await adapter.validar('t')).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('texto'));
    expect(await adapter.validar('t')).toBeNull();
  });
});
