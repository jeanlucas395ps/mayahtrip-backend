import { Equals, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/** Corpo de `DELETE /v1/me` e `POST /v1/me/delete`. A palavra é estável; o app traduz a tela. */
export class ExcluirContaDto {
  @IsString()
  @Equals('EXCLUIR')
  confirm!: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  password?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8192)
  googleIdToken?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8192)
  appleIdentityToken?: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  appleNonce?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  appleAuthorizationCode?: string;
}
