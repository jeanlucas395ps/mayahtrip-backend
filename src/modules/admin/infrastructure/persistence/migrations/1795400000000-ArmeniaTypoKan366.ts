import { MigrationInterface, QueryRunner } from 'typeorm';

export class ArmeniaTypoKan3661795400000000 implements MigrationInterface {
  name = 'ArmeniaTypoKan3661795400000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE geography.geographic_translations
       SET translated_name = 'Armênia'
       WHERE entity_type = 'country'
         AND locale = 'pt-BR'
         AND translated_name = 'Arménia'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE geography.geographic_translations
       SET translated_name = 'Arménia'
       WHERE entity_type = 'country'
         AND locale = 'pt-BR'
         AND translated_name = 'Armênia'`,
    );
  }
}
