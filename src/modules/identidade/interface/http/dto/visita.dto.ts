import { IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export class MarcarPaisDto {
  /** UUID do país ou ISO2 (`FR`, `br`). */
  @IsString()
  @Matches(/^(?:[0-9a-fA-F-]{36}|[A-Za-z]{2})$/)
  paisId!: string;

  @IsOptional()
  @IsString()
  quando?: string;
}

export class MarcarCidadeDto {
  @IsUUID()
  cidadeId!: string;

  @IsOptional()
  @IsString()
  quando?: string;
}
