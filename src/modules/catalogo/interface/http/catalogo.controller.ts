import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { responderCapa } from '../../../../common/http/capa-http';
import { AccessTokenOpcionalGuard, RequestComContaOpcional } from '../../../identidade/interface/http/guards/access-token.guard';
import {
  CatalogoUseCase,
  DicaAusenteError,
  LugarAusenteError,
  MidiaAusenteError,
  NaoAutenticadoError,
} from '../../application/catalogo.use-case';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_LOTE = 100;

@ApiTags('catalog')
@Controller('catalog/places')
export class CatalogoController {
  constructor(@Inject(CatalogoUseCase) private readonly catalogo: CatalogoUseCase) {}

  @Get()
  @UseGuards(AccessTokenOpcionalGuard)
  buscar(
    @Req() request: RequestComContaOpcional,
    @Query('q') q?: string,
    @Query('idioma') idioma?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('lat') lat?: string,
    @Query('lng') lng?: string,
    @Query('city') city?: string | string[],
    @Query('cities') cities?: string | string[],
    @Query('tripId') tripId?: string,
    @Query('category') category?: string,
  ) {
    return this.catalogo.buscar(
      q,
      idioma,
      page,
      pageSize,
      lat,
      lng,
      request.contaId,
      city,
      cities === undefined ? undefined : Array.isArray(cities) ? cities : [cities],
      tripId,
      category,
    );
  }

  /**
   * KAN-367: fichas de vários lugares numa só chamada (abrir viagem sem N+1).
   * `ids` separado por vírgula e/ou repetido; ids inválidos/ausentes são ignorados.
   */
  @Get('batch')
  @UseGuards(AccessTokenOpcionalGuard)
  async lote(
    @Req() request: RequestComContaOpcional,
    @Query('ids') ids?: string | string[],
    @Query('idioma') idioma?: string,
  ) {
    const lista = [
      ...new Set(
        (Array.isArray(ids) ? ids : ids ? [ids] : [])
          .flatMap((v) => v.split(','))
          .map((v) => v.trim())
          .filter((v) => UUID.test(v)),
      ),
    ];
    if (lista.length > MAX_LOTE) {
      throw new HttpException(
        { message: `No máximo ${MAX_LOTE} lugares por chamada.` },
        HttpStatus.BAD_REQUEST,
      );
    }
    const resultados = await Promise.allSettled(
      lista.map((id) => this.catalogo.lugar(id, idioma, { refresh: false, userId: request.contaId })),
    );
    return {
      items: resultados
        .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<CatalogoUseCase['lugar']>>> => r.status === 'fulfilled')
        .map((r) => r.value),
    };
  }

  @Get(':id/cover')
  async capa(
    @Param('id') id: string,
    @Query('idioma') idioma: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const capa = await executar(() => this.catalogo.capa(id, idioma));
    responderCapa(req, res, capa);
  }

  @Get(':id')
  @UseGuards(AccessTokenOpcionalGuard)
  lugar(
    @Req() request: RequestComContaOpcional,
    @Param('id') id: string,
    @Query('idioma') idioma?: string,
    @Query('refresh') refresh?: string,
  ) {
    return executar(() =>
      this.catalogo.lugar(id, idioma, {
        refresh: refresh === 'true',
        userId: request.contaId,
      }),
    );
  }

  @Post(':id/tips/:tipId/helpful')
  @UseGuards(AccessTokenOpcionalGuard)
  @HttpCode(HttpStatus.OK)
  marcarUtil(
    @Req() request: RequestComContaOpcional,
    @Param('id') id: string,
    @Param('tipId') tipId: string,
  ) {
    if (!request.contaId) {
      throw new HttpException(
        { message: 'Faça login para marcar a dica como útil.' },
        HttpStatus.UNAUTHORIZED,
      );
    }
    return executar(() => this.catalogo.marcarUtil(request.contaId, id, tipId, true));
  }

  @Delete(':id/tips/:tipId/helpful')
  @UseGuards(AccessTokenOpcionalGuard)
  @HttpCode(HttpStatus.OK)
  desmarcarUtil(
    @Req() request: RequestComContaOpcional,
    @Param('id') id: string,
    @Param('tipId') tipId: string,
  ) {
    if (!request.contaId) {
      throw new HttpException(
        { message: 'Faça login para marcar a dica como útil.' },
        HttpStatus.UNAUTHORIZED,
      );
    }
    return executar(() => this.catalogo.marcarUtil(request.contaId, id, tipId, false));
  }

  @Get(':id/media/:mediaId')
  async midia(@Param('id') id: string, @Param('mediaId') mediaId: string): Promise<StreamableFile> {
    const arquivo = await executar(() => this.catalogo.midia(id, mediaId));
    return new StreamableFile(arquivo.bytes, { type: arquivo.mime });
  }

  /** KAN-358: salvar lugar. */
  @Post(':id/save')
  @UseGuards(AccessTokenOpcionalGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async salvar(@Req() request: RequestComContaOpcional, @Param('id') id: string): Promise<void> {
    await executar(() => this.catalogo.salvarLugar(request.contaId ?? null, id, true));
  }

  /** KAN-358: dessalvar lugar. */
  @Delete(':id/save')
  @UseGuards(AccessTokenOpcionalGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async dessalvar(@Req() request: RequestComContaOpcional, @Param('id') id: string): Promise<void> {
    await executar(() => this.catalogo.salvarLugar(request.contaId ?? null, id, false));
  }

  /** KAN-358: reviews da comunidade para o chip de reviews. */
  @Get(':id/reviews')
  reviews(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return executar(() => this.catalogo.reviewsDoLugar(id, page, pageSize));
  }
}

async function executar<T>(acao: () => Promise<T>): Promise<T> {
  try {
    return await acao();
  } catch (erro) {
    if (erro instanceof LugarAusenteError) {
      throw new HttpException({ message: 'Lugar não encontrado.' }, HttpStatus.NOT_FOUND);
    }
    if (erro instanceof MidiaAusenteError) {
      throw new HttpException({ message: 'Mídia não encontrada.' }, HttpStatus.NOT_FOUND);
    }
    if (erro instanceof DicaAusenteError) {
      throw new HttpException({ message: 'Dica não encontrada.' }, HttpStatus.NOT_FOUND);
    }
    if (erro instanceof NaoAutenticadoError) {
      throw new HttpException(
        { message: 'Faça login para marcar a dica como útil.' },
        HttpStatus.UNAUTHORIZED,
      );
    }
    throw erro;
  }
}
