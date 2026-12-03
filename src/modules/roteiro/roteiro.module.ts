import { Module, forwardRef } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MayaModule } from '../maya/maya.module';
import { NotificacaoModule } from '../notificacao/notificacao.module';
import { GeracaoProgressivaService } from './application/geracao-progressiva.service';
import { RoteiroUseCase } from './application/roteiro.use-case';
import { ROTEIRO } from './domain/roteiro.port';
import { RoteiroPgRepositorio } from './infrastructure/persistence/roteiro-pg.repositorio';
import { RoteiroAdminController } from './interface/http/roteiro-admin.controller';
import { RoteiroController } from './interface/http/roteiro.controller';

@Module({
  imports: [IdentidadeModule, AdminModule, MayaModule, forwardRef(() => NotificacaoModule)],
  controllers: [RoteiroController, RoteiroAdminController],
  providers: [
    RoteiroUseCase,
    GeracaoProgressivaService,
    { provide: ROTEIRO, useClass: RoteiroPgRepositorio },
  ],
})
export class RoteiroModule {}
