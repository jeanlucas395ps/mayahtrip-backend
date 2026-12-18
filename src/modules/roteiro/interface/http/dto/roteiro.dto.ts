import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class DiaDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(366)
  dayNumber!: number;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  destinationId?: string;
}

export class CidadeDoDiaDto {
  /** `null` limpa as cidades do dia (KAN-243). */
  @ValidateIf((dto: CidadeDoDiaDto) => dto.cityName !== null)
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  cityName!: string | null;
}

export class CidadesDoDiaDto {
  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID('4', { each: true })
  destinationIds!: string[];
}

export class ParadaDto {
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder!: number;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/)
  startTime?: string;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/)
  endTime?: string;

  @IsOptional()
  @IsIn(['flight', 'train', 'bus', 'car', 'boat', 'lodging', 'custom'])
  kind?: 'flight' | 'train' | 'bus' | 'car' | 'boat' | 'lodging' | 'custom';

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  carrier?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  serviceNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  originLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  destinationLabel?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/)
  departureAt?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/)
  arrivalAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  seat?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  bookingReference?: string;

  @IsOptional()
  @IsUUID('4')
  attachmentDocId?: string;

  @IsOptional()
  @IsUUID('4')
  lodgingId?: string;

  @ValidateIf((parada: ParadaDto) => !!parada.lodgingId)
  @IsIn(['breakfast', 'break', 'check_in', 'check_out', 'overnight', 'other'])
  lodgingMoment?: 'breakfast' | 'break' | 'check_in' | 'check_out' | 'overnight' | 'other';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
  placeId?: string;
}

export class PlanejamentoParadaDto {
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  estimatedCost?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  ticketUrl?: string;

  @IsOptional()
  @IsIn(['pago', 'reservar', 'verificar'])
  planningStatus?: 'pago' | 'reservar' | 'verificar';

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  startTime?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(5)
  @Max(1440)
  durationMinutes?: number;

  @IsOptional()
  @IsUUID()
  dayId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  bookingReference?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}

/** KAN-281: posição visível em que o Desfazer devolve a parada. */
export class RestaurarParadaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class AlternativaParadaDto {
  @IsBoolean()
  alternative!: boolean;
}

export class ReordenarParadasDto {
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  stopIds!: string[];
}

export class GerarDto {
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  interests?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(40)
  pace?: string;
}

export class ParadaImportadaDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title!: string;

  @IsOptional()
  @Matches(/^\d{2}:\d{2}$/)
  startTime?: string;
}

export class DiaImportadoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(366)
  dayNumber!: number;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  cityName?: string;

  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => ParadaImportadaDto)
  stops!: ParadaImportadaDto[];
}

export class ImportarPreviaDto {
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  text?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8_000_000)
  pdfBase64?: string;
}

export class ImportarConfirmarDto {
  @IsArray()
  @ArrayMaxSize(31)
  @ValidateNested({ each: true })
  @Type(() => DiaImportadoDto)
  days!: DiaImportadoDto[];
}

export class DeslocamentoDto {
  @IsOptional()
  @IsString()
  fromStopId?: string;

  @IsOptional()
  @IsString()
  toStopId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(50)
  transportType!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  durationSeconds?: number;
}

export class PontoRotaDto {
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;
}

export class RotaDto {
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => PontoRotaDto)
  points!: PontoRotaDto[];

  @IsOptional()
  @IsIn(['WALK', 'DRIVE'])
  travelMode?: 'WALK' | 'DRIVE';
}
