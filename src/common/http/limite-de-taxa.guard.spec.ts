import { Reflector } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { describe, expect, it } from 'vitest';
import { LimiteDeTaxaGuard } from './limite-de-taxa.guard';

describe('LimiteDeTaxaGuard', () => {
  it('é um ThrottlerGuard montado com o Reflector do próprio módulo', async () => {
    const guard = new LimiteDeTaxaGuard({ throttlers: [{ limit: 2, ttl: 1000 }] }, { increment: async () => ({ totalHits: 1, timeToExpire: 1, isBlocked: false, timeToBlockExpire: 0 }) } as never, new Reflector());
    expect(guard).toBeInstanceOf(ThrottlerGuard);
    await expect(guard.onModuleInit()).resolves.toBeUndefined();
  });
});
