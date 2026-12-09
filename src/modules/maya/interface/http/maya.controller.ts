import { Body, Controller, Delete, Get, HttpCode, HttpException, HttpStatus, Inject, Param, Patch, Post, Query, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { MayaUseCase } from '../../application/maya.use-case';

class MensagemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  content!: string;

  @IsOptional()
  @IsUUID()
  tripId?: string;

  @IsOptional()
  @IsBoolean()
  limparContexto?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  contextScreen?: string;
}

class RenomearDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  title!: string;
}

class OpiniaoDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  feedbackText?: string;
}

@ApiTags('maya')
@Controller('maya')
@UseGuards(AccessTokenGuard)
export class MayaController {
  constructor(@Inject(MayaUseCase) private readonly maya: MayaUseCase) {}

  @Get('conversations')
  listar(@Req() request: RequestComConta, @Query('tripId') tripId?: string, @Query('cursor') cursor?: string, @Query('limit') limit?: string) {
    const viagem = tripId?.trim() || null;
    if (viagem) return this.maya.listarConversas(request.contaId, viagem);
    const n = Number(limit);
    return this.maya.historico(request.contaId, Number.isFinite(n) && n > 0 ? n : 20, cursor?.trim() || null);
  }

  @Post('conversations')
  @HttpCode(HttpStatus.CREATED)
  async abrir(@Req() request: RequestComConta, @Body(corpo(MensagemDto)) dto: MensagemDto) {
    return responder(this.maya.conversar(request.contaId, null, dto.content.trim(), dto.tripId?.trim() || null, opcoesDe(dto)));
  }

  @Post('conversations/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  continuar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(MensagemDto)) dto: MensagemDto) {
    return responder(this.maya.conversar(request.contaId, id, dto.content.trim(), dto.tripId?.trim() || null, opcoesDe(dto)));
  }

  @Patch('conversations/:id')
  async renomear(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(RenomearDto)) dto: RenomearDto) {
    const resultado = await this.maya.renomear(request.contaId, id, dto.title);
    if (resultado === 'invalido') throw new HttpException({ message: 'Título inválido.' }, HttpStatus.BAD_REQUEST);
    if (resultado === 'ausente') throw new HttpException({ message: 'Conversa não encontrada.' }, HttpStatus.NOT_FOUND);
    return { id };
  }

  @Delete('conversations/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagar(@Req() request: RequestComConta, @Param('id') id: string) {
    const resultado = await this.maya.apagar(request.contaId, id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Conversa não encontrada.' }, HttpStatus.NOT_FOUND);
  }

  @Get('conversations/:id')
  ler(@Req() request: RequestComConta, @Param('id') id: string) {
    return responder(this.maya.ler(request.contaId, id));
  }

  @Post('messages/:id/feedback')
  @HttpCode(HttpStatus.CREATED)
  opinar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(OpiniaoDto)) dto: OpiniaoDto) {
    return responder(this.maya.opinar(request.contaId, id, dto.rating ?? null, dto.feedbackText?.trim() || null));
  }
}

async function responder<T>(pedido: Promise<T | 'ausente' | 'sem-agente' | 'cota' | 'viagem' | 'consentimento'>): Promise<T> {
  const resultado = await pedido;
  if (resultado === 'consentimento') {
    throw new HttpException({ code: 'MAYA_CONSENT_REQUIRED' }, HttpStatus.FORBIDDEN);
  }
  if (resultado === 'ausente') throw new HttpException({ message: 'Conversa não encontrada.' }, HttpStatus.NOT_FOUND);
  if (resultado === 'sem-agente') throw new HttpException({ message: 'Nenhum agente ativo.' }, HttpStatus.CONFLICT);
  if (resultado === 'viagem') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  if (resultado === 'cota') {
    throw new HttpException(
      { message: 'Limite diário da Maya atingido. Assine o PRO ou volte amanhã.' },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
  return resultado;
}

function opcoesDe(dto: MensagemDto): { limparContexto?: boolean; contextScreen?: string | null } | undefined {
  if (!dto.limparContexto && !dto.contextScreen) return undefined;
  return { limparContexto: dto.limparContexto, contextScreen: dto.contextScreen?.trim() || null };
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
