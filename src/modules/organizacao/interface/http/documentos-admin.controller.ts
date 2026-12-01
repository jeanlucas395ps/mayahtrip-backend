import { Controller, Get, HttpException, HttpStatus, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { DocumentosUseCase } from '../../application/documentos.use-case';
import { DocumentosLidos } from '../../domain/documentos.port';

@ApiTags('admin')
@Controller('admin/trips/:id/documents')
@UseGuards(AdminGuard)
export class DocumentosAdminController {
  constructor(@Inject(DocumentosUseCase) private readonly documentos: DocumentosUseCase) {}

  @Get()
  async listar(@Param('id') id: string): Promise<DocumentosLidos> {
    const resultado = await this.documentos.listarComoAdmin(id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    return resultado;
  }
}
