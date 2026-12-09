import { MigrationInterface, QueryRunner } from 'typeorm';

/** KAN-287: uma tabela para o ChatGPT e outra para o Google. */
export class LogChamadasGptGoogle1795100000000 implements MigrationInterface {
  name = 'LogChamadasGptGoogle1795100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS integration`);
    for (const tabela of ['gpt_call_logs', 'google_call_logs']) {
      await queryRunner.query(`
        CREATE TABLE IF NOT EXISTS integration.${tabela} (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          created_at timestamptz NOT NULL DEFAULT now(),
          origin text NOT NULL,
          operation text NOT NULL,
          method text NOT NULL,
          url text NOT NULL,
          http_status int,
          duration_ms int NOT NULL,
          request_payload jsonb,
          response_payload jsonb,
          error_message text
        )
      `);
      await queryRunner.query(`
        CREATE INDEX IF NOT EXISTS ${tabela}_created_at_idx
          ON integration.${tabela} (created_at DESC)
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS integration.google_call_logs`);
    await queryRunner.query(`DROP TABLE IF EXISTS integration.gpt_call_logs`);
  }
}
