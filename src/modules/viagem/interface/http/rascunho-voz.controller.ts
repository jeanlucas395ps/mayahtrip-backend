import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard, RequestComConta } from '../../../identidade/interface/http/guards/access-token.guard';
import { ArquivoAudioMemoria, RascunhoVozUseCase } from '../../application/rascunho-voz.use-case';
import { opcoesMulterAudioVoz } from './audio-voz.multer';
import { RascunhoVozEntradaDto, RespostaRascunhoVoz } from './dto/rascunho-voz.dto';

const pipeEntrada = () =>
  new ValidationPipe({
    expectedType: RascunhoVozEntradaDto,
    whitelist: true,
    transform: true,
  });

@ApiTags('trips')
@Controller('viagens')
@UseGuards(AccessTokenGuard)
export class RascunhoVozController {
  constructor(@Inject(RascunhoVozUseCase) private readonly rascunhoVoz: RascunhoVozUseCase) {}

  @Post('rascunho-por-voz')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('audio', opcoesMulterAudioVoz()))
  async criarRascunhoPorVoz(
    @Req() request: RequestComConta,
    @UploadedFile() audio: ArquivoAudioMemoria | undefined,
    @Body(pipeEntrada()) entrada: RascunhoVozEntradaDto,
  ): Promise<RespostaRascunhoVoz> {
    return this.rascunhoVoz.gerarRascunho(request.contaId, audio, entrada);
  }
}
