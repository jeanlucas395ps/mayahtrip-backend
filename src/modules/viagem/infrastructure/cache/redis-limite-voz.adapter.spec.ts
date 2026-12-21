import { afterEach, describe, expect, it } from 'vitest';
import { RedisLimiteVozAdapter } from './redis-limite-voz.adapter';

describe('RedisLimiteVozAdapter', () => {
  const redisOriginal = process.env.REDIS_URL;
  const limiteOriginal = process.env.VOICE_DRAFT_DAILY_LIMIT;

  afterEach(() => {
    if (redisOriginal === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = redisOriginal;
    if (limiteOriginal === undefined) delete process.env.VOICE_DRAFT_DAILY_LIMIT;
    else process.env.VOICE_DRAFT_DAILY_LIMIT = limiteOriginal;
  });

  it('aplica limite diário por usuário (20/dia) em memória quando REDIS_URL está ausente', async () => {
    delete process.env.REDIS_URL;
    delete process.env.VOICE_DRAFT_DAILY_LIMIT;
    const adapter = new RedisLimiteVozAdapter();

    for (let i = 1; i <= 20; i += 1) {
      const r = await adapter.consumir('conta-1', '2026-12-21');
      expect(r.permitido).toBe(true);
      expect(r.usados).toBe(i);
      expect(r.limite).toBe(20);
    }

    const bloqueado = await adapter.consumir('conta-1', '2026-12-21');
    expect(bloqueado.permitido).toBe(false);
    expect(bloqueado.usados).toBe(21);
    expect(bloqueado.restantes).toBe(0);

    // Outro usuário não é afetado
    const outro = await adapter.consumir('conta-2', '2026-12-21');
    expect(outro.permitido).toBe(true);
    expect(outro.usados).toBe(1);
  });
});
