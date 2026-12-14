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
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AccessTokenOpcionalGuard, RequestComContaOpcional } from '../../../identidade/interface/http/guards/access-token.guard';
import { CatalogoUseCase, LugarAusenteError, NaoAutenticadoError } from '../../application/catalogo.use-case';

/** KAN-358 (QA 11061): lugares salvos da conta em /v1/me/saved-places. */
@ApiTags('catalog')
@Controller('me/saved-places')
@UseGuards(AccessTokenOpcionalGuard)
export class LugaresSalvosController {
  constructor(@Inject(CatalogoUseCase) private readonly catalogo: CatalogoUseCase) {}

  @Get()
  listar(
    @Req() request: RequestComContaOpcional,
    @Query('idioma') idioma?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return executar(() => this.catalogo.lugaresSalvos(request.contaId ?? null, idioma, page, pageSize));
  }

  @Post(':placeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async salvar(@Req() request: RequestComContaOpcional, @Param('placeId') placeId: string): Promise<void> {
    await executar(() => this.catalogo.salvarLugar(request.contaId ?? null, placeId, true));
  }

  @Delete(':placeId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remover(@Req() request: RequestComContaOpcional, @Param('placeId') placeId: string): Promise<void> {
    await executar(() => this.catalogo.salvarLugar(request.contaId ?? null, placeId, false));
  }
}

async function executar<T>(acao: () => Promise<T>): Promise<T> {
  try {
    return await acao();
  } catch (erro) {
    if (erro instanceof NaoAutenticadoError) {
      throw new HttpException({ message: 'Faça login para salvar lugares.' }, HttpStatus.UNAUTHORIZED);
    }
    if (erro instanceof LugarAusenteError) {
      throw new HttpException({ message: 'Lugar não encontrado.' }, HttpStatus.NOT_FOUND);
    }
    throw erro;
  }
}
