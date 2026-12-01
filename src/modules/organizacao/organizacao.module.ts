import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { FinanceiroModule } from '../financeiro/financeiro.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { ComprasUseCase } from './application/compras.use-case';
import { DocumentosUseCase } from './application/documentos.use-case';
import { MalaUseCase } from './application/mala.use-case';
import { COMPRAS } from './domain/compras.port';
import { DOCUMENTOS } from './domain/documentos.port';
import { MALA } from './domain/mala.port';
import { ComprasPgRepositorio } from './infrastructure/persistence/compras-pg.repositorio';
import { DocumentosPgRepositorio } from './infrastructure/persistence/documentos-pg.repositorio';
import { MalaPgRepositorio } from './infrastructure/persistence/mala-pg.repositorio';
import { ComprasAdminController } from './interface/http/compras-admin.controller';
import { ComprasController } from './interface/http/compras.controller';
import { DocumentosAdminController } from './interface/http/documentos-admin.controller';
import { DocumentosController } from './interface/http/documentos.controller';
import { MalaTripAdminController } from './interface/http/mala-trip-admin.controller';
import { MalaController } from './interface/http/mala.controller';

@Module({
  imports: [IdentidadeModule, FinanceiroModule, AdminModule],
  controllers: [MalaController, ComprasController, DocumentosController, MalaTripAdminController, ComprasAdminController, DocumentosAdminController],
  providers: [
    MalaUseCase,
    ComprasUseCase,
    DocumentosUseCase,
    { provide: MALA, useClass: MalaPgRepositorio },
    { provide: COMPRAS, useClass: ComprasPgRepositorio },
    { provide: DOCUMENTOS, useClass: DocumentosPgRepositorio },
  ],
})
export class OrganizacaoModule {}
