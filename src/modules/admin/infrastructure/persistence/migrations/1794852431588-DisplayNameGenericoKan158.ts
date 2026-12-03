import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-158: backfill opcional — participantes de convite ainda pendentes cuja
 * display_name é a local-part do e-mail passam a «Viajante N» (sem PII).
 * Seguro e local: só linhas pending + match exacto com split_part(email,'@',1).
 */
export class DisplayNameGenericoKan1581794852431588 implements MigrationInterface {
  name = 'DisplayNameGenericoKan1581794852431588';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      WITH alvo AS (
        SELECT
          p.id AS participant_id,
          p.trip_id,
          lower(split_part(i.invited_email, '@', 1)) AS local_part
        FROM travel.trip_participants p
        JOIN travel.trip_invitations i ON i.participant_id = p.id
        WHERE i.status = 'pending'
          AND p.removed_at IS NULL
          AND p.joined_at IS NULL
          AND p.user_id IS NULL
          AND lower(p.display_name) = lower(split_part(i.invited_email, '@', 1))
      ),
      numerados AS (
        SELECT
          a.participant_id,
          a.trip_id,
          'Viajante ' || (
            COALESCE((
              SELECT MAX(
                CASE
                  WHEN p2.display_name ~ '^Viajante [0-9]+$'
                  THEN CAST(substring(p2.display_name from '[0-9]+$') AS int)
                  ELSE 0
                END
              )
              FROM travel.trip_participants p2
              WHERE p2.trip_id = a.trip_id AND p2.removed_at IS NULL
            ), 0)
            + ROW_NUMBER() OVER (PARTITION BY a.trip_id ORDER BY a.participant_id)
          ) AS novo_nome
        FROM alvo a
      )
      UPDATE travel.trip_participants p
      SET display_name = n.novo_nome
      FROM numerados n
      WHERE p.id = n.participant_id
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Irreversível de forma segura: a local-part não é reaplicada (fuga de PII).
    void queryRunner;
  }
}
