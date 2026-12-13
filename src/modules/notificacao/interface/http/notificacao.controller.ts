import { Body, Controller, Delete, Get, HttpCode, HttpException, HttpStatus, Inject, Param, Post, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { ListaDeAvisos, NotificacaoUseCase } from '../../application/notificacao.use-case';

class TokenDto {
  @IsIn(['ios', 'android', 'web'])
  platform!: 'ios' | 'android' | 'web';

  @IsString()
  @MinLength(8)
  @MaxLength(4096)
  pushToken!: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  deviceId?: string;
}

@ApiTags('notifications')
@Controller()
@UseGuards(AccessTokenGuard)
export class NotificacaoController {
  constructor(@Inject(NotificacaoUseCase) private readonly avisos: NotificacaoUseCase) {}

  @Get('notifications')
  listar(@Req() request: RequestComConta): Promise<ListaDeAvisos> {
    return this.avisos.listar(request.contaId);
  }

  @Post('notifications/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async lerTodas(@Req() request: RequestComConta): Promise<void> {
    await this.avisos.marcarLidas(request.contaId);
  }

  @Post('notifications/:id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async ler(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.avisos.marcarLida(request.contaId, id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Notificação não encontrada.' }, HttpStatus.NOT_FOUND);
  }

  @Delete('notifications/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagar(@Req() request: RequestComConta, @Param('id') id: string): Promise<void> {
    const resultado = await this.avisos.apagar(request.contaId, id);
    if (resultado === 'ausente') throw new HttpException({ message: 'Notificação não encontrada.' }, HttpStatus.NOT_FOUND);
  }

  @Delete('notifications')
  @HttpCode(HttpStatus.NO_CONTENT)
  async apagarTodas(@Req() request: RequestComConta): Promise<void> {
    await this.avisos.apagarTodas(request.contaId);
  }

  @Post('devices/push-token')
  @HttpCode(HttpStatus.CREATED)
  async token(@Req() request: RequestComConta, @Body(corpo(TokenDto)) dto: TokenDto): Promise<{ id: string }> {
    if (dto.pushToken.includes(' ') || dto.pushToken.startsWith('Bearer ')) {
      throw new HttpException({ message: 'Token inválido.' }, HttpStatus.BAD_REQUEST);
    }
    const gravado = await this.avisos.registrarToken(request.contaId, dto.platform, dto.pushToken, dto.deviceId ?? null);
    return { id: gravado.id };
  }
}

function corpo<T>(tipo: new () => T): ValidationPipe {
  return new ValidationPipe({ expectedType: tipo, whitelist: true, transform: true, forbidNonWhitelisted: true });
}
