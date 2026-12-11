import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { MalaUseCase } from '../../application/mala.use-case';
import { FalhaMala, MalasLidas } from '../../domain/mala.port';
import { LoteMalaDto, NovoItemMalaDto, PatchItemMalaDto, VistantesDto } from './dto/mala.dto';

@ApiTags('trips')
@Controller('trips/:id/packing')
@UseGuards(AccessTokenGuard)
export class MalaController {
  constructor(@Inject(MalaUseCase) private readonly malas: MalaUseCase) {}

  @Get()
  listar(@Req() request: RequestComConta, @Param('id') id: string): Promise<MalasLidas> {
    return responder(this.malas.listar(request.contaId, id));
  }

  @Get('suggestions')
  sugerir(@Req() request: RequestComConta, @Param('id') id: string): Promise<{ items: { name: string; notes: string | null }[] }> {
    return responderSugestoes(this.malas.sugerir(request.contaId, id));
  }

  @Post(':participantId/items')
  @HttpCode(HttpStatus.CREATED)
  adicionar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('participantId') participantId: string,
    @Body(corpo(NovoItemMalaDto)) dto: NovoItemMalaDto,
  ): Promise<MalasLidas> {
    return responder(this.malas.adicionar(request.contaId, id, participantId, dto));
  }

  @Post(':participantId/items/lote')
  @HttpCode(HttpStatus.CREATED)
  adicionarLote(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('participantId') participantId: string,
    @Body(corpo(LoteMalaDto)) dto: LoteMalaDto,
  ): Promise<MalasLidas> {
    return responder(this.malas.adicionarLote(request.contaId, id, participantId, dto.items));
  }

  @Patch('items/:itemId')
  editar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body(corpo(PatchItemMalaDto)) dto: PatchItemMalaDto,
  ): Promise<MalasLidas> {
    const packed = dto.packed ?? dto.isPacked;
    const nome = dto.name?.trim() ?? '';
    if (!nome && typeof packed === 'boolean') {
      return responder(this.malas.marcar(request.contaId, id, itemId, packed));
    }
    if (!nome || typeof packed !== 'boolean') {
      throw new HttpException({ message: 'Diga o nome e se o item já está na mala.' }, HttpStatus.BAD_REQUEST);
    }
    return responder(this.malas.editar(request.contaId, id, itemId, { name: nome, quantity: dto.quantity, notes: dto.notes, isPacked: packed }));
  }

  @Delete('items/:itemId')
  remover(@Req() request: RequestComConta, @Param('id') id: string, @Param('itemId') itemId: string): Promise<MalasLidas> {
    return responder(this.malas.remover(request.contaId, id, itemId));
  }

  @Delete(':participantId')
  esvaziar(@Req() request: RequestComConta, @Param('id') id: string, @Param('participantId') participantId: string): Promise<MalasLidas> {
    return responder(this.malas.esvaziar(request.contaId, id, participantId));
  }

  @Put(':participantId/viewers')
  vistantes(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('participantId') participantId: string,
    @Body(corpo(VistantesDto)) dto: VistantesDto,
  ): Promise<MalasLidas> {
    return responder(this.malas.definirVistantes(request.contaId, id, participantId, dto.viewerParticipantIds));
  }
}

async function responderSugestoes(
  pedido: Promise<{ items: { name: string; notes: string | null }[] } | 'ausente'>,
): Promise<{ items: { name: string; notes: string | null }[] }> {
  const resultado = await pedido;
  if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  return resultado;
}

async function responder(pedido: Promise<MalasLidas | FalhaMala | 'ausente'>): Promise<MalasLidas> {
  const resultado = await pedido;
  if (typeof resultado === 'string') throw httpDe(resultado);
  return resultado;
}

function httpDe(falha: FalhaMala | 'ausente'): HttpException {
  if (falha === 'ausente') return new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'proibido') return new HttpException({ message: 'Você não mexe nesta mala.' }, HttpStatus.FORBIDDEN);
  if (falha === 'pessoa') return new HttpException({ message: 'Escolha alguém desta viagem.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'categoria') return new HttpException({ message: 'A mala não tem grupo.' }, HttpStatus.BAD_REQUEST);
  return new HttpException({ message: 'Item não encontrado.' }, HttpStatus.NOT_FOUND);
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
