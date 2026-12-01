import { Module, forwardRef } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { NotificacaoModule } from '../notificacao/notificacao.module';
import { FinanceiroUseCase } from './application/financeiro.use-case';
import { GastosUseCase } from './application/gastos.use-case';
import { CAMBIO, FINANCEIRO } from './domain/financeiro.port';
import { GASTOS } from './domain/gasto.port';
import { FrankfurterCambio } from './infrastructure/cambio/frankfurter-cambio.adapter';
import { FinanceiroPgRepositorio } from './infrastructure/persistence/financeiro-pg.repositorio';
import { GastosPgRepositorio } from './infrastructure/persistence/gastos-pg.repositorio';
import { FinanceiroController } from './interface/http/financeiro.controller';
import { GastosAdminController } from './interface/http/gastos-admin.controller';
import { GastosController } from './interface/http/gastos.controller';

@Module({
  imports: [IdentidadeModule, AdminModule, forwardRef(() => NotificacaoModule)],
  controllers: [FinanceiroController, GastosController, GastosAdminController],
  providers: [
    FinanceiroUseCase,
    GastosUseCase,
    { provide: 'FRANKFURTER_URL', useValue: process.env.FRANKFURTER_URL ?? 'https://api.frankfurter.app' },
    { provide: CAMBIO, useClass: FrankfurterCambio },
    { provide: FINANCEIRO, useClass: FinanceiroPgRepositorio },
    { provide: GASTOS, useClass: GastosPgRepositorio },
  ],
  exports: [FinanceiroUseCase, GastosUseCase],
})
export class FinanceiroModule {}
