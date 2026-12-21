import {
  Body,
  Controller,
  Get,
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
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { responderCapa } from '../../../../../common/http/capa-http';
import {
  AvatarInvalidoError,
  CapaPadraoInvalidaError,
  CapaPadraoVisivel,
  JornadaPublicaVisivel,
  PerfilAusenteError,
  PerfilUseCase,
  PerfilVisivel,
  visibilidadeDe,
} from '../../../application/use-cases/perfil.use-case';
import { PerfilInvalidoError } from '../../../domain/perfil';
import { UsernameEmUsoError } from '../../../domain/ports/perfil-repositorio.port';
import { LocaleOficial } from '../../../domain/value-objects/idioma.vo';
import { EditarPerfilDto, EscolherCapaPadraoDto } from '../dto/perfil.dto';
import { AccessTokenGuard, AccessTokenOpcionalGuard, RequestComConta, RequestComContaOpcional } from '../guards/access-token.guard';
import { ChaveMensagemPerfil, mensagemPerfil } from '../mensagens-perfil';

const LIMITE_MULTER = 10 * 1024 * 1024;
const CACHE_IMAGEM_PERFIL = 'private, max-age=300';
const CACHE_CAPA_PADRAO = 'public, max-age=3600';

@Controller('me/profile')
@UseGuards(AccessTokenGuard)
export class MeuPerfilController {
  constructor(@Inject(PerfilUseCase) private readonly perfil: PerfilUseCase) {}

  @Get()
  async ver(@Req() request: RequestComConta, @Query('idioma') idioma?: string): Promise<PerfilVisivel> {
    return executar(() => this.perfil.meu(request.contaId), localeDe(idioma));
  }

  @Patch()
  async editar(
    @Req() request: RequestComConta,
    @Body(corpo(EditarPerfilDto)) dto: EditarPerfilDto,
    @Query('idioma') idioma?: string,
  ): Promise<PerfilVisivel> {
    return executar(
      () =>
        this.perfil.editar(request.contaId, {
          displayName: dto.nome,
          username: dto.usuario,
          homeCity: dto.cidade,
          websiteUrl: dto.link,
          bio: dto.bio,
          visibility: visibilidadeDe(dto.visibilidade),
          jornadaVisivel: dto.jornadaVisivel,
        }),
      localeDe(idioma),
    );
  }

  @Post('avatar')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: LIMITE_MULTER } }))
  async avatar(
    @Req() request: RequestComConta,
    @UploadedFile() arquivo: { buffer?: Buffer; mimetype?: string; size?: number; originalname?: string } | undefined,
    @Query('idioma') idioma?: string,
  ): Promise<{ mensagem: string; avatarVersao?: string }> {
    const locale = localeDe(idioma);
    if (!arquivo?.buffer?.length) {
      throw new HttpException({ message: mensagemPerfil('avatarTipo', locale) }, HttpStatus.BAD_REQUEST);
    }
    const mime = mimeDeUpload(arquivo);
    const resultado = await executar(
      () => this.perfil.definirAvatar(request.contaId, arquivo.buffer as Buffer, mime),
      locale,
    );
    return {
      mensagem: mensagemPerfil('fotoAtualizada', locale),
      ...(resultado?.avatarVersao ? { avatarVersao: resultado.avatarVersao } : {}),
    };
  }

  @Get('avatar')
  async baixarMeu(
    @Req() request: RequestComConta,
    @Res() res: Response,
    @Query('idioma') idioma?: string,
  ): Promise<void> {
    const meu = await executar(() => this.perfil.meu(request.contaId), localeDe(idioma));
    await this.enviarAvatar(request, res, meu.usuario, request.contaId, localeDe(idioma));
  }

  @Get('covers/defaults')
  listarCapasPadrao(): { capas: CapaPadraoVisivel[] } {
    return { capas: this.perfil.listarCapasPadrao() };
  }

  @Post('cover')
  @UseInterceptors(FileInterceptor('arquivo', { limits: { fileSize: LIMITE_MULTER } }))
  async capa(
    @Req() request: RequestComConta,
    @UploadedFile() arquivo: { buffer?: Buffer; mimetype?: string; size?: number; originalname?: string } | undefined,
    @Query('idioma') idioma?: string,
  ): Promise<{ mensagem: string }> {
    const locale = localeDe(idioma);
    if (!arquivo?.buffer?.length) {
      throw new HttpException({ message: mensagemPerfil('avatarTipo', locale) }, HttpStatus.BAD_REQUEST);
    }
    const mime = mimeDeUpload(arquivo);
    await executar(() => this.perfil.definirCapa(request.contaId, arquivo.buffer as Buffer, mime), locale);
    return { mensagem: mensagemPerfil('fotoAtualizada', locale) };
  }

  @Post('cover/default')
  async capaPadrao(
    @Req() request: RequestComConta,
    @Body(corpo(EscolherCapaPadraoDto)) dto: EscolherCapaPadraoDto,
    @Query('idioma') idioma?: string,
  ): Promise<{ mensagem: string }> {
    const locale = localeDe(idioma);
    await executar(() => this.perfil.escolherCapaPadrao(request.contaId, dto.id), locale);
    return { mensagem: mensagemPerfil('fotoAtualizada', locale) };
  }

  @Get('cover')
  async baixarCapa(
    @Req() request: RequestComConta,
    @Res() res: Response,
    @Query('idioma') idioma?: string,
  ): Promise<void> {
    const meu = await executar(() => this.perfil.meu(request.contaId), localeDe(idioma));
    await this.enviarCapa(request, res, meu.usuario, request.contaId, localeDe(idioma));
  }

  private async enviarAvatar(
    request: RequestComConta,
    res: Response,
    username: string,
    espectadorId: string | null,
    locale: LocaleOficial,
  ): Promise<void> {
    const arquivo = await executar(() => this.perfil.lerAvatar(username, espectadorId), locale);
    res.setHeader('Cache-Control', CACHE_IMAGEM_PERFIL);
    responderCapa(request as unknown as Request, res, arquivo);
  }

  private async enviarCapa(
    request: RequestComConta,
    res: Response,
    username: string,
    espectadorId: string | null,
    locale: LocaleOficial,
  ): Promise<void> {
    const arquivo = await executar(() => this.perfil.lerCapa(username, espectadorId), locale);
    res.setHeader('Cache-Control', CACHE_IMAGEM_PERFIL);
    responderCapa(request as unknown as Request, res, arquivo);
  }
}

