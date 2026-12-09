import { Module, forwardRef } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { NotificacaoModule } from '../notificacao/notificacao.module';
import { GeracaoProgressivaService } from './application/geracao-progressiva.service';
import { HospedagemUseCase } from './application/hospedagem.use-case';
import { RoteiroUseCase } from './application/roteiro.use-case';
import { HOSPEDAGEM } from './domain/hospedagem.port';
import { ROTEIRO } from './domain/roteiro.port';
import { HospedagemPgRepositorio } from './infrastructure/persistence/hospedagem-pg.repositorio';
import { RoteiroPgRepositorio } from './infrastructure/persistence/roteiro-pg.repositorio';
import { HospedagemController } from './interface/http/hospedagem.controller';
import { RoteiroAdminController } from './interface/http/roteiro-admin.controller';
import { RoteiroController } from './interface/http/roteiro.controller';

@Module({
  imports: [IdentidadeModule, AdminModule, CatalogoModule, forwardRef(() => NotificacaoModule)],
  controllers: [RoteiroController, RoteiroAdminController, HospedagemController],
  providers: [
    RoteiroUseCase,
    HospedagemUseCase,
    GeracaoProgressivaService,
    { provide: ROTEIRO, useClass: RoteiroPgRepositorio },
    { provide: HOSPEDAGEM, useClass: HospedagemPgRepositorio },
  ],
})
export class RoteiroModule {}
