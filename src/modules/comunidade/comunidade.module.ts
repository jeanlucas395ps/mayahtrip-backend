import { Module } from '@nestjs/common';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { NotificacaoModule } from '../notificacao/notificacao.module';
import { ComunidadeUseCase } from './application/comunidade.use-case';
import { COMUNIDADE } from './domain/comunidade.port';
import { ComunidadePgRepositorio } from './infrastructure/persistence/comunidade-pg.repositorio';
import { ComunidadeController } from './interface/http/comunidade.controller';
import { SuporteController } from './interface/http/suporte.controller';

@Module({
  imports: [IdentidadeModule, NotificacaoModule, CatalogoModule],
  controllers: [ComunidadeController, SuporteController],
  providers: [ComunidadeUseCase, { provide: COMUNIDADE, useClass: ComunidadePgRepositorio }],
})
export class ComunidadeModule {}
