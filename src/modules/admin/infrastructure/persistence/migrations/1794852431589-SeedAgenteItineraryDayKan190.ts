import { MigrationInterface, QueryRunner } from 'typeorm';
import { configuracaoItineraryDay } from '../seeds/agente-itinerary-day';

/**
 * KAN-190: semeia o agente ativo itinerary_day (gpt-4o-mini) se ainda não
 * existir. Idempotente e compatível com a versão anterior: não actualiza,
 * desativa nem apaga o agente da Maya (trip_advisor / demais tipos).
 */
export class SeedAgenteItineraryDayKan1901794852431589 implements MigrationInterface {
  name = 'SeedAgenteItineraryDayKan1901794852431589';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO maya.maya_model_configs (provider, model_name, configuration, is_active)
       SELECT 'openai', 'gpt-4o-mini', $1::jsonb, true
       WHERE NOT EXISTS (
         SELECT 1 FROM maya.maya_model_configs
         WHERE configuration->>'conversationType' = 'itinerary_day'
       )`,
      [JSON.stringify(configuracaoItineraryDay())],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM maya.maya_model_configs
       WHERE configuration->>'conversationType' = 'itinerary_day'
         AND configuration->>'name' = 'Roteiro dia a dia'
         AND model_name = 'gpt-4o-mini'`,
    );
  }
}
