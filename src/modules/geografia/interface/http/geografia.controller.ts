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
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { responderCapa } from '../../../../common/http/capa-http';
import {
  CidadeAusenteError,
  GeografiaUseCase,
  MidiaAusenteError,
} from '../../application/geografia.use-case';

/**
 * Leitura pública da geografia (Nova Viagem / mapa).
 * Escrita de capas e popularidade fica no admin.
 */
@ApiTags('geography')
@Controller('geography')
export class GeografiaController {
  constructor(@Inject(GeografiaUseCase) private readonly geografia: GeografiaUseCase) {}

  /** Alias legado: mesma busca paginada de cidades. */
  @Get('destinations')
  destinos(
    @Query('q') q?: string,
    @Query('idioma') idioma?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.geografia.destinos(q, idioma, page, pageSize);
  }

  @Get('cities/popular')
  cidadesPopulares(@Query('idioma') idioma?: string) {
    return this.geografia.cidadesPopulares(idioma);
  }

  @Get('cities')
  cidades(
    @Query('q') q?: string,
    @Query('idioma') idioma?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.geografia.destinos(q, idioma, page, pageSize);
  }

  @Get('cities/:id/google')
  googleDaCidade(@Param('id') id: string, @Query('idioma') idioma?: string) {
    return executar(() => this.geografia.googleDaCidade(id, idioma));
  }

  @Get('cities/:id/cover')
  async capaCidade(
    @Param('id') id: string,
    @Query('idioma') idioma: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const capa = await executar(() => this.geografia.capaCidade(id, idioma));
    responderCapa(req, res, capa);
  }

  @Get('cities/:id')
  cidade(@Param('id') id: string, @Query('idioma') idioma?: string) {
    return executar(() => this.geografia.cidade(id, idioma));
  }

  @Get('countries/popular')
  paisesPopulares(@Query('idioma') idioma?: string) {
    return this.geografia.paisesPopulares(idioma);
  }

  @Get('countries/:id/cover')
  async capaPais(
    @Param('id') id: string,
    @Query('idioma') idioma: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const capa = await executar(() => this.geografia.capaPais(id, idioma));
    responderCapa(req, res, capa);
  }

  @Get('countries')
  paises(@Query('idioma') idioma?: string) {
    return this.geografia.paises(idioma);
  }

  @Get('continents')
  continentes(@Query('idioma') idioma?: string) {
    return this.geografia.continentes(idioma);
  }
}

async function executar<T>(acao: () => Promise<T>): Promise<T> {
  try {
    return await acao();
  } catch (erro) {
    if (erro instanceof CidadeAusenteError) {
      throw new HttpException({ message: 'Cidade não encontrada.' }, HttpStatus.NOT_FOUND);
    }
    if (erro instanceof MidiaAusenteError) {
      throw new HttpException({ message: 'Mídia não encontrada.' }, HttpStatus.NOT_FOUND);
    }
    throw erro;
  }
}
