import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Param,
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
import { CatalogoUseCase, LugarAusenteError, MidiaAusenteError } from '../../application/catalogo.use-case';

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
  lugar(
    @Param('id') id: string,
    @Query('idioma') idioma?: string,
    @Query('refresh') refresh?: string,
  ) {
    return executar(() =>
      refresh === 'true'
        ? this.catalogo.lugar(id, idioma, { refresh: true })
        : this.catalogo.lugar(id, idioma),
    );
  }

  @Get(':id/media/:mediaId')
  async midia(@Param('id') id: string, @Param('mediaId') mediaId: string): Promise<StreamableFile> {
    const arquivo = await executar(() => this.catalogo.midia(id, mediaId));
    return new StreamableFile(arquivo.bytes, { type: arquivo.mime });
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
    throw erro;
  }
}
