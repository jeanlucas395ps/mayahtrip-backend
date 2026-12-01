import { Controller, Get, HttpException, HttpStatus, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { MalaUseCase } from '../../application/mala.use-case';
import { MalasLidas } from '../../domain/mala.port';

/**
 * Admin lendo a mala de uma viagem específica (`admin/trips/:id/packing`) —
 * não confundir com `admin/packing` (catálogo de categorias/itens
 * sugeridos, em `MalaAdminController` no módulo `admin`).
 */
@ApiTags('admin')
@Controller('admin/trips/:id/packing')
@UseGuards(AdminGuard)
export class MalaTripAdminController {
  constructor(@Inject(MalaUseCase) private readonly malas: MalaUseCase) {}

  @Get()
  async listar(@Param('id') id: string): Promise<MalasLidas> {
    const resultado = await this.malas.listarComoAdmin(id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    return resultado;
  }
}
