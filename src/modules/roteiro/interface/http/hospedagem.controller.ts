import { Body, Controller, Delete, Get, HttpCode, HttpException, HttpStatus, Inject, Param, Patch, Post, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { currentLocale } from '../../../../common/i18n/locale-context';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { HospedagemUseCase } from '../../application/hospedagem.use-case';
import { HospedagemLida, ResultadoHospedagem } from '../../domain/hospedagem.port';
import { mensagemEstadia, MotivoEstadia } from '../../domain/estadia';
import { HospedagemDto, HospedagemPatchDto } from './dto/hospedagem.dto';

@ApiTags('trips')
@Controller('trips/:id/lodgings')
@UseGuards(AccessTokenGuard)
export class HospedagemController {
  constructor(@Inject(HospedagemUseCase) private readonly hospedagens: HospedagemUseCase) {}

  @Get()
  async listar(@Req() request: RequestComConta, @Param('id') id: string): Promise<HospedagemLida[]> {
    const lista = await this.hospedagens.listar(request.contaId, id);
    if (lista === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    return lista;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  criar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(HospedagemDto)) dto: HospedagemDto): Promise<HospedagemLida> {
    return responder(this.hospedagens.criar(request.contaId, id, dto));
  }

  @Patch(':lodgingId')
  atualizar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('lodgingId') lodgingId: string,
    @Body(corpo(HospedagemPatchDto)) dto: HospedagemPatchDto,
  ): Promise<HospedagemLida> {
    return responder(this.hospedagens.atualizar(request.contaId, id, lodgingId, dto));
  }

  @Delete(':lodgingId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remover(@Req() request: RequestComConta, @Param('id') id: string, @Param('lodgingId') lodgingId: string): Promise<void> {
    const resultado = await this.hospedagens.remover(request.contaId, id, lodgingId);
    if (resultado === 'ok') return;
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    if (resultado === 'semEdicao') throw new HttpException({ message: 'Você não pode editar o roteiro.' }, HttpStatus.FORBIDDEN);
    throw new HttpException({ message: 'Hospedagem não encontrada.' }, HttpStatus.NOT_FOUND);
  }
}

async function responder(pedido: Promise<ResultadoHospedagem>): Promise<HospedagemLida> {
  const resultado = await pedido;
  if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  if (resultado === 'semEdicao') throw new HttpException({ message: 'Você não pode editar o roteiro.' }, HttpStatus.FORBIDDEN);
  if (resultado === 'hospedagem') throw new HttpException({ message: 'Hospedagem não encontrada.' }, HttpStatus.NOT_FOUND);
  if (typeof resultado === 'object' && 'falha' in resultado) {
    const motivo: MotivoEstadia = resultado.falha === 'estadiaOrdem' ? 'ordem' : 'datas';
    throw new HttpException({ message: mensagemEstadia(currentLocale(), motivo) }, HttpStatus.UNPROCESSABLE_ENTITY);
  }
  if (resultado.warnings?.length) {
    return { ...resultado, warnings: resultado.warnings.map((codigo) => mensagemEstadia(currentLocale(), codigo === 'manuaisFora' ? 'manuaisFora' : 'datas')) };
  }
  return resultado;
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
