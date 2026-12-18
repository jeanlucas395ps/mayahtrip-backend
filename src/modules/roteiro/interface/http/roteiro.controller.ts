import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  MessageEvent,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Sse,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { DataSource } from 'typeorm';
import { currentLocale } from '../../../../common/i18n/locale-context';
import { consentimentoVigente } from '../../../identidade/domain/consentimento-maya';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { RoteiroUseCase } from '../../application/roteiro.use-case';
import { mensagemCidadesDoDia, MotivoCidadesDoDia } from '../../domain/cidades-do-dia';
import { contextoDoDia, ContextoDiaLido } from '../../domain/contexto-dia';
import { mensagemDeErroGeracao } from '../../domain/progresso-geracao';
import { FalhaCidadesLista, FalhaRoteiro, FalhaTransporte, GeracaoLida, ResultadoCidades, ResultadoParada, RoteiroLido } from '../../domain/roteiro.port';
import { calcularRotaGoogle, estimativaRotaFallback } from '../../domain/rota-google';
import { mensagemTransporte, MotivoTransporte } from '../../domain/transporte';
import {
  CidadeDoDiaDto,
  CidadesDoDiaDto,
  DeslocamentoDto,
  DiaDto,
  GerarDto,
  AlternativaParadaDto,
  ImportarConfirmarDto,
  ImportarPreviaDto,
  ParadaDto,
  RotaDto,
  PlanejamentoParadaDto,
  ReordenarParadasDto,
  RestaurarParadaDto,
} from './dto/roteiro.dto';

@ApiTags('trips')
@Controller('trips/:id/itinerary')
@UseGuards(AccessTokenGuard)
export class RoteiroController {
  constructor(
    @Inject(RoteiroUseCase) private readonly roteiros: RoteiroUseCase,
    @Inject(DataSource) private readonly dados: DataSource,
  ) {}

  /** KAN-234: tempo (Open-Meteo) e feriado nacional (Nager.Date) do dia. */
  @Get('context')
  contexto(@Query('city') city?: string, @Query('date') date?: string): Promise<ContextoDiaLido> {
    return contextoDoDia({ cidade: city ?? '', data: date ?? '' });
  }

  /** KAN-301: `?day=2` devolve só o dia 2. Sem query, o roteiro inteiro. */
  @Get()
  async ler(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Query('day') day?: string,
  ): Promise<RoteiroLido> {
    const dia = diaPedido(day);
    return responder(
      dia == null ? this.roteiros.ler(request.contaId, id) : this.roteiros.ler(request.contaId, id, dia),
    );
  }

