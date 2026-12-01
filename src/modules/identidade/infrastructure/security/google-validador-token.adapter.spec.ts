import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GoogleValidadorTokenAdapter } from './google-validador-token.adapter';

const futuro = () => String(Math.floor(Date.now() / 1000) + 3600);
const base = () => ({ sub: 's1', email: 'a@b.co', name: ' Ana ', email_verified: 'true', aud: 'web', exp: futuro() });

describe('GoogleValidadorTokenAdapter', () => {
  const adapter = new GoogleValidadorTokenAdapter();
  const env = { ...process.env };
  const responder = (corpo: unknown, ok = true, status = 200) =>
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok, status, json: async () => corpo }));

  beforeEach(() => {
    for (const k of ['GOOGLE_CLIENT_ID', 'GOOGLE_IOS_CLIENT_ID', 'GOOGLE_ANDROID_CLIENT_ID']) delete process.env[k];
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    process.env = { ...env };
  });

  it('aceita token válido sem audiência configurada e usa o e-mail se não houver nome', async () => {
    responder(base());
    expect(await adapter.validar('t')).toEqual({ sub: 's1', email: 'a@b.co', nome: 'Ana' });
    responder({ ...base(), name: undefined, email_verified: true });
    expect(await adapter.validar('t')).toMatchObject({ nome: 'a@b.co' });
    const url = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0] as URL;
    expect(url.searchParams.get('id_token')).toBe('t');
  });

  it('recusa HTTP de erro, dados incompletos e e-mail não verificado', async () => {
    responder({}, false, 400);
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), sub: '' });
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), email_verified: 'false' });
    expect(await adapter.validar('t')).toBeNull();
  });

  it('confere audiência (aud ou azp) quando configurada', async () => {
    process.env.GOOGLE_IOS_CLIENT_ID = ' ios ';
    responder({ ...base(), aud: 'outro' });
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), aud: 'outro', azp: 'ios' });
    expect(await adapter.validar('t')).not.toBeNull();
    responder({ ...base(), aud: 'ios' });
    expect(await adapter.validar('t')).not.toBeNull();
  });

  it('recusa token expirado ou sem exp', async () => {
    responder({ ...base(), exp: '1' });
    expect(await adapter.validar('t')).toBeNull();
    responder({ ...base(), exp: undefined });
    expect(await adapter.validar('t')).toBeNull();
  });

  it('devolve null se a rede falhar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rede')));
    expect(await adapter.validar('t')).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue('texto'));
    expect(await adapter.validar('t')).toBeNull();
  });
});
