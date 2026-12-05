import { Body, Controller, Delete, Get, HttpCode, HttpException, HttpStatus, Inject, Param, Post, Query, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { MayaIndisponivel, MayaUseCase, eIndisponivel } from '../../application/maya.use-case';
import { MAX_CARACTERES_MENSAGEM } from '../../domain/contexto-maya';
import { MENSAGEM_INVALIDA, erroMensagemMaya } from './mensagem-invalida';

/* KAN-197: 1-2000 caracteres (como o PHP); inválida → 422 com mensagem clara. */

class MensagemDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: MENSAGEM_INVALIDA })
  @MinLength(1, { message: MENSAGEM_INVALIDA })
  @MaxLength(MAX_CARACTERES_MENSAGEM, { message: MENSAGEM_INVALIDA })
  content!: string;

  @IsOptional()
  @IsUUID()
  tripId?: string;
}

class MensagemDaViagemDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: MENSAGEM_INVALIDA })
  @MinLength(1, { message: MENSAGEM_INVALIDA })
  @MaxLength(MAX_CARACTERES_MENSAGEM, { message: MENSAGEM_INVALIDA })
  content!: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Viagem com id inválido responde como inexistente (não vaza nada). */
function viagemValida(tripId: string): string {
  if (!UUID.test(tripId ?? '')) {
    throw new HttpException({ code: 'trip_not_found', message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  }
  return tripId;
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
  listar(@Req() request: RequestComConta, @Query('tripId') tripId?: string) {
    return this.maya.listarConversas(request.contaId, tripId?.trim() || null);
  }

  /** KAN-197: conversa da viagem; sem mensagens devolve as boas-vindas. */
  @Get('trips/:tripId/conversation')
  conversaDaViagem(@Req() request: RequestComConta, @Param('tripId') tripId: string) {
    return responder(this.maya.conversaDaViagem(request.contaId, viagemValida(tripId)));
  }

  /** KAN-197: envia mensagem na conversa (reaproveitada) da viagem. */
  @Post('trips/:tripId/messages')
  @HttpCode(HttpStatus.CREATED)
  enviarNaViagem(
    @Req() request: RequestComConta,
    @Param('tripId') tripId: string,
    @Body(corpoMensagem(MensagemDaViagemDto)) dto: MensagemDaViagemDto,
  ) {
    return responder(this.maya.conversar(request.contaId, null, dto.content, viagemValida(tripId)));
  }

  /** KAN-197: limpa o histórico da conversa da viagem. */
  @Delete('trips/:tripId/conversation')
  limparDaViagem(@Req() request: RequestComConta, @Param('tripId') tripId: string) {
    return responder(this.maya.limparDaViagem(request.contaId, viagemValida(tripId)));
  }

  @Post('conversations')
  @HttpCode(HttpStatus.CREATED)
  async abrir(@Req() request: RequestComConta, @Body(corpoMensagem(MensagemDto)) dto: MensagemDto) {
    return responder(this.maya.conversar(request.contaId, null, dto.content.trim(), dto.tripId?.trim() || null));
  }

  @Post('conversations/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  continuar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpoMensagem(MensagemDto)) dto: MensagemDto) {
    return responder(this.maya.conversar(request.contaId, id, dto.content.trim(), dto.tripId?.trim() || null));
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

type FalhaMaya = 'ausente' | 'sem-agente' | 'cota' | 'viagem' | MayaIndisponivel;

/** KAN-196: todo erro da Maya leva um `code` estável; falha da OpenAI vira 503 maya_unavailable. */
export async function responder<T>(pedido: Promise<T | FalhaMaya>): Promise<T> {
  const resultado = await pedido;
  if (resultado === 'ausente') {
    throw new HttpException({ code: 'conversation_not_found', message: 'Conversa não encontrada.' }, HttpStatus.NOT_FOUND);
  }
  if (resultado === 'sem-agente') {
    throw new HttpException({ code: 'agent_missing', message: 'Nenhum agente ativo.' }, HttpStatus.CONFLICT);
  }
  if (resultado === 'viagem') {
    throw new HttpException({ code: 'trip_not_found', message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  }
  if (resultado === 'cota') {
    throw new HttpException(
      { code: 'quota_exceeded', message: 'Limite diário da Maya atingido. Assine o PRO ou volte amanhã.' },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
  if (eIndisponivel(resultado)) {
    throw new HttpException(
      { code: resultado.erro, message: resultado.message, conversationId: resultado.conversationId },
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
  return resultado as T;
}

/** Corpo de mensagem: erro de validação → 422 com a mensagem clara (KAN-197 AC-O4). */
function corpoMensagem<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({
    expectedType: tipo,
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    exceptionFactory: erroMensagemMaya,
  });
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