  @Post('days')
  @HttpCode(HttpStatus.CREATED)
  async criarDia(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(DiaDto)) dto: DiaDto): Promise<RoteiroLido> {
    return responder(this.roteiros.criarDia(request.contaId, id, dto));
  }

  @Patch('days/:dayId/city')
  async definirCidade(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('dayId') dayId: string,
    @Body(corpo(CidadeDoDiaDto)) dto: CidadeDoDiaDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.definirCidadeDoDia(request.contaId, id, dayId, dto.cityName));
  }

  /** KAN-243: lista ordenada. Vazio = dia sem cidade. */
  @Put('days/:dayId/cities')
  async definirCidades(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('dayId') dayId: string,
    @Body(corpo(CidadesDoDiaDto)) dto: CidadesDoDiaDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.definirCidadesDoDia(request.contaId, id, dayId, dto.destinationIds));
  }

  @Post('days/:dayId/stops')
  @HttpCode(HttpStatus.CREATED)
  async criarParada(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('dayId') dayId: string,
    @Body(corpo(ParadaDto)) dto: ParadaDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.criarParada(request.contaId, id, dayId, dto));
  }

  @Post('days/:dayId/transfers')
  @HttpCode(HttpStatus.CREATED)
  async criarDeslocamento(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('dayId') dayId: string,
    @Body(corpo(DeslocamentoDto)) dto: DeslocamentoDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.criarDeslocamento(request.contaId, id, dayId, dto));
  }

  @Post('generate')
  @HttpCode(HttpStatus.ACCEPTED)
  async gerar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Body(corpo(GerarDto)) dto: GerarDto,
    @Headers('idempotency-key') chave?: string,
  ): Promise<GeracaoLida> {
    const normalizada = normalizarChave(chave);
    if (normalizada === 'invalida') throw new HttpException({ message: 'A chave de idempotência é inválida.' }, HttpStatus.BAD_REQUEST);
    const aceite = await this.dados.query<{ maya_ai_consent: unknown }[]>(
      `SELECT maya_ai_consent FROM identity.user_preferences WHERE user_id = $1`,
      [request.contaId],
    );
    if (!consentimentoVigente(aceite[0]?.maya_ai_consent)) {
      throw new HttpException({ code: 'MAYA_CONSENT_REQUIRED' }, HttpStatus.FORBIDDEN);
    }
    return responderGeracao(this.roteiros.gerar(request.contaId, id, dto ?? {}, normalizada));
  }

  /** Grill 0003: stream progressivo da geração (`titles` → `stop_ready` → `done`). */
  @Sse('generate/:jobId/stream')
  async streamGeracao(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('jobId') jobId: string,
  ): Promise<Observable<MessageEvent>> {
    const jobs = await this.dados.query<{ id: string }[]>(
      `SELECT j.id
       FROM itinerary.itinerary_generation_jobs j
       JOIN travel.trips t ON t.id = j.trip_id AND t.deleted_at IS NULL
       LEFT JOIN travel.trip_participants p
         ON p.trip_id = t.id AND p.user_id = $3 AND p.removed_at IS NULL
       WHERE j.id = $1 AND j.trip_id = $2
         AND (t.owner_user_id = $3 OR p.id IS NOT NULL)`,
      [jobId, id, request.contaId],
    );
    if (jobs.length === 0) {
      throw new HttpException({ message: 'Job de geração não encontrado.' }, HttpStatus.NOT_FOUND);
    }
    await this.roteiros.rehidratarGeracao(jobId);
    return new Observable<MessageEvent>((subscriber) => {
      const off = this.roteiros.ouvirGeracao(jobId, (evento) => {
        subscriber.next({ data: evento } as MessageEvent);
        if (evento.type === 'done' || evento.type === 'error') {
          subscriber.complete();
        }
      });
      return () => off();
    });
  }

  /** KAN-228: proposta a partir de texto ou PDF. O arquivo não é armazenado. */
  @Post('import/preview')
  async preverImportacao(@Body(corpo(ImportarPreviaDto)) dto: ImportarPreviaDto) {
    const proposta = this.roteiros.preverImportacao(dto);
    if (proposta === 'vazio') {
      throw new HttpException({ message: 'Não reconhecemos dias nesse texto.' }, HttpStatus.BAD_REQUEST);
    }
    return proposta;
  }

  /** KAN-228: grava somente a versão que o usuário revisou. */
  @Post('import/confirm')
  async confirmarImportacao(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Body(corpo(ImportarConfirmarDto)) dto: ImportarConfirmarDto,
  ): Promise<RoteiroLido> {
    return responder(
      this.roteiros.confirmarImportacao(
        request.contaId,
        id,
        dto.days.map((dia) => ({
          dayNumber: dia.dayNumber,
          cityName: dia.cityName ?? null,
          stops: dia.stops.map((parada) => ({ title: parada.title, startTime: parada.startTime ?? null })),
        })),
      ),
    );
  }

  @Post('optimize')
  async otimizar(@Req() request: RequestComConta, @Param('id') id: string): Promise<RoteiroLido> {
    return responder(this.roteiros.otimizar(request.contaId, id));
  }

  /** Rota a pé entre as paradas do dia (Routes API). */
  @Post('route')
  async rota(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(RotaDto)) dto: RotaDto) {
    const acesso = await this.roteiros.ler(request.contaId, id);
    if (typeof acesso === 'string') throw httpDe(acesso);
    if (dto.points.length < 2) {
      throw new HttpException({ message: 'A rota precisa de pelo menos dois pontos.' }, HttpStatus.BAD_REQUEST);
    }
    const rota = await calcularRotaGoogle(dto.points, undefined, undefined, dto.travelMode);
    // KAN-337 / KAN-285: Google indisponível → estimativa haversine por distância com fallback=true.
    return rota ?? estimativaRotaFallback(dto.points, dto.travelMode);
  }

  @Post('stops/:stopId/done')
  async marcar(@Req() request: RequestComConta, @Param('id') id: string, @Param('stopId') stopId: string): Promise<RoteiroLido> {
    return responder(this.roteiros.marcarFeito(request.contaId, id, stopId, true));
  }

  @Delete('stops/:stopId/done')
  async desfazer(@Req() request: RequestComConta, @Param('id') id: string, @Param('stopId') stopId: string): Promise<RoteiroLido> {
    return responder(this.roteiros.marcarFeito(request.contaId, id, stopId, false));
  }

  @Patch('stops/:stopId')
  async atualizarPlanejamento(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('stopId') stopId: string,
    @Body(corpo(PlanejamentoParadaDto)) dto: PlanejamentoParadaDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.atualizarPlanejamento(request.contaId, id, stopId, dto));
  }

  @Patch('stops/:stopId/alternative')
  async definirAlternativa(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('stopId') stopId: string,
    @Body(corpo(AlternativaParadaDto)) dto: AlternativaParadaDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.definirAlternativa(request.contaId, id, stopId, dto.alternative));
  }

  @Delete('stops/:stopId')
  async removerParada(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('stopId') stopId: string,
    @Query('scope') scope?: string,
  ): Promise<RoteiroLido> {
    const pedido =
      scope === 'stay'
        ? this.roteiros.removerParada(request.contaId, id, stopId, 'stay')
        : this.roteiros.removerParada(request.contaId, id, stopId);
    return responder(pedido);
  }

  @Post('stops/:stopId/restore')
  restaurar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('stopId') stopId: string,
    @Body(corpo(RestaurarParadaDto)) dto: RestaurarParadaDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.restaurarParada(request.contaId, id, stopId, dto.sortOrder));
  }

  @Patch('days/:dayId/stops/order')
  async reordenar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('dayId') dayId: string,
    @Body(corpo(ReordenarParadasDto)) dto: ReordenarParadasDto,
  ): Promise<RoteiroLido> {
    return responder(this.roteiros.reordenarParadas(request.contaId, id, dayId, dto.stopIds));
  }
}

