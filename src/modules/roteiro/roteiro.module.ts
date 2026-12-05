import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { googlePlacesConfig } from '../../config/google-places.config';
import { redisConfig } from '../../config/redis.config';
import { AdminModule } from '../admin/admin.module';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MayaModule } from '../maya/maya.module';
import { NotificacaoModule } from '../notificacao/notificacao.module';
import { GeracaoProgressivaService } from './application/geracao-progressiva.service';
import { ResolucaoLugarService } from './application/resolucao-lugar.service';
import { RoteiroUseCase } from './application/roteiro.use-case';
import { CACHE_ROTEIRO_LUGAR } from './domain/cache-roteiro-lugar.port';
import { ROTEIRO } from './domain/roteiro.port';
import { RedisCacheRoteiroLugar } from './infrastructure/cache/redis-roteiro-lugar.adapter';
import { RoteiroPgRepositorio } from './infrastructure/persistence/roteiro-pg.repositorio';
import { RoteiroAdminController } from './interface/http/roteiro-admin.controller';
import { RoteiroController } from './interface/http/roteiro.controller';

@Module({
  imports: [
    IdentidadeModule,
    AdminModule,
    MayaModule,
    CatalogoModule,
    ConfigModule.forFeature(googlePlacesConfig),
    ConfigModule.forFeature(redisConfig),
    forwardRef(() => NotificacaoModule),
  ],
  controllers: [RoteiroController, RoteiroAdminController],
  providers: [
    RoteiroUseCase,
    GeracaoProgressivaService,
    ResolucaoLugarService,
    { provide: ROTEIRO, useClass: RoteiroPgRepositorio },
    { provide: CACHE_ROTEIRO_LUGAR, useClass: RedisCacheRoteiroLugar },
  ],
})
export class RoteiroModule {}
