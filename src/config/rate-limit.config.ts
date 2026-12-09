import { registerAs } from '@nestjs/config';

export interface RateLimitConfig {
  /**
   * Teto do guard único (spec 048). 600/min cobre carga de mídia do
   * roteiro (várias imagens em paralelo) sem barrar a sessão.
   */
  limite: number;
  janelaMs: number;
}

export const rateLimitConfig = registerAs(
  'rateLimit',
  (): RateLimitConfig => ({
    limite: Number(process.env.RATE_LIMIT_LIMITE ?? 600),
    janelaMs: Number(process.env.RATE_LIMIT_JANELA_MS ?? 60_000),
  }),
);
