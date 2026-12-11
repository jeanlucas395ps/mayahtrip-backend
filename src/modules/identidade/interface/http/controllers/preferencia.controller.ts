import { Body, Controller, Get, HttpException, HttpStatus, Inject, Patch, Query, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { PreferenciaUseCase, PreferenciaVisivel } from '../../../application/use-cases/preferencia.use-case';
import { PreferenciaNotificacaoInvalidaError } from '../../../domain/preferencia-notificacao';
import { PreferenciaViagemInvalidaError } from '../../../domain/preferencia-viagem';
import { PreferenciaInvalidaError } from '../../../domain/preferencia';
import { LocaleOficial } from '../../../domain/value-objects/idioma.vo';
import { EditarPreferenciaDto } from '../dto/preferencia.dto';
import { AccessTokenGuard, RequestComConta } from '../guards/access-token.guard';
import { mensagemPreferencia } from '../mensagens-preferencia';

@Controller('me/preferences')
@UseGuards(AccessTokenGuard)
export class PreferenciaController {
  constructor(@Inject(PreferenciaUseCase) private readonly preferencias: PreferenciaUseCase) {}

  @Get()
  async ver(@Req() request: RequestComConta, @Query('idioma') idioma?: string): Promise<PreferenciaVisivel> {
    return executar(() => this.preferencias.ver(request.contaId, ipDe(request), idiomaPedido(idioma)), localeDe(idioma));
  }

  @Get('travel')
  verViagem(@Req() request: RequestComConta) {
    return this.preferencias.verViagem(request.contaId);
  }

  @Patch('travel')
  editarViagem(@Req() request: RequestComConta, @Body() corpo: { ritmo?: string; orcamento?: string; interesses?: string[]; dietas?: string[] }) {
    return executar(() => this.preferencias.editarViagem(request.contaId, corpo ?? {}), 'pt-BR');
  }

  @Get('notifications')
  verNotificacoes(@Req() request: RequestComConta) {
    return this.preferencias.verCanais(request.contaId);
  }

  @Patch('notifications')
  editarNotificacoes(@Req() request: RequestComConta, @Body() corpo: { push?: Record<string, boolean>; email?: Record<string, boolean> }) {
    return executar(() => this.preferencias.editarCanais(request.contaId, corpo ?? {}), 'pt-BR');
  }

  @Patch()
  async editar(
    @Req() request: RequestComConta,
    @Body(corpo(EditarPreferenciaDto)) dto: EditarPreferenciaDto,
    @Query('idioma') idioma?: string,
  ): Promise<PreferenciaVisivel> {
    return executar(() => this.preferencias.editar(request.contaId, dto, ipDe(request), idiomaPedido(idioma)), localeDe(idioma));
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
    if (erro instanceof PreferenciaInvalidaError) {
      throw new HttpException({ message: mensagemPreferencia(erro.motivo, locale) }, HttpStatus.BAD_REQUEST);
    }
    if (erro instanceof PreferenciaViagemInvalidaError || erro instanceof PreferenciaNotificacaoInvalidaError) {
      throw new HttpException({ message: 'Essa preferência não existe.' }, HttpStatus.BAD_REQUEST);
    }
    throw erro;
  }
}

function localeDe(valor: string | undefined): LocaleOficial {
  if (valor === 'pt-BR' || valor === 'en' || valor === 'es') return valor;
  return 'pt-BR';
}

/** KAN-166: só traduz cidade/país quando o app manda `?idioma=` válido. */
function idiomaPedido(valor: string | undefined): LocaleOficial | undefined {
  return valor === 'pt-BR' || valor === 'en' || valor === 'es' ? valor : undefined;
}

function ipDe(request: RequestComConta): string {
  const direto = request.ip || request.socket?.remoteAddress || '';
  return direto.replace(/^::ffff:/, '');
}
