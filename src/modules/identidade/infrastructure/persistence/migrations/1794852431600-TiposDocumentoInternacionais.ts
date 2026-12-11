import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-330: passaporte, identidade, visto e os demais tipos de quem viaja. */
export class TiposDocumentoInternacionais1794852431600 implements MigrationInterface {
  name = 'TiposDocumentoInternacionais1794852431600';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const valor of ['passport', 'identity_card', 'visa', 'travel_insurance', 'train_ticket', 'lodging', 'ticket', 'other']) {
      await queryRunner.query(`ALTER TYPE identity.document_type ADD VALUE IF NOT EXISTS '${valor}'`);
    }
  }

  public async down(): Promise<void> {
    // PostgreSQL não remove valor de enum em uso.
  }
}
