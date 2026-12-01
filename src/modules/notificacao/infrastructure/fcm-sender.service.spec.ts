import { generateKeyPairSync } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FcmSenderService } from './fcm-sender.service';

const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

describe('FcmSenderService', () => {
  const fetchMock = vi.fn();
  const query = vi.fn();
  const envOriginal = { ...process.env };

  const servico = () => new FcmSenderService({ query } as never);

  beforeEach(() => {
    fetchMock.mockReset();
    query.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    process.env.FCM_PROJECT_ID = 'proj';
    process.env.FCM_CLIENT_EMAIL = 'svc@proj.iam';
    process.env.FCM_PRIVATE_KEY = privateKey.replace(/\n/g, '\\n');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...envOriginal };
  });

  const oauth = (ok = true, corpo: unknown = { access_token: 'tok', expires_in: 3600 }) =>
    fetchMock.mockResolvedValueOnce({ ok, status: ok ? 200 : 401, json: async () => corpo });
  const envio = (ok = true) =>
    fetchMock.mockResolvedValueOnce({ ok, status: ok ? 200 : 500, text: async () => 'x'.repeat(300) });

  it('sem credenciais não faz nada', async () => {
    delete process.env.FCM_PROJECT_ID;
    const s = servico();
    expect(s.configurado()).toBe(false);
    expect(await s.processarPendentes()).toBe(0);
    expect(query).not.toHaveBeenCalled();
  });

  it('envia o push, reaproveita o token OAuth e marca como enviado', async () => {
    const s = servico();
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM notification.notification_deliveries d')) {
        return [
          { id: 'd1', notification_id: 'n1', user_id: 'u1', title: 'T', message: null, payload: '{"a":1,"b":null}' },
          { id: 'd2', notification_id: 'n2', user_id: 'u1', title: 'T', message: 'M', payload: { x: 2 } },
        ];
      }
      if (sql.includes('device_push_tokens') && sql.includes('SELECT')) return [{ id: 't1', push_token: 'tk1' }];
      return [];
    });
    oauth();
    envio();
    envio();
    expect(await s.processarPendentes()).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const corpo = JSON.parse(fetchMock.mock.calls[1][1].body as string);
    expect(corpo.message).toMatchObject({ token: 'tk1', data: { a: '1', b: '' }, notification: { body: '' } });
    expect(query.mock.calls.some(([sql, args]) => String(sql).includes('SET status = $2') && args[1] === 'sent')).toBe(true);
  });

  it('marca falha sem token ativo, com erro do FCM e com erro do OAuth', async () => {
    const linhas = (id: string, payload: unknown) => ({ id, notification_id: 'n', user_id: 'u', title: 't', message: 'm', payload });
    let etapa = 0;
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM notification.notification_deliveries d')) {
        return [linhas('d1', null), linhas('d2', 'não é json')];
      }
      if (sql.includes('FROM notification.device_push_tokens')) {
        etapa += 1;
        return etapa === 1 ? [] : [{ id: 't', push_token: 'tk' }];
      }
      return [];
    });
    oauth();
    envio(false);
    const s = servico();
    expect(await s.processarPendentes()).toBe(0);
    const falhas = query.mock.calls.filter(([sql, args]) => String(sql).includes('SET status = $2') && args[1] === 'failed');
    expect(falhas.map(([, args]) => args[2])).toEqual([
      'Sem device token ativo',
      expect.stringContaining('HTTP 500'),
    ]);
  });

  it('marca falha quando o OAuth responde erro', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM notification.notification_deliveries d')) {
        return [{ id: 'd1', notification_id: 'n', user_id: 'u', title: 't', message: 'm', payload: {} }];
      }
      if (sql.includes('FROM notification.device_push_tokens')) return [{ id: 't', push_token: 'tk' }];
      return [];
    });
    oauth(false);
    expect(await servico().processarPendentes()).toBe(0);
    expect(query.mock.calls.some(([, args]) => args?.[2] === 'OAuth FCM HTTP 401')).toBe(true);
  });

  it('falha do OAuth sem access_token e erro não-Error', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM notification.notification_deliveries d')) {
        return [{ id: 'd1', notification_id: 'n', user_id: 'u', title: 't', message: 'm', payload: {} }];
      }
      if (sql.includes('FROM notification.device_push_tokens')) return [{ id: 't', push_token: 'tk' }];
      return [];
    });
    oauth(true, {});
    expect(await servico().processarPendentes()).toBe(0);
    fetchMock.mockRejectedValueOnce('rede');
    expect(await servico().processarPendentes()).toBe(0);
  });

  it('renova o token OAuth quando expira', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM notification.notification_deliveries d')) {
        return [{ id: 'd1', notification_id: 'n', user_id: 'u', title: 't', message: 'm', payload: {} }];
      }
      if (sql.includes('FROM notification.device_push_tokens')) return [{ id: 't', push_token: 'tk' }];
      return [];
    });
    oauth(true, { access_token: 'a', expires_in: 1 });
    envio();
    oauth(true, { access_token: 'b' });
    envio();
    const s = servico();
    expect(await s.processarPendentes()).toBe(1);
    expect(await s.processarPendentes()).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
