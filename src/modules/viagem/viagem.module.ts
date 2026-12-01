import { Module } from '@nestjs/common';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MidiaModule } from '../midia/midia.module';
import { ViagemUseCase } from './application/viagem.use-case';
import { VIAGEM } from './domain/ports/viagem.port';
import { ViagemPgRepositorio } from './infrastructure/persistence/viagem-pg.repositorio';
import { ConviteController, ViagemController } from './interface/http/viagem.controller';

@Module({
  imports: [IdentidadeModule, MidiaModule],
  controllers: [ViagemController, ConviteController],
  providers: [ViagemUseCase, { provide: VIAGEM, useClass: ViagemPgRepositorio }],
})
export class ViagemModule {}
