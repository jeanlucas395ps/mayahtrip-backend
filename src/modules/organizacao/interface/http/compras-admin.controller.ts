import { Controller, Get, HttpException, HttpStatus, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { ComprasUseCase } from '../../application/compras.use-case';
import { ListaDeCompras } from '../../domain/compras.port';

@ApiTags('admin')
@Controller('admin/trips/:id/shopping')
@UseGuards(AdminGuard)
export class ComprasAdminController {
  constructor(@Inject(ComprasUseCase) private readonly compras: ComprasUseCase) {}

  @Get()
  async listar(@Param('id') id: string): Promise<ListaDeCompras> {
    const resultado = await this.compras.listarComoAdmin(id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    return resultado;
  }
}
