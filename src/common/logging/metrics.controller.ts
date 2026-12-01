import { Controller, Get, Header, Inject, NotFoundException, Req, VERSION_NEUTRAL } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { metricsAberto } from './metrics-acesso';
import { MetricsService } from './metrics.service';

/** Scrape do Prometheus (OBSERVABILITY.md). Fora da versão da API de produto. */
@Controller({ path: 'metrics', version: VERSION_NEUTRAL })
@SkipThrottle()
export class MetricsController {
  constructor(@Inject(MetricsService) private readonly metrics: MetricsService) {}

  @Get()
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  async get(@Req() req?: Request): Promise<string> {
    const authorization = req?.header?.('authorization');
    if (!metricsAberto(process.env.NODE_ENV, process.env.METRICS_TOKEN, authorization, req?.ip)) {
      throw new NotFoundException();
    }
    return this.metrics.metricsText();
  }
}
