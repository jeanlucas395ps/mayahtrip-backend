import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { canaisDe, CanaisDeAviso } from '../../../domain/preferencia-notificacao';
import { preferenciaDeViagem, PreferenciaDeViagem } from '../../../domain/preferencia-viagem';
import { PreferenciaGravada } from '../../../domain/preferencia';
import { PreferenciaRepositorio } from '../../../domain/ports/preferencia-repositorio.port';
import { LocaleOficial } from '../../../domain/value-objects/idioma.vo';

interface LinhaPreferencia {
  user_id: string;
  follow_device_locale: boolean;
  locale: LocaleOficial;
  follow_device_currency: boolean;
  display_currency: string;
  timezone: string | null;
}

@Injectable()
export class PreferenciaTypeOrmRepositorio implements PreferenciaRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async buscar(userId: string): Promise<PreferenciaGravada> {
    await this.dados.query(`INSERT INTO identity.user_preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`, [
      userId,
    ]);
    const linhas = await this.dados.query<LinhaPreferencia[]>(
      `SELECT user_id, follow_device_locale, locale, follow_device_currency, display_currency, timezone
       FROM identity.user_preferences WHERE user_id = $1`,
      [userId],
    );
    const linha = linhas[0];
    if (!linha) {
      throw new Error('preferência ausente');
    }
    return {
      userId: linha.user_id,
      segueIdioma: linha.follow_device_locale,
      idioma: linha.locale,
      segueMoeda: linha.follow_device_currency,
      moeda: linha.display_currency.trim(),
      fuso: linha.timezone,
    };
  }

  async salvar(preferencia: PreferenciaGravada): Promise<void> {
    await this.dados.query(
      `UPDATE identity.user_preferences
       SET follow_device_locale = $2,
           locale = $3,
           follow_device_currency = $4,
           display_currency = $5,
           timezone = $6,
           updated_at = now()
       WHERE user_id = $1`,
      [
        preferencia.userId,
        preferencia.segueIdioma,
        preferencia.idioma,
        preferencia.segueMoeda,
        preferencia.moeda,
        preferencia.fuso,
      ],
    );
  }

  async lerViagem(userId: string): Promise<PreferenciaDeViagem> {
    await this.garantirLinha(userId);
    const linhas = await this.dados.query<{ travel_profile: unknown }[]>(
      `SELECT travel_profile FROM identity.user_preferences WHERE user_id = $1`,
      [userId],
    );
    return preferenciaDeViagem(linhas[0]?.travel_profile);
  }

  async salvarViagem(userId: string, preferencia: PreferenciaDeViagem): Promise<void> {
    await this.garantirLinha(userId);
    await this.dados.query(
      `UPDATE identity.user_preferences SET travel_profile = $2::jsonb, updated_at = now() WHERE user_id = $1`,
      [userId, JSON.stringify(preferencia)],
    );
  }

  async lerCanais(userId: string): Promise<CanaisDeAviso> {
    await this.garantirLinha(userId);
    const linhas = await this.dados.query<{ notification_channels: unknown }[]>(
      `SELECT notification_channels FROM identity.user_preferences WHERE user_id = $1`,
      [userId],
    );
    return canaisDe(linhas[0]?.notification_channels);
  }

  async salvarCanais(userId: string, canais: CanaisDeAviso): Promise<void> {
    await this.garantirLinha(userId);
    await this.dados.query(
      `UPDATE identity.user_preferences SET notification_channels = $2::jsonb, updated_at = now() WHERE user_id = $1`,
      [userId, JSON.stringify(canais)],
    );
  }

  private async garantirLinha(userId: string): Promise<void> {
    await this.dados.query(`INSERT INTO identity.user_preferences (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING`, [userId]);
  }

  async moedasDeExibicao(): Promise<Set<string>> {
    const linhas = await this.dados.query<{ code: string }[]>(
      `SELECT code FROM finance.currency_definitions WHERE is_display AND is_active`,
    );
    return new Set(linhas.map((linha) => linha.code.trim()));
  }
}
