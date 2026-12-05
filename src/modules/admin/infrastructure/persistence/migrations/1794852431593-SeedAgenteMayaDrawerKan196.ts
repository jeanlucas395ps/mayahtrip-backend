import { MigrationInterface, QueryRunner } from 'typeorm';
import { configuracaoMayaDrawer } from '../seeds/agente-maya-drawer';

/**
 * KAN-196: semeia o agente ativo trip_advisor da Maya (drawer) quando não há
 * nenhum agente ativo desse tipo. Só INSERT … WHERE NOT EXISTS: não actualiza,
 * desativa nem apaga agentes configurados no admin.
 */
export class SeedAgenteMayaDrawerKan1961794852431593 implements MigrationInterface {
  name = 'SeedAgenteMayaDrawerKan1961794852431593';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `INSERT INTO maya.maya_model_configs (provider, model_name, configuration, is_active)
       SELECT 'openai', 'gpt-4o-mini', $1::jsonb, true
       WHERE NOT EXISTS (
         SELECT 1 FROM maya.maya_model_configs
         WHERE is_active AND configuration->>'conversationType' = 'trip_advisor'
       )`,
      [JSON.stringify(configuracaoMayaDrawer())],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM maya.maya_model_configs WHERE configuration->>'seededBy' = 'KAN-196'`,
    );
  }
}