@Controller('profiles')
@UseGuards(AccessTokenOpcionalGuard)
export class PerfilPublicoController {
  constructor(@Inject(PerfilUseCase) private readonly perfil: PerfilUseCase) {}

  @Get('covers/defaults')
  listarCapasPadrao(): { capas: CapaPadraoVisivel[] } {
    return { capas: this.perfil.listarCapasPadrao() };
  }

  @Get('covers/defaults/:id')
  async capaPadrao(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
    @Query('idioma') idioma?: string,
  ): Promise<void> {
    const arquivo = await executar(() => this.perfil.lerCapaPadrao(id), localeDe(idioma));
    res.setHeader('Cache-Control', CACHE_CAPA_PADRAO);
    responderCapa(req, res, arquivo);
  }

  @Get(':username')
  async ver(
    @Param('username') username: string,
    @Req() request: RequestComContaOpcional,
    @Query('idioma') idioma?: string,
  ): Promise<PerfilVisivel> {
    return executar(() => this.perfil.publicar(username, request.contaId), localeDe(idioma));
  }

  @Get(':username/avatar')
  async avatar(
    @Param('username') username: string,
    @Req() request: RequestComContaOpcional,
    @Res() res: Response,
    @Query('idioma') idioma?: string,
  ): Promise<void> {
    const arquivo = await executar(() => this.perfil.lerAvatar(username, request.contaId), localeDe(idioma));
    res.setHeader('Cache-Control', CACHE_IMAGEM_PERFIL);
    responderCapa(request as unknown as Request, res, arquivo);
  }

  @Get(':username/journey')
  async jornada(
    @Param('username') username: string,
    @Req() request: RequestComContaOpcional,
    @Query('idioma') idioma?: string,
  ): Promise<JornadaPublicaVisivel> {
    return executar(() => this.perfil.jornadaDoUsuario(username, request.contaId, localeDe(idioma)), localeDe(idioma));
  }

  @Get(':username/cover')
  async capa(
    @Param('username') username: string,
    @Req() request: RequestComContaOpcional,
    @Res() res: Response,
    @Query('idioma') idioma?: string,
  ): Promise<void> {
    const arquivo = await executar(() => this.perfil.lerCapa(username, request.contaId), localeDe(idioma));
    res.setHeader('Cache-Control', CACHE_IMAGEM_PERFIL);
    responderCapa(request as unknown as Request, res, arquivo);
  }
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({
    expectedType: tipo,
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}

async function executar<T>(acao: () => Promise<T>, locale: LocaleOficial): Promise<T> {
  try {
    return await acao();
  } catch (erro) {
    throw httpDe(erro, locale);
  }
}

function httpDe(erro: unknown, locale: LocaleOficial): unknown {
  if (erro instanceof UsernameEmUsoError) {
    return new HttpException({ message: mensagemPerfil('usernameEmUso', locale) }, HttpStatus.CONFLICT);
  }
  if (erro instanceof PerfilInvalidoError) {
    return new HttpException({ message: mensagemPerfil(erro.motivo, locale) }, HttpStatus.BAD_REQUEST);
  }
  if (erro instanceof AvatarInvalidoError) {
    const chave: ChaveMensagemPerfil = erro.motivo === 'tamanho' ? 'avatarGrande' : 'avatarTipo';
    return new HttpException({ message: mensagemPerfil(chave, locale) }, HttpStatus.BAD_REQUEST);
  }
  if (erro instanceof CapaPadraoInvalidaError) {
    return new HttpException({ message: mensagemPerfil('avatarTipo', locale) }, HttpStatus.BAD_REQUEST);
  }
  if (erro instanceof PerfilAusenteError) {
    return new HttpException({ message: mensagemPerfil('ausente', locale) }, HttpStatus.NOT_FOUND);
  }
  return erro;
}

function localeDe(valor: string | undefined): LocaleOficial {
  if (valor === 'pt-BR' || valor === 'en' || valor === 'es') return valor;
  return 'pt-BR';
}

/** Multer/Flutter às vezes mandam `application/octet-stream` — usa o nome do arquivo. */
function mimeDeUpload(arquivo: { mimetype?: string; originalname?: string }): string {
  const bruto = (arquivo.mimetype || '').toLowerCase().trim();
  if (bruto && bruto !== 'application/octet-stream') {
    return bruto === 'image/jpg' ? 'image/jpeg' : bruto;
  }
  const nome = (arquivo.originalname || '').toLowerCase();
  if (nome.endsWith('.png')) return 'image/png';
  if (nome.endsWith('.webp')) return 'image/webp';
  if (nome.endsWith('.jpg') || nome.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/jpeg';
}
