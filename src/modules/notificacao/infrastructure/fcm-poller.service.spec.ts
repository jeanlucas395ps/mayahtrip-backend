import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FcmPollerService } from './fcm-poller.service';

describe('FcmPollerService', () => {
  const fcm = { configurado: vi.fn(), processarPendentes: vi.fn() };
  let poller: FcmPollerService;

  beforeEach(() => {
    vi.useFakeTimers();
    for (const mock of Object.values(fcm)) mock.mockReset();
    fcm.processarPendentes.mockResolvedValue(undefined);
    poller = new FcmPollerService(fcm as never);
  });
  afterEach(() => {
    poller.onModuleDestroy();
    vi.useRealTimers();
  });

  it('sem FCM configurado não agenda nada (push fica pendente)', async () => {
    fcm.configurado.mockReturnValue(false);
    poller.onModuleInit();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fcm.processarPendentes).not.toHaveBeenCalled();
  });

  it('com FCM configurado processa aos 3 s e depois a cada 15 s', async () => {
    fcm.configurado.mockReturnValue(true);
    poller.onModuleInit();
    expect(fcm.processarPendentes).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(fcm.processarPendentes).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(12_000);
    expect(fcm.processarPendentes).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(fcm.processarPendentes).toHaveBeenCalledTimes(3);
  });

  it('falha do processamento (Error ou outro valor) não derruba o poller', async () => {
    fcm.configurado.mockReturnValue(true);
    fcm.processarPendentes.mockRejectedValueOnce(new Error('fcm fora')).mockRejectedValueOnce('texto');
    poller.onModuleInit();
    await vi.advanceTimersByTimeAsync(3_000);
    await vi.advanceTimersByTimeAsync(15_000);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(fcm.processarPendentes).toHaveBeenCalledTimes(3);
  });

  it('ao destruir o módulo o intervalo para; destruir sem ter iniciado é inofensivo', async () => {
    poller.onModuleDestroy();
    fcm.configurado.mockReturnValue(true);
    poller.onModuleInit();
    poller.onModuleDestroy();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(fcm.processarPendentes).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fcm.processarPendentes).toHaveBeenCalledTimes(1);
  });
});
