import { Controller, Get, HttpException, HttpStatus, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { RoteiroUseCase } from '../../application/roteiro.use-case';
import { RoteiroLido } from '../../domain/roteiro.port';

@ApiTags('admin')
@Controller('admin/trips/:id/itinerary')
@UseGuards(AdminGuard)
export class RoteiroAdminController {
  constructor(@Inject(RoteiroUseCase) private readonly roteiros: RoteiroUseCase) {}

  @Get()
  async ler(@Param('id') id: string): Promise<RoteiroLido> {
    const resultado = await this.roteiros.lerComoAdmin(id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    return resultado;
  }
}
