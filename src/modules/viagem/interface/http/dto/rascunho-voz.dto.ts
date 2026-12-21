import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export const TIPOS_VIAGEM_VOZ = ['solo', 'casal', 'familia', 'amigos', 'negocios'] as const;
export type TipoViagemVoz = (typeof TIPOS_VIAGEM_VOZ)[number];

export const FAIXAS_ORCAMENTO_VOZ = ['economico', 'moderado', 'conforto', 'luxo'] as const;
export type FaixaOrcamentoVoz = (typeof FAIXAS_ORCAMENTO_VOZ)[number];

export class RascunhoVozEntradaDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : undefined))
  @IsString()
  @MaxLength(20)
  language?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : undefined))
  @Matches(DATA_ISO)
  currentDate?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : undefined))
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : Number.NaN;
  })
  @IsNumber()
  @Min(0.1)
  durationSeconds?: number;
}

export class DestinoRascunhoVozDto {
  @IsString()
  @MaxLength(150)
  nomeOriginal!: string;

  @IsString()
  @MaxLength(150)
  nomeResolvido!: string;

  @IsOptional()
  @IsString()
  cityId!: string | null;

  @IsOptional()
  @IsString()
  countryId!: string | null;

  @IsOptional()
  @IsString()
  countryName!: string | null;

  @IsOptional()
  @IsString()
  countryIso2!: string | null;

  @IsBoolean()
  reconciliado!: boolean;

  @IsOptional()
  @Matches(DATA_ISO)
  arrivalDate!: string | null;

  @IsOptional()
  @Matches(DATA_ISO)
  departureDate!: string | null;
}

export class ViajantesRascunhoVozDto {
  @IsInt()
  @Min(1)
  @Max(20)
  adultos!: number;

  @IsInt()
  @Min(0)
  @Max(20)
  criancas!: number;
}

export class OrcamentoRascunhoVozDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  valor!: number | null;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{3}$/)
  moeda!: string | null;

  @IsOptional()
  @IsIn(FAIXAS_ORCAMENTO_VOZ)
  faixa!: FaixaOrcamentoVoz | null;
}

export class RascunhoViagemVozDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  tituloSugerido!: string | null;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DestinoRascunhoVozDto)
  destinos!: DestinoRascunhoVozDto[];

  @IsOptional()
  @Matches(DATA_ISO)
  dataInicio!: string | null;

  @IsOptional()
  @Matches(DATA_ISO)
  dataFim!: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  duracaoDias!: number | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => ViajantesRascunhoVozDto)
  numViajantes!: ViajantesRascunhoVozDto | null;

  @IsOptional()
  @IsIn(TIPOS_VIAGEM_VOZ)
  tipoViagem!: TipoViagemVoz | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => OrcamentoRascunhoVozDto)
  orcamento!: OrcamentoRascunhoVozDto | null;

  @IsArray()
  @IsString({ each: true })
  interesses!: string[];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  observacoes!: string | null;

  @IsArray()
  @IsString({ each: true })
  camposFaltantes!: string[];

  @IsNumber()
  @Min(0)
  @Max(1)
  confianca!: number;
}

export interface MetricasRascunhoVozResposta {
  latenciaTotalMs: number;
  latenciaTranscricaoMs: number;
  latenciaExtracaoMs: number;
  custoEstimadoUsd: number;
}

export interface RespostaRascunhoVoz {
  transcricao: string;
  idioma: string;
  rascunho: RascunhoViagemVozDto;
  metricas: MetricasRascunhoVozResposta;
}
