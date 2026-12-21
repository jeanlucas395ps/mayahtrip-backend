import { MigrationInterface, QueryRunner } from 'typeorm';
import { PROMPT_MAYA_DRAWER } from '../seeds/agente-maya-drawer';

/**
 * KAN-363: atualiza o prompt do agente semeado pela KAN-196 caso ainda contenha
 * a restrição literal «NÃO crie viagem» que fazia a Maya recusar «Como crio uma viagem?».
 * Não altera agentes criados ou customizados manualmente no admin.
 */
export class AtualizarPromptMayaDrawerKan3631795400000000 implements MigrationInterface {
  name = 'AtualizarPromptMayaDrawerKan3631795400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE maya.maya_model_configs
       SET configuration = jsonb_set(configuration, '{prompts}', to_jsonb($1::text))
       WHERE configuration->>'seededBy' = 'KAN-196'
         AND configuration->>'prompts' LIKE '%NÃO crie viagem%'`,
      [PROMPT_MAYA_DRAWER],
    );
  }

  public async down(): Promise<void> {
    // Reversão não destrutiva: mantém o prompt sem recusa.
  }
}
