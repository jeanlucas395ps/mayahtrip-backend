import { Controller, Get, HttpException, HttpStatus, Inject, Query, StreamableFile } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UNSPLASH, UnsplashCliente } from '../../domain/ports/unsplash.port';

/**
 * Capas públicas por termo exato (Unsplash). Usado quando não há cityId
 * (destino custom) e o Flutter precisa de URL sem Authorization.
 */
@ApiTags('media')
@Controller('media')
export class MidiaController {
  constructor(@Inject(UNSPLASH) private readonly unsplash: UnsplashCliente) {}

  @Get('covers/exact')
  async capaExata(@Query('q') q?: string): Promise<StreamableFile> {
    const termo = (q ?? '').trim();
    if (termo.length < 2) {
      throw new HttpException({ message: 'Informe q com pelo menos 2 caracteres.' }, HttpStatus.BAD_REQUEST);
    }
    const foto = await this.unsplash.fotoExata(termo);
    if (!foto) {
      throw new HttpException({ message: 'Capa não encontrada.' }, HttpStatus.NOT_FOUND);
    }
    return new StreamableFile(foto.bytes, { type: foto.mime });
  }
}
