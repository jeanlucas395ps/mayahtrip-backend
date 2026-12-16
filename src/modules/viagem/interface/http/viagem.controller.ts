import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { ViagemUseCase } from '../../application/viagem.use-case';
import { Carteira, ConviteAberto, FalhaViagem, ViagemLida, ViagemPublica } from '../../domain/ports/viagem.port';
import {
  AtualizarViagemDto,
  ConviteDto,
  CriarViagemDto,
  PapelDto,
  PosseDto,
  RenomearParticipanteDto,
  TokenDeConviteDto,
  VisibilidadeDto,
} from './dto/viagem.dto';

const LIMITE_MULTER = 10 * 1024 * 1024;

@ApiTags('trips')
@Controller('trips')
@UseGuards(AccessTokenGuard)
export class ViagemController {
  constructor(@Inject(ViagemUseCase) private readonly viagens: ViagemUseCase) {}

  @Get()
  async carteira(
    @Req() request: RequestComConta,
    @Query('filtro') filtro?: string,
    @Query('idioma') idioma?: string,
  ): Promise<Carteira> {
    const carteira = await this.viagens.carteira(request.contaId, filtro, idioma);
    if (carteira === 'filtro') throw new HttpException({ message: 'Filtro inválido.' }, HttpStatus.BAD_REQUEST);
    return carteira;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async criar(@Req() request: RequestComConta, @Body(corpo(CriarViagemDto)) dto: CriarViagemDto): Promise<ViagemLida> {
    return responder(this.viagens.criar(request.contaId, { ...dto, startMode: dto.startMode ?? 'suggested' }));
  }

  @Patch(':id')
  async atualizar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Body(corpo(AtualizarViagemDto)) dto: AtualizarViagemDto,
  ): Promise<ViagemLida> {
    return responder(this.viagens.atualizar(request.contaId, id, dto));
  }

  @Post(':id/invitations')
  @HttpCode(HttpStatus.CREATED)
  async convidar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(ConviteDto)) dto: ConviteDto): Promise<ViagemLida> {
    return responder(this.viagens.convidar(request.contaId, id, [dto]));
  }

  @Get(':id/cover')
  async capa(@Req() request: RequestComConta, @Param('id') id: string): Promise<StreamableFile> {
    const arquivo = await this.viagens.capa(request.contaId, id);
    if (arquivo === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    if (arquivo === 'capa') throw new HttpException({ message: 'A viagem não tem capa.' }, HttpStatus.NOT_FOUND);
    return new StreamableFile(arquivo.bytes, { type: arquivo.mime });
  }

  @Post(':id/cover')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: LIMITE_MULTER } }))
  async guardarCapa(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @UploadedFile() arquivo: { buffer?: Buffer; mimetype?: string } | undefined,
  ): Promise<ViagemLida> {
    if (!arquivo?.buffer || !arquivo.mimetype) {
      throw new HttpException({ message: 'Envie uma imagem JPG, PNG ou WebP.' }, HttpStatus.BAD_REQUEST);
    }
    return responder(this.viagens.guardarCapa(request.contaId, id, arquivo.buffer, arquivo.mimetype));
  }

  @Patch(':id/participants/:participantId/role')
  async alterarPapel(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('participantId') participantId: string,
    @Body(corpo(PapelDto)) dto: PapelDto,
  ): Promise<ViagemLida> {
    return responder(this.viagens.alterarPapel(request.contaId, id, participantId, dto.role));
  }

  @Delete(':id/participants/:participantId')
  async remover(@Req() request: RequestComConta, @Param('id') id: string, @Param('participantId') participantId: string): Promise<ViagemLida> {
    return responder(this.viagens.remover(request.contaId, id, participantId));
  }

  /** Soft-delete da viagem — só o dono (KAN-203). */
  @Delete(':id')
  async excluir(@Req() request: RequestComConta, @Param('id') id: string): Promise<{ status: 'deleted' }> {
    const resultado = await this.viagens.excluir(request.contaId, id);
    if (resultado !== 'ok') throw httpDe(resultado);
    return { status: 'deleted' };
  }

  @Post(':id/leave')
  async sair(@Req() request: RequestComConta, @Param('id') id: string): Promise<{ status: 'left' }> {
    const resultado = await this.viagens.sair(request.contaId, id);
    if (resultado !== 'ok') throw httpDe(resultado);
    return { status: 'left' };
  }

  @Patch(':id/visibility')
  async publicar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(VisibilidadeDto)) dto: VisibilidadeDto): Promise<ViagemLida> {
    return responder(this.viagens.publicar(request.contaId, id, dto.visibility));
  }

  @Post(':id/clone')
  @HttpCode(HttpStatus.CREATED)
  async clonar(@Req() request: RequestComConta, @Param('id') id: string): Promise<ViagemLida> {
    return responder(this.viagens.clonar(request.contaId, id));
  }

  @Post(':id/ownership')
  async passarPosse(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(PosseDto)) dto: PosseDto): Promise<ViagemLida> {
    return responder(this.viagens.passarPosse(request.contaId, id, dto.participantId));
  }

  @Patch(':id/participants/:participantId')
  async renomear(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Param('participantId') participantId: string,
    @Body(corpo(RenomearParticipanteDto)) dto: RenomearParticipanteDto,
  ): Promise<ViagemLida> {
    return responder(this.viagens.renomear(request.contaId, id, participantId, dto.displayName));
  }

  @Get(':id')
  async ficha(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Query('idioma') idioma?: string,
  ): Promise<ViagemLida> {
    const ficha = await this.viagens.ficha(request.contaId, id, idioma);
    if (!ficha) throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    return ficha;
  }
}

