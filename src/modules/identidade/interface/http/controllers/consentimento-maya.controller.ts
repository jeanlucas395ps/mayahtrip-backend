import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Patch, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { IsBoolean } from 'class-validator';
import { DataSource } from 'typeorm';
import { consentimentoVigente, novoConsentimento, ConsentimentoMaya } from '../../../domain/consentimento-maya';
import { AccessTokenGuard, RequestComConta } from '../guards/access-token.guard';

class ConsentimentoMayaDto {
  @IsBoolean()
  granted!: boolean;
}

@Controller('me/preferences')
@UseGuards(AccessTokenGuard)
export class ConsentimentoMayaController {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  @Get('maya-consent')
  async ver(@Req() request: RequestComConta): Promise<{ consent: ConsentimentoMaya | null; vigente: boolean }> {
    const consent = await lerConsentimento(this.dados, request.contaId);
    return { consent, vigente: consentimentoVigente(consent) };
  }

  @Patch('maya-consent')
  @HttpCode(HttpStatus.OK)
  async gravar(
    @Req() request: RequestComConta,
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })) dto: ConsentimentoMayaDto,
  ): Promise<{ consent: ConsentimentoMaya; vigente: boolean }> {
    const consent = novoConsentimento(dto.granted, new Date());
    await this.dados.query(
      `INSERT INTO identity.user_preferences (user_id, maya_ai_consent)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (user_id) DO UPDATE
         SET maya_ai_consent = EXCLUDED.maya_ai_consent, updated_at = now()`,
      [request.contaId, JSON.stringify(consent)],
    );
    return { consent, vigente: consentimentoVigente(consent) };
  }
}

export async function lerConsentimento(dados: DataSource, userId: string): Promise<ConsentimentoMaya | null> {
  const linhas = await dados.query<{ maya_ai_consent: ConsentimentoMaya | null }[]>(
    `SELECT maya_ai_consent FROM identity.user_preferences WHERE user_id = $1`,
    [userId],
  );
  const valor = linhas[0]?.maya_ai_consent;
  if (!valor || typeof valor !== 'object') return null;
  return valor;
}
