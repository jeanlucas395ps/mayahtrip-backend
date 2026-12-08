import { IsBoolean, IsIn, IsNumber, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { TIPOS_HOSPEDAGEM } from '../../../domain/estadia';

const INSTANTE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/;

export class HospedagemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;

  @IsIn(TIPOS_HOSPEDAGEM)
  lodgingType!: (typeof TIPOS_HOSPEDAGEM)[number];

  @IsIn(['google', 'manual'])
  source!: 'google' | 'manual';

  @IsOptional()
  @IsString()
  @MaxLength(255)
  googlePlaceId?: string;

  @IsOptional()
  @IsNumber()
  lat?: number;

  @IsOptional()
  @IsNumber()
  lng?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  photoUrl?: string;

  @Matches(INSTANTE)
  checkInAt!: string;

  @Matches(INSTANTE)
  checkOutAt!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsBoolean()
  autoItems?: boolean;
}

export class HospedagemPatchDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string | null;

  @IsOptional()
  @IsIn(TIPOS_HOSPEDAGEM)
  lodgingType?: (typeof TIPOS_HOSPEDAGEM)[number];

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string | null;

  @IsOptional()
  @Matches(INSTANTE)
  checkInAt?: string;

  @IsOptional()
  @Matches(INSTANTE)
  checkOutAt?: string;
}
