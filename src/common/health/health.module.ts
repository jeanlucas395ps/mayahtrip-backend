import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

/** KAN-72: GET /health (liveness) e GET /health/ready (readiness). */
@Module({ controllers: [HealthController] })
export class HealthModule {}