@ApiTags('invitations')
@Controller('invitations')
@UseGuards(AccessTokenGuard)
export class ConviteController {
  constructor(@Inject(ViagemUseCase) private readonly viagens: ViagemUseCase) {}

  @Post('open')
  async abrir(@Req() request: RequestComConta, @Body(corpo(TokenDeConviteDto)) dto: TokenDeConviteDto): Promise<ConviteAberto> {
    const aberto = await this.viagens.abrirConvite(request.contaId, dto.token);
    if (typeof aberto === 'string') throw httpDe(aberto);
    return aberto;
  }

  @Post('accept')
  async aceitar(@Req() request: RequestComConta, @Body(corpo(TokenDeConviteDto)) dto: TokenDeConviteDto): Promise<ViagemLida> {
    return responder(this.viagens.aceitarConvite(request.contaId, dto.token));
  }

  @Post('decline')
  async recusar(@Req() request: RequestComConta, @Body(corpo(TokenDeConviteDto)) dto: TokenDeConviteDto): Promise<{ status: 'declined' }> {
    const resultado = await this.viagens.recusarConvite(request.contaId, dto.token);
    if (resultado !== 'ok') throw httpDe(resultado);
    return { status: 'declined' };
  }

  @Post(':inviteId/accept')
  async aceitarPorId(@Req() request: RequestComConta, @Param('inviteId') inviteId: string): Promise<ViagemLida> {
    return responder(this.viagens.aceitarConvitePorId(request.contaId, inviteId));
  }

  @Post(':inviteId/decline')
  async recusarPorId(@Req() request: RequestComConta, @Param('inviteId') inviteId: string): Promise<{ status: 'declined' }> {
    const resultado = await this.viagens.recusarConvitePorId(request.contaId, inviteId);
    if (resultado !== 'ok') throw httpDe(resultado);
    return { status: 'declined' };
  }
}

@ApiTags('public')
@Controller('public/trips')
export class PublicViagemController {
  constructor(@Inject(ViagemUseCase) private readonly viagens: ViagemUseCase) {}

  @Get(':id')
  async fichaPublica(@Param('id') id: string, @Query('idioma') idioma?: string): Promise<ViagemPublica> {
    const resultado = await this.viagens.fichaPublica(id, idioma);
    if (resultado === 'ausente') throw new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
    if (resultado === 'privada') throw new HttpException({ message: 'Esta viagem é privada.' }, HttpStatus.NOT_FOUND);
    return resultado;
  }
}

