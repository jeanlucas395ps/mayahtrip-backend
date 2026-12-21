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
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { responderCapa } from '../../../../common/http/capa-http';
import { ApiTags } from '@nestjs/swagger';
import {
  AccessTokenGuard,
  AccessTokenOpcionalGuard,
  RequestComConta,
  RequestComContaOpcional,
} from '../../../identidade/interface/http/guards/access-token.guard';
import { ComunidadeUseCase, ReferenciaMidia } from '../../application/comunidade.use-case';
import {
  AbaDoFeed,
  ComentarioLido,
  CurtidaLida,
  FalhaComunidade,
  PessoaBusca,
  PessoaLista,
  FeedResposta,
  PublicacaoLida,
  ViewRegistrada,
} from '../../domain/comunidade.port';
import { ComentarioDto, DenunciaDto, EditarPublicacaoDto, PublicacaoDto } from './dto/comunidade.dto';
import { normalizarEtiquetas } from '../../domain/etiquetas-review';
import { LIMITE_MIDIA_AVULSA_BYTES, MAX_ARQUIVOS_REVIEW, MSG_MIDIA_REVIEW, opcoesMulterReview } from './review-upload.multer';

const LIMITE_MULTER = 50 * 1024 * 1024;
/** Abas públicas sem token: para-voce e em-alta (KAN-119). */
const ABAS = new Set<AbaDoFeed>(['para-voce', 'seguindo', 'proximas-viagens', 'salvos', 'em-alta']);
const ABAS_PUBLICAS = new Set<AbaDoFeed>(['para-voce', 'em-alta']);

@ApiTags('community')
@Controller()
export class ComunidadeController {
  constructor(@Inject(ComunidadeUseCase) private readonly comunidade: ComunidadeUseCase) {}

  /**
   * KAN-119: leitura pública de «para-voce» e «em-alta» com AccessTokenOpcionalGuard.
   * Seguindo/salvos e escritas continuam a exigir token.
   */
  @Get('feed')
  @UseGuards(AccessTokenOpcionalGuard)
  feed(
    @Req() request: RequestComContaOpcional,
    @Query('aba') aba = 'para-voce',
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<FeedResposta> {
    if (!ABAS.has(aba as AbaDoFeed)) {
      throw new HttpException(
        { message: 'Escolha Para você, Seguindo, Próximas viagens, Salvos ou Em alta.' },
        HttpStatus.BAD_REQUEST,
      );
    }
    const abaOk = aba as AbaDoFeed;
    if (!ABAS_PUBLICAS.has(abaOk) && !request.contaId) {
      throw new HttpException({ message: 'Não foi possível entrar.' }, HttpStatus.UNAUTHORIZED);
    }
    return this.comunidade.feed(request.contaId, abaOk, page, pageSize);
  }

  /** KAN-324: publicações do usuário logado. */
  @Get('me/posts')
  @UseGuards(AccessTokenGuard)
  meusPosts(
    @Req() request: RequestComConta,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PublicacaoLida[]> {
    return this.comunidade.meusPosts(request.contaId, page, pageSize);
  }

  /** KAN-324: posts em que o usuário foi marcado. */
  @Get('me/mentions')
  @UseGuards(AccessTokenGuard)
  mencoes(
    @Req() request: RequestComConta,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PublicacaoLida[]> {
    return this.comunidade.mencoes(request.contaId, page, pageSize);
  }

  @Patch('posts/:id')
  @UseGuards(AccessTokenGuard)
  editar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Body(corpo(EditarPublicacaoDto)) dto: EditarPublicacaoDto,
  ): Promise<PublicacaoLida> {
    return responder(this.comunidade.editar(request.contaId, id, dto));
  }

  @Delete('posts/:id')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.apagar(request.contaId, id);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  /** KAN-322: foto (thumb|full) ou vídeo do post, se o leitor pode vê-lo. */
  @Get('posts/:id/media/:mediaId')
  @UseGuards(AccessTokenOpcionalGuard)
  async midiaDoPost(
    @Req() request: RequestComContaOpcional,
    @Param('id') id: string,
    @Param('mediaId') mediaId: string,
    @Query('v') variante: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const arquivo = await this.comunidade.lerMidiaPublicacao(
      request.contaId ?? null,
      id,
      mediaId,
      variante === 'thumb' ? 'thumb' : 'full',
    );
    if (arquivo === 'ausente') {
      throw new HttpException({ message: 'Mídia não encontrada.' }, HttpStatus.NOT_FOUND);
    }
    res.setHeader('Cache-Control', 'public, max-age=86400');
    responderCapa(request, res, arquivo);
  }

  @Post('posts')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  criar(@Req() request: RequestComConta, @Body(corpo(PublicacaoDto)) dto: PublicacaoDto): Promise<PublicacaoLida> {
    return responder(
      this.comunidade.criar(request.contaId, {
        content: dto.content?.trim() || null,
        visibility: dto.visibility,
        placeIds: dto.placeIds,
        mentionIds: dto.mentionIds ?? [],
      }),
    );
  }

  @Post('posts/:id/media')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('arquivo', opcoesMulterReview(LIMITE_MIDIA_AVULSA_BYTES, 1)))
  anexar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @UploadedFile() arquivo: { buffer?: Buffer; mimetype?: string } | undefined,
    @Body() corpoBruto: { width?: string; height?: string },
  ): Promise<PublicacaoLida> {
    const foto = fotoDe(arquivo, corpoBruto.width, corpoBruto.height);
    return responder(this.comunidade.anexar(request.contaId, id, foto));
  }

