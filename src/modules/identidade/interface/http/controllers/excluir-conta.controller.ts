import { Body, Controller, Delete, HttpCode, HttpException, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { ExcluirContaUseCase, ResultadoExcluirConta } from '../../../application/use-cases/excluir-conta.use-case';
import { ExcluirContaDto } from '../dto/excluir-conta.dto';
import { AccessTokenGuard, RequestComConta } from '../guards/access-token.guard';

@Controller('me')
@UseGuards(AccessTokenGuard)
export class ExcluirContaController {
  constructor(private readonly excluir: ExcluirContaUseCase) {}

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagar(@Req() request: RequestComConta, @Body() dto: ExcluirContaDto): Promise<void> {
    await this.responder(request.contaId, dto);
  }

  /** Proxies que descartam o corpo do DELETE usam este caminho, com a mesma regra. */
  @Post('delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagarPorPost(@Req() request: RequestComConta, @Body() dto: ExcluirContaDto): Promise<void> {
    await this.responder(request.contaId, dto);
  }

  private async responder(contaId: string, dto: ExcluirContaDto): Promise<void> {
    const resultado = await this.excluir.executar(contaId, dto);
    recusar(resultado);
  }
}

function recusar(resultado: ResultadoExcluirConta): void {
  if (resultado.tipo === 'ok') return;
  if (resultado.tipo === 'proibido') {
    throw new HttpException({ code: 'FORBIDDEN' }, HttpStatus.FORBIDDEN);
  }
  if (resultado.tipo === 'limite') {
    throw new HttpException({ code: 'RATE_LIMITED' }, HttpStatus.TOO_MANY_REQUESTS);
  }
  throw new HttpException({ code: 'INVALID_CREDENTIALS' }, HttpStatus.UNAUTHORIZED);
}
