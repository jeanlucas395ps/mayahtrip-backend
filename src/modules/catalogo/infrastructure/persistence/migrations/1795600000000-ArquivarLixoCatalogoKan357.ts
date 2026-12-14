import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-357 — despublica os registros de teste/lixo listados no ticket (QA 14/12).
 *
 * Critério: nome EXATO (lower + trim), sem LIKE, só lugares `active`.
 * Não apaga: backup em `catalog.places_backup_kan357` + `status = 'archived'`.
 * Idempotente. Para outros candidatos, ver `scripts/auditoria-catalogo-kan357.sql`
 * (o Jean revisa e decide).
 */
export const NOMES_LIXO_KAN357: readonly string[] = [
  'meu estabelecimento',
  'sococo da ema',
  'presença grego especial',
  'marcelo eduardo da igreja',
  'palestrante cristão',
];

export class ArquivarLixoCatalogoKan3571795600000000 implements MigrationInterface {
  name = 'ArquivarLixoCatalogoKan3571795600000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.places_backup_kan357 (
        id uuid PRIMARY KEY,
        slug varchar(180),
        name varchar(200) NOT NULL,
        city_id uuid,
        status varchar(30) NOT NULL,
        description text,
        latitude numeric,
        longitude numeric,
        website_url text,
        phone varchar(40),
        created_at timestamptz,
        updated_at timestamptz,
        backed_up_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(
      `
      INSERT INTO catalog.places_backup_kan357
        (id, slug, name, city_id, status, description, latitude, longitude, website_url, phone, created_at, updated_at)
      SELECT id, slug, name, city_id, status, description, latitude, longitude, website_url, phone, created_at, updated_at
      FROM catalog.places
      WHERE lower(trim(name)) = ANY($1::text[])
        AND status = 'active'
      ON CONFLICT (id) DO NOTHING
      `,
      [NOMES_LIXO_KAN357],
    );

    const contagem = (await queryRunner.query(
      `
      SELECT count(*)::int AS total
      FROM catalog.places
      WHERE lower(trim(name)) = ANY($1::text[])
        AND status = 'active'
      `,
      [NOMES_LIXO_KAN357],
    )) as { total: number }[];

    await queryRunner.query(
      `
      UPDATE catalog.places
      SET status = 'archived', updated_at = clock_timestamp()
      WHERE lower(trim(name)) = ANY($1::text[])
        AND status = 'active'
      `,
      [NOMES_LIXO_KAN357],
    );

    process.stdout.write(
      `[KAN-357] lugares de lixo despublicados: ${Number(contagem[0]?.total ?? 0)} (backup em catalog.places_backup_kan357)\n`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE catalog.places p
      SET status = b.status,
          updated_at = clock_timestamp()
      FROM catalog.places_backup_kan357 b
      WHERE p.id = b.id
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.places_backup_kan357`);
  }
}
