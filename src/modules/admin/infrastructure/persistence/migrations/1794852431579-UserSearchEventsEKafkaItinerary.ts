import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Sinais de busca para o ranking “Para você” + índice Maya por viagem.
 * Tópico Kafka de geração fica só em env (sem tabela).
 */
export class UserSearchEventsEKafkaItinerary1794852431579 implements MigrationInterface {
  name = 'UserSearchEventsEKafkaItinerary1794852431579';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.user_search_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES identity.users (id),
        query varchar(80) NOT NULL,
        lat double precision,
        lng double precision,
        created_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS user_search_events_user_created_idx
        ON catalog.user_search_events (user_id, created_at DESC)
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS maya_conversations_user_trip_idx
        ON maya.maya_conversations (user_id, trip_id, updated_at DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS maya.maya_conversations_user_trip_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS catalog.user_search_events_user_created_idx`);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.user_search_events`);
  }
}
