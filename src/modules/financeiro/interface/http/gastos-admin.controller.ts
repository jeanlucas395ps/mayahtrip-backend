import { Controller, Get, HttpException, HttpStatus, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { GastosUseCase } from '../../application/gastos.use-case';
import { PainelDeGastos } from '../../domain/gasto.port';

@ApiTags('admin')
@Controller('admin/trips/:id/expenses')
@UseGuards(AdminGuard)
export class GastosAdminController {
  constructor(@Inject(GastosUseCase) private readonly gastos: GastosUseCase) {}

  @Get()
  async painel(@Param('id') id: string): Promise<PainelDeGastos> {
    const resultado = await this.gastos.painelComoAdmin(id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    if (typeof resultado === 'string') throw new HttpException({ message: 'Não foi possível carregar os gastos.' }, HttpStatus.BAD_REQUEST);
    return resultado;
  }
}
