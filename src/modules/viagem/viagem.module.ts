import { Module } from '@nestjs/common';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { GeografiaModule } from '../geografia/geografia.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MayaModule } from '../maya/maya.module';
import { MidiaModule } from '../midia/midia.module';
import { NotificacaoModule } from '../notificacao/notificacao.module';
import { RascunhoVozUseCase } from './application/rascunho-voz.use-case';
import { ViagemUseCase } from './application/viagem.use-case';
import { LIMITE_VOZ } from './domain/ports/limite-voz.port';
import { VIAGEM } from './domain/ports/viagem.port';
import { RedisLimiteVozAdapter } from './infrastructure/cache/redis-limite-voz.adapter';
import { ViagemPgRepositorio } from './infrastructure/persistence/viagem-pg.repositorio';
import { RascunhoVozController } from './interface/http/rascunho-voz.controller';
import { ConviteController, PublicViagemController, ViagemController } from './interface/http/viagem.controller';

@Module({
  imports: [IdentidadeModule, MidiaModule, NotificacaoModule, MayaModule, GeografiaModule, CatalogoModule],
  controllers: [ViagemController, ConviteController, PublicViagemController, RascunhoVozController],
  providers: [
    ViagemUseCase,
    RascunhoVozUseCase,
    { provide: VIAGEM, useClass: ViagemPgRepositorio },
    { provide: LIMITE_VOZ, useClass: RedisLimiteVozAdapter },
  ],
})
export class ViagemModule {}
