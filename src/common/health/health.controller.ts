import { Controller, Get, Header, HttpCode, HttpException, HttpStatus, Inject, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { DataSource } from 'typeorm';

/** Tempo máximo do ping ao Postgres na readiness. */
export const LIMITE_READY_MS = 1500;

/**
 * KAN-72: sondas públicas para uptime/orquestrador, fora da versão da API
 * (como /metrics) e fora do rate limit. Respostas mínimas: sem versão,
 * host ou detalhe de dependência (o diagnóstico rico segue no admin).
 */
@ApiTags('health')
@Controller({ path: 'health', version: VERSION_NEUTRAL })
@SkipThrottle()
export class HealthController {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  /** Liveness: processo vivo; não toca em dependências. */
  @Get()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  vivo(): { status: 'ok' } {
    return { status: 'ok' };
  }

  /** Readiness: Postgres responde a `SELECT 1` dentro do limite. */
  @Get('ready')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async pronto(): Promise<{ status: 'ready' }> {
    let timer: NodeJS.Timeout | undefined;
    const limite = new Promise<never>((_, rejeitar) => {
      timer = setTimeout(() => rejeitar(new Error('timeout')), LIMITE_READY_MS);
    });
    try {
      await Promise.race([this.dados.query('SELECT 1'), limite]);
      return { status: 'ready' };
    } catch {
      throw new HttpException({ status: 'unavailable' }, HttpStatus.SERVICE_UNAVAILABLE);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}