  @Post('posts/:id/save')
  @UseGuards(AccessTokenGuard)
  salvar(@Req() request: RequestComConta, @Param('id') id: string): Promise<PublicacaoLida> {
    return responder(this.comunidade.salvar(request.contaId, id, true));
  }

  @Delete('posts/:id/save')
  @UseGuards(AccessTokenGuard)
  esquecer(@Req() request: RequestComConta, @Param('id') id: string): Promise<PublicacaoLida> {
    return responder(this.comunidade.salvar(request.contaId, id, false));
  }

  @Post('posts/:id/likes')
  @UseGuards(AccessTokenGuard)
  curtir(@Req() request: RequestComConta, @Param('id') id: string): Promise<PublicacaoLida> {
    return responder(this.comunidade.curtir(request.contaId, id, true));
  }

  @Delete('posts/:id/likes')
  @UseGuards(AccessTokenGuard)
  descurtir(@Req() request: RequestComConta, @Param('id') id: string): Promise<PublicacaoLida> {
    return responder(this.comunidade.curtir(request.contaId, id, false));
  }

  /**
   * KAN-147: view pública. Com Bearer → userId; sem token → exige X-Device-Id (UUID v4).
   * Rate limit: LimiteDeTaxaGuard global (sem @Throttle por rota — padrão do app).
   */
  @Post('posts/:id/views')
  @UseGuards(AccessTokenOpcionalGuard)
  @HttpCode(HttpStatus.OK)
  async registrarView(
    @Req() request: RequestComContaOpcional,
    @Param('id') id: string,
    @Headers('x-device-id') deviceId?: string,
  ): Promise<ViewRegistrada> {
    const resultado = await this.comunidade.registrarView(request.contaId, id, deviceId?.trim() || null);
    if (resultado === 'viewer') {
      throw new HttpException(
        { message: 'Informe o cabeçalho X-Device-Id (UUID v4) ou autentique-se.' },
        HttpStatus.BAD_REQUEST,
      );
    }
    return responder(Promise.resolve(resultado));
  }

  @Get('posts/:id/comments')
  @UseGuards(AccessTokenGuard)
  comentarios(@Req() request: RequestComConta, @Param('id') id: string): Promise<ComentarioLido[]> {
    return responder(this.comunidade.comentarios(request.contaId, id));
  }

  @Post('posts/:id/comments')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  comentar(@Req() request: RequestComConta, @Param('id') id: string, @Body(corpo(ComentarioDto)) dto: ComentarioDto): Promise<ComentarioLido[]> {
    return responder(this.comunidade.comentar(request.contaId, id, dto.content, dto.parentId ?? null));
  }

