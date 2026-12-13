import { Transform, Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsNumber, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';

const DATA = /^\d{4}-\d{2}-\d{2}$/;

export class VisibilidadeDto {
  @IsIn(['private', 'public'])
  visibility!: 'private' | 'public';
}

export class PapelDto {
  @IsIn(['supreme_traveler', 'experienced_traveler', 'junior_assistant'])
  role!: 'supreme_traveler' | 'experienced_traveler' | 'junior_assistant';
}

export class PosseDto {
  @IsUUID()
  participantId!: string;
}

export class RenomearParticipanteDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  displayName!: string;
}

export class TokenDeConviteDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  token!: string;
}

export class ConviteDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(255)
  email!: string;

  @IsIn(['supreme_traveler', 'experienced_traveler', 'junior_assistant'])
  role!: 'supreme_traveler' | 'experienced_traveler' | 'junior_assistant';
}

export class DestinoDto {
  /** UUID da cidade (v4 ou v5 do seed/geografia). Contrato PATCH: cityId e/ou customName. */
  @IsOptional()
  @IsUUID('all')
  cityId?: string | null;

  /** Destino livre quando não há cityId de catálogo. */
  @IsOptional()
  @IsString()
  @MaxLength(150)
  customName?: string | null;

  /** KAN-207: primeiro dia deste bloco (inclusive). */
  @IsOptional()
  @Matches(DATA)
  arrivalDate?: string | null;

  /** KAN-207: último dia deste bloco (inclusive). */
  @IsOptional()
  @Matches(DATA)
  departureDate?: string | null;
}

export class AtualizarViagemDto {
  @IsOptional()
  @IsString()
  // KAN-177 retrabalho: o teto de 255 fica no use case, com a mensagem em português.
  // O @MaxLength do class-validator respondia em inglês antes de chegar lá.
  title?: string | null;

  @IsOptional()
  @Matches(DATA)
  startDate?: string | null;

  @IsOptional()
  @Matches(DATA)
  endDate?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationDays?: number | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DestinoDto)
  destinations?: DestinoDto[];
}

export class CriarViagemDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  description?: string | null;

  @IsOptional()
  @Matches(DATA)
  startDate?: string | null;

  @IsOptional()
  @Matches(DATA)
  endDate?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationDays?: number | null;

  @IsOptional()
  @IsIn(['suggested', 'community', 'from_scratch'])
  startMode?: 'suggested' | 'community' | 'from_scratch' = 'suggested';

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  adultCount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  childCount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  budgetAmount?: number | null;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Za-z]{3}$/)
  budgetCurrency?: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DestinoDto)
  destinations!: DestinoDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConviteDto)
  invites?: ConviteDto[];
}
