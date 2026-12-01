import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { redisConfig } from '../../config/redis.config';
import { unsplashConfig } from '../../config/unsplash.config';
import { UNSPLASH } from './domain/ports/unsplash.port';
import { UnsplashHttpCliente } from './infrastructure/unsplash.cliente';
import { MidiaController } from './interface/http/midia.controller';

@Module({
  imports: [ConfigModule.forFeature(unsplashConfig), ConfigModule.forFeature(redisConfig)],
  controllers: [MidiaController],
  providers: [{ provide: UNSPLASH, useClass: UnsplashHttpCliente }],
  exports: [UNSPLASH],
})
export class MidiaModule {}