async function responder(pedido: Promise<ViagemLida | FalhaViagem>): Promise<ViagemLida> {
  const resultado = await pedido;
  if (typeof resultado === 'string') throw httpDe(resultado);
  return resultado;
}

function httpDe(falha: FalhaViagem): HttpException {
  if (falha === 'ausente') return new HttpException({ message: 'Viagem não encontrada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'cidade') return new HttpException({ message: 'Cidade não encontrada.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'destino') return new HttpException({ message: 'Escolha ao menos um destino.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'data') {
    return new HttpException({ message: 'Informe a ida e a volta, a partir de hoje, ou só a duração.' }, HttpStatus.BAD_REQUEST);
  }
  if (falha === 'dias') return new HttpException({ message: 'A viagem passa do teto de dias.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'modo') return new HttpException({ message: 'Viagens com mais de 14 dias começam do zero.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'moeda') return new HttpException({ message: 'Escolha uma moeda ativa.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'orcamento') return new HttpException({ message: 'Informe o valor e a moeda do orçamento.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'nomeVazio') return new HttpException({ message: 'O nome da viagem é obrigatório.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'nome') return new HttpException({ message: 'O nome da viagem passou de 255 caracteres.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'capa') return new HttpException({ message: 'Envie uma imagem JPG, PNG ou WebP.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'proibido') return new HttpException({ message: 'Você não pode editar esta viagem.' }, HttpStatus.FORBIDDEN);
  if (falha === 'duplicado') return new HttpException({ message: 'Já existe alguém com esse nome nesta viagem.' }, HttpStatus.CONFLICT);
  if (falha === 'email') return new HttpException({ message: 'Digite um e-mail válido.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'pessoa') return new HttpException({ message: 'Essa pessoa já está nesta viagem.' }, HttpStatus.CONFLICT);
  if (falha === 'semConvite') return new HttpException({ message: 'Você não pode convidar para esta viagem.' }, HttpStatus.FORBIDDEN);
  if (falha === 'convite') return new HttpException({ message: 'Convite não encontrado.' }, HttpStatus.NOT_FOUND);
  if (falha === 'alheio') return new HttpException({ message: 'Este convite é de outra pessoa.' }, HttpStatus.FORBIDDEN);
  if (falha === 'usado') return new HttpException({ message: 'Este convite já foi usado.' }, HttpStatus.CONFLICT);
  if (falha === 'papel') return new HttpException({ message: 'Só o dono altera o papel.' }, HttpStatus.FORBIDDEN);
  if (falha === 'crianca') return new HttpException({ message: 'O papel da criança sem conta não foi nomeado.' }, HttpStatus.CONFLICT);
  if (falha === 'posse') return new HttpException({ message: 'Só o dono passa a posse.' }, HttpStatus.FORBIDDEN);
  if (falha === 'saida') return new HttpException({ message: 'O dono não sai da viagem. Passe a posse antes.' }, HttpStatus.CONFLICT);
  if (falha === 'remover') return new HttpException({ message: 'Você não pode remover esta pessoa.' }, HttpStatus.FORBIDDEN);
  if (falha === 'saldo') return new HttpException({ message: 'Acerte as contas antes de remover este participante.' }, HttpStatus.CONFLICT);
  if (falha === 'sumido') return new HttpException({ message: 'Participante não encontrado.' }, HttpStatus.NOT_FOUND);
  if (falha === 'entrada') return new HttpException({ message: 'Escolha alguém que já entrou na viagem.' }, HttpStatus.CONFLICT);
  if (falha === 'privada') return new HttpException({ message: 'Esta viagem é privada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'publicar') return new HttpException({ message: 'Só o dono publica a viagem.' }, HttpStatus.FORBIDDEN);
  if (falha === 'config') {
    return new HttpException({ message: 'A configuração da viagem não está disponível.' }, HttpStatus.INTERNAL_SERVER_ERROR);
  }
  return new HttpException({ message: 'Não foi possível concluir a operação da viagem.' }, HttpStatus.INTERNAL_SERVER_ERROR);
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({
    expectedType: tipo,
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}
