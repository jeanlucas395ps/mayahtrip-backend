import { describe, expect, it } from 'vitest';
import { SistemaRelogioAdapter } from './sistema-relogio.adapter';

describe('SistemaRelogioAdapter', () => {
  it('devolve a hora atual do sistema a cada chamada', () => {
    const antes = Date.now();
    const agora = new SistemaRelogioAdapter().agora();
    expect(agora).toBeInstanceOf(Date);
    expect(agora.getTime()).toBeGreaterThanOrEqual(antes);
    expect(agora.getTime()).toBeLessThanOrEqual(Date.now());
  });
});