  @Patch('comments/:id')
  @UseGuards(AccessTokenGuard)
  editarComentario(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Body(corpo(ComentarioDto)) dto: ComentarioDto,
  ): Promise<ComentarioLido[]> {
    return responder(this.comunidade.editarComentario(request.contaId, id, dto.content));
  }

  @Get('posts/:id/likes')
  @UseGuards(AccessTokenGuard)
  curtidas(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<CurtidaLida[]> {
    return responder(this.comunidade.curtidas(request.contaId, id, page, pageSize));
  }

  @Get('people/search')
  @UseGuards(AccessTokenOpcionalGuard)
  buscarPessoas(
    @Req() request: RequestComContaOpcional,
    @Query('q') q = '',
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PessoaBusca[]> {
    return this.comunidade.buscarPessoas(request.contaId, q, page, pageSize);
  }

  @Get('people/:id/posts')
  @UseGuards(AccessTokenOpcionalGuard)
  postsDaPessoa(
    @Req() request: RequestComContaOpcional,
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PublicacaoLida[]> {
    return responder(this.comunidade.postsDe(request.contaId, id, page, pageSize));
  }

  @Get('people/:id/followers')
  @UseGuards(AccessTokenOpcionalGuard)
  seguidores(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PessoaLista[]> {
    return this.comunidade.listarSeguidores(id, page, pageSize);
  }

  @Get('people/:id/following')
  @UseGuards(AccessTokenOpcionalGuard)
  seguindo(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ): Promise<PessoaLista[]> {
    return this.comunidade.listarSeguindo(id, page, pageSize);
  }

  @Delete('comments/:id')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagarComentario(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.apagarComentario(request.contaId, id);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Post('comments/:id/likes')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async curtirComentario(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.curtirComentario(request.contaId, id, true);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Delete('comments/:id/likes')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async descurtirComentario(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.curtirComentario(request.contaId, id, false);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Post('people/:id/follow')
  @UseGuards(AccessTokenGuard)
  async seguir(@Req() request: RequestComConta, @Param('id') id: string): Promise<{ status: 'segue' | 'pedido' }> {
    const resultado = await this.comunidade.seguir(request.contaId, id);
    if (resultado !== 'segue' && resultado !== 'pedido') throw httpDe(resultado);
    return { status: resultado };
  }

  @Delete('people/:id/follow')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deixar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.deixarDeSeguir(request.contaId, id);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Post('people/:id/follow-request/accept')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async aceitar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.responderPedido(request.contaId, id, true);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Post('people/:id/follow-request/reject')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async recusar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.responderPedido(request.contaId, id, false);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Get('me/blocks')
  @UseGuards(AccessTokenGuard)
  bloqueados(@Req() request: RequestComConta) {
    return this.comunidade.listarBloqueados(request.contaId);
  }

  @Get('me/mutes')
  @UseGuards(AccessTokenGuard)
  silenciados(@Req() request: RequestComConta) {
    return this.comunidade.listarSilenciados(request.contaId);
  }

  @Post('people/:id/block')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async bloquear(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.bloquear(request.contaId, id, true);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Delete('people/:id/block')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async desbloquear(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.bloquear(request.contaId, id, false);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Post('people/:id/mute')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async silenciar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.silenciar(request.contaId, id, true);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  @Delete('people/:id/mute')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async reativar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.comunidade.silenciar(request.contaId, id, false);
    if (resultado !== 'ok') throw httpDe(resultado);
  }

  /** KAN-320: uma foto ou vídeo por vez, já comprimida no app e de novo aqui. */
  @Post('media')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('arquivo', opcoesMulterReview(LIMITE_MIDIA_AVULSA_BYTES, 1)))
  enviarMidia(
    @Req() request: RequestComConta,
    @UploadedFile() arquivo: { buffer?: Buffer; mimetype?: string; originalname?: string } | undefined,
    @Body() corpoBruto: { width?: string; height?: string; mime?: string; duration?: string },
  ) {
    const foto = fotoDe(arquivo, corpoBruto.width, corpoBruto.height, corpoBruto.mime, corpoBruto.duration);
    return responder(this.comunidade.guardarMidiaAvulsa(request.contaId, foto));
  }

  @Post('places/:id/reviews')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('arquivos', MAX_ARQUIVOS_REVIEW, opcoesMulterReview(LIMITE_MULTER, MAX_ARQUIVOS_REVIEW)))
  avaliar(
    @Req() request: RequestComConta,
    @Param('id') id: string,
    @Headers('idempotency-key') idempotencyKey: string | string[] | undefined,
    @UploadedFiles() arquivos: { buffer?: Buffer; mimetype?: string; originalname?: string }[] | undefined,
    @Body()
    corpoBruto: {
      rating?: string;
      reviewText?: string;
      widths?: string;
      heights?: string;
      width?: string;
      height?: string;
      mimes?: string;
      durations?: string;
      duration?: string;
      stopId?: string;
      markStopDone?: string | boolean;
      medias?: unknown;
      /** KAN-322: etiquetas da review (array, JSON ou CSV no multipart). */
      tags?: unknown;
    },
  ): Promise<PublicacaoLida> {
    const nota = Number(corpoBruto.rating);
    const markStopDone = corpoBruto.markStopDone === true || corpoBruto.markStopDone === 'true' || corpoBruto.markStopDone === '1';
    const chave = chaveIdempotenciaDe(idempotencyKey);
    const tags = normalizarEtiquetas(corpoBruto.tags);
    const opcoes = {
      stopId: corpoBruto.stopId?.trim() || null,
      markStopDone,
      ...(chave ? { idempotencyKey: chave } : {}),
      ...(tags.length > 0 ? { tags } : {}),
    };
    const refs = referenciasDeMidia(corpoBruto.medias);
    if ((arquivos ?? []).length === 0 && refs) {
      return responder(
        this.comunidade.avaliarPorTokens(request.contaId, id, nota, corpoBruto.reviewText?.trim() || null, refs, opcoes),
      );
    }
    const widths = (corpoBruto.widths ?? corpoBruto.width ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const heights = (corpoBruto.heights ?? corpoBruto.height ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const mimes = (corpoBruto.mimes ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const durations = (corpoBruto.durations ?? corpoBruto.duration ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const midias = (arquivos ?? []).map((arquivo, i) =>
      fotoDe(arquivo, widths[i] ?? widths[0], heights[i] ?? heights[0], mimes[i], durations[i] ?? durations[0]),
    );
    return responder(
      this.comunidade.avaliar(request.contaId, id, nota, corpoBruto.reviewText?.trim() || null, midias, opcoes),
    );
  }

  @Get('report-categories')
  @UseGuards(AccessTokenGuard)
  categorias(): Promise<{ id: string; name: string }[]> {
    return this.comunidade.categorias();
  }

  @Post('reports')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.CREATED)
  denunciar(@Req() request: RequestComConta, @Body(corpo(DenunciaDto)) dto: DenunciaDto): Promise<{ id: string }> {
    return responder(
      this.comunidade.denunciar(request.contaId, {
        categoryId: dto.categoryId,
        description: dto.description?.trim() || null,
        postId: dto.postId ?? null,
        commentId: dto.commentId ?? null,
        reviewId: dto.reviewId ?? null,
        reportedUserId: dto.reportedUserId ?? null,
      }),
    );
  }
}

function chaveIdempotenciaDe(bruto: string | string[] | undefined): string | null {
  const valor = (Array.isArray(bruto) ? bruto[0] : bruto)?.trim() ?? '';
  return valor || null;
}

function referenciasDeMidia(bruto: unknown): ReferenciaMidia[] | null {
  if (!Array.isArray(bruto) || bruto.length === 0) return null;
  const refs: ReferenciaMidia[] = [];
  for (const item of bruto) {
    if (!item || typeof item !== 'object') return null;
    const id = (item as { id?: unknown }).id;
    const token = (item as { token?: unknown }).token;
    if (typeof id !== 'string' || typeof token !== 'string' || !id || !token) return null;
    refs.push({ id, token });
  }
  return refs;
}

function fotoDe(
  arquivo: { buffer?: Buffer; mimetype?: string; originalname?: string } | undefined,
  width: string | undefined,
  height: string | undefined,
  mimeCampo?: string,
  durationCampo?: string,
) {
  const durationRaw = durationCampo != null && durationCampo !== '' ? Number(durationCampo) : null;
  return {
    bytes: arquivo?.buffer ?? Buffer.alloc(0),
    mime: mimeDeArquivo(arquivo, mimeCampo),
    width: Number(width),
    height: Number(height),
    durationSeconds: durationRaw != null && Number.isFinite(durationRaw) ? durationRaw : null,
  };
}

function mimeDeArquivo(
  arquivo: { mimetype?: string; originalname?: string } | undefined,
  mimeCampo?: string,
): string {
  const doCampo = (mimeCampo || '').trim().toLowerCase();
  if (doCampo) return doCampo === 'image/jpg' ? 'image/jpeg' : doCampo;
  const doMulter = (arquivo?.mimetype || '').trim().toLowerCase();
  if (doMulter && doMulter !== 'application/octet-stream') {
    return doMulter === 'image/jpg' ? 'image/jpeg' : doMulter;
  }
  const nome = (arquivo?.originalname || '').toLowerCase();
  if (nome.endsWith('.png')) return 'image/png';
  if (nome.endsWith('.webp')) return 'image/webp';
  if (nome.endsWith('.heic') || nome.endsWith('.heif')) return 'image/heic';
  if (nome.endsWith('.mp4')) return 'video/mp4';
  if (nome.endsWith('.mov')) return 'video/quicktime';
  if (nome.endsWith('.webm')) return 'video/webm';
  if (nome.endsWith('.jpg') || nome.endsWith('.jpeg')) return 'image/jpeg';
  return doMulter || '';
}

async function responder<T>(pedido: Promise<T | FalhaComunidade>): Promise<T> {
  const resultado = await pedido;
  if (ehFalha(resultado)) throw httpDe(resultado);
  return resultado;
}

function ehFalha(valor: unknown): valor is FalhaComunidade {
  return (
    valor === 'ausente' ||
    valor === 'proibido' ||
    valor === 'lugar' ||
    valor === 'pessoa' ||
    valor === 'midia' ||
    valor === 'nota' ||
    valor === 'legenda' ||
    valor === 'vazio' ||
    valor === 'nivel' ||
    valor === 'pedido' ||
    valor === 'categoria' ||
    valor === 'alvo' ||
    valor === 'conteudo' ||
    valor === 'autor'
  );
}

function httpDe(falha: FalhaComunidade): HttpException {
  if (falha === 'autor') return new HttpException({ message: 'Só o autor pode alterar esta publicação.' }, HttpStatus.FORBIDDEN);
  if (falha === 'proibido') return new HttpException({ message: 'Você não pode fazer isso com esta pessoa.' }, HttpStatus.FORBIDDEN);
  if (falha === 'lugar') return new HttpException({ message: 'Lugar não encontrado.' }, HttpStatus.NOT_FOUND);
  if (falha === 'pessoa') return new HttpException({ message: 'Pessoa não encontrada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'midia') {
    return new HttpException({ message: MSG_MIDIA_REVIEW }, HttpStatus.BAD_REQUEST);
  }
  if (falha === 'legenda') {
    return new HttpException({ message: 'A legenda tem no máximo 500 caracteres.' }, HttpStatus.BAD_REQUEST);
  }
  if (falha === 'nota') return new HttpException({ message: 'A nota vai de 1 a 5.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'vazio') return new HttpException({ message: 'Escreva o comentário.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'nivel') return new HttpException({ message: 'A resposta só tem um nível.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'pedido') return new HttpException({ message: 'Pedido não encontrado.' }, HttpStatus.NOT_FOUND);
  if (falha === 'categoria') return new HttpException({ message: 'Categoria não encontrada.' }, HttpStatus.NOT_FOUND);
  if (falha === 'alvo') return new HttpException({ message: 'Escolha uma publicação, um comentário, uma avaliação ou um perfil.' }, HttpStatus.BAD_REQUEST);
  if (falha === 'conteudo') {
    return new HttpException({ code: 'CONTENT_REJECTED', field: 'text' }, HttpStatus.UNPROCESSABLE_ENTITY);
  }
  return new HttpException({ message: 'Publicação não encontrada.' }, HttpStatus.NOT_FOUND);
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