async function responderGeracao(pedido: Promise<GeracaoLida | FalhaRoteiro>): Promise<GeracaoLida> {
  const resultado = await pedido;
  if (typeof resultado === 'string') throw httpDe(resultado);
  return resultado;
}

async function responder(pedido: Promise<ResultadoCidades | ResultadoParada>): Promise<RoteiroLido> {
  const resultado = await pedido;
  if (typeof resultado === 'string') throw httpDe(resultado);
  if (ehFalhaCidades(resultado)) throw httpDeCidades(resultado);
  if (ehFalhaTransporte(resultado)) throw httpDeTransporte(resultado);
  return resultado;
}

function ehFalhaCidades(valor: ResultadoCidades | ResultadoParada): valor is FalhaCidadesLista {
  return typeof valor === 'object' && valor !== null && 'falha' in valor && String(valor.falha).startsWith('cidade');
}

function ehFalhaTransporte(valor: ResultadoCidades | ResultadoParada): valor is FalhaTransporte {
  return typeof valor === 'object' && valor !== null && 'falha' in valor;
}

function httpDeCidades(falha: FalhaCidadesLista): HttpException {
  const motivo: MotivoCidadesDoDia =
    falha.falha === 'cidadeRepetida' ? 'repetida' : falha.falha === 'cidadeFora' ? 'fora' : 'excesso';
  const id = 'id' in falha ? falha.id : undefined;
  return new HttpException({ message: mensagemCidadesDoDia(currentLocale(), motivo, id) }, HttpStatus.UNPROCESSABLE_ENTITY);
}

function httpDeTransporte(falha: FalhaTransporte): HttpException {
  if (falha.falha === 'hospedagem') return new HttpException({ message: 'Hospedagem não encontrada.' }, HttpStatus.NOT_FOUND);
  const motivo: MotivoTransporte =
    falha.falha === 'transporteChegada' ? 'chegada' : falha.falha === 'transporteDia' ? 'dia' : falha.falha === 'anexo' ? 'anexo' : 'datas';
  return new HttpException({ message: mensagemTransporte(currentLocale(), motivo) }, HttpStatus.UNPROCESSABLE_ENTITY);
}

function httpDe(falha: FalhaRoteiro): HttpException {
  if (falha === 'ausente') return new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'semEdicao') return new HttpException({ message: 'Você não pode editar o roteiro.' }, HttpStatus.FORBIDDEN);
  if (falha === 'consentimento') return new HttpException({ code: 'MAYA_CONSENT_REQUIRED' }, HttpStatus.FORBIDDEN);
  if (falha === 'dia') return new HttpException({ message: 'Dia não encontrado.' }, HttpStatus.NOT_FOUND);
  if (falha === 'parada') return new HttpException({ message: 'Parada não encontrada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'destino') return new HttpException({ message: 'Destino não encontrado.' }, HttpStatus.NOT_FOUND);
  if (falha === 'roteiro') return new HttpException({ message: 'A viagem ainda não tem roteiro.' }, HttpStatus.NOT_FOUND);
  if (falha === 'agenteAusente') {
    return new HttpException(
      { code: 'agent_missing', message: mensagemDeErroGeracao('agent_missing') },
      HttpStatus.CONFLICT,
    );
  }
  if (falha === 'passado') return new HttpException({ message: 'Viagens que já terminaram não geram roteiro com a IA.' }, HttpStatus.CONFLICT);
  return new HttpException({ message: 'Viagens com mais de 14 dias não geram roteiro automático.' }, HttpStatus.CONFLICT);
}

function diaPedido(day?: string): number | undefined {
  if (day == null || day.trim() === '') return undefined;
  if (!/^\d+$/.test(day)) throw new HttpException({ message: 'Dia inválido.' }, HttpStatus.BAD_REQUEST);
  const dia = Number(day);
  if (dia < 1 || dia > 366) throw new HttpException({ message: 'Dia inválido.' }, HttpStatus.BAD_REQUEST);
  return dia;
}

function normalizarChave(chave?: string): string | null | 'invalida' {
  if (!chave || chave.trim() === '') return null;
  const valor = chave.trim();
  if (!/^[A-Za-z0-9._:-]{8,255}$/.test(valor)) return 'invalida';
  return valor;
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
