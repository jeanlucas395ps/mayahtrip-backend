import { MigrationInterface, QueryRunner } from 'typeorm';

/** Capa do perfil do usuário (foto de fundo acima do avatar). */
export class PerfilCoverStorageKey1794852431581 implements MigrationInterface {
  name = 'PerfilCoverStorageKey1794852431581';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE identity.user_profiles
      ADD COLUMN IF NOT EXISTS cover_storage_key text
    `);
    await queryRunner.query(`
      COMMENT ON COLUMN identity.user_profiles.cover_storage_key IS
        'Chave no storage da foto de capa do perfil (wide).'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE identity.user_profiles
      DROP COLUMN IF EXISTS cover_storage_key
    `);
  }
}
