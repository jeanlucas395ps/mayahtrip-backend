import { describe, expect, it } from 'vitest';
import { baseDeUsername } from './conta-typeorm.repositorio';

describe('baseDeUsername (KAN-326)', () => {
  it('vira um @ legível, sem UUID', () => {
    expect(baseDeUsername('Jean Lucas')).toBe('jeanlucas');
    expect(baseDeUsername('jeanlucas395@gmail.com')).toBe('jeanlucas395');
    expect(baseDeUsername('Álvaro')).toBe('alvaro');
    expect(baseDeUsername('ab')).toBe('viajante');
    expect(baseDeUsername('Jean Lucas')).not.toMatch(/[0-9a-f]{8}$/);
  });
});
