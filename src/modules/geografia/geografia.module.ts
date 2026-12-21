import { Module } from '@nestjs/common';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MidiaModule } from '../midia/midia.module';
import { GeografiaUseCase } from './application/geografia.use-case';
import { GEOGRAFIA } from './domain/ports/geografia.port';
import { GeografiaPgRepositorio } from './infrastructure/persistence/geografia-pg.repositorio';
import { GeografiaController } from './interface/http/geografia.controller';

@Module({
  imports: [IdentidadeModule, MidiaModule, CatalogoModule],
  controllers: [GeografiaController],
  providers: [GeografiaUseCase, { provide: GEOGRAFIA, useClass: GeografiaPgRepositorio }],
  exports: [GEOGRAFIA, GeografiaUseCase],
})
export class GeografiaModule {}
