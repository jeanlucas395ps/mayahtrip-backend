import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * KAN-129 — limpeza HML de lugares de teste (Jean 02/12/2026).
 *
 * Critério de seleção (EXACT MATCH, case-insensitive, trim):
 *   name ∈ {
 *     'Meu Estabelecimento',
 *     'sococo da ema',
 *     'D\'Salgados',
 *     'D’Salgados'  (apóstrofo tipográfico U+2019)
 *   }
 *
 * NÃO usa LIKE genérico, nota 0, status ou UUID de capa 404.
 * Despublica (status = 'archived') após backup em catalog.places_backup_kan129.
 * Idempotente: reexecução não altera linhas já arquivadas com o mesmo critério.
 */
const NOMES_TESTE = [
  'meu estabelecimento',
  'sococo da ema',
  "d'salgados",
  'd’salgados',
];

export class LimpezaLugaresTesteKan1291794852431585 implements MigrationInterface {
  name = 'LimpezaLugaresTesteKan1291794852431585';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS catalog.places_backup_kan129 (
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

    // Backup + archive num único passo idempotente (INSERT…SELECT + UPDATE).
    await queryRunner.query(
      `
      INSERT INTO catalog.places_backup_kan129
        (id, slug, name, city_id, status, description, latitude, longitude, website_url, phone, created_at, updated_at)
      SELECT id, slug, name, city_id, status, description, latitude, longitude, website_url, phone, created_at, updated_at
      FROM catalog.places
      WHERE lower(trim(name)) = ANY($1::text[])
        AND status = 'active'
      ON CONFLICT (id) DO NOTHING
      `,
      [NOMES_TESTE],
    );

    const contagem = (await queryRunner.query(
      `
      SELECT count(*)::int AS total
      FROM catalog.places
      WHERE lower(trim(name)) = ANY($1::text[])
        AND status = 'active'
      `,
      [NOMES_TESTE],
    )) as { total: number }[];

    await queryRunner.query(
      `
      UPDATE catalog.places
      SET status = 'archived', updated_at = clock_timestamp()
      WHERE lower(trim(name)) = ANY($1::text[])
        AND status = 'active'
      `,
      [NOMES_TESTE],
    );

    const removidos = Number(contagem[0]?.total ?? 0);
    process.stdout.write(
      `[KAN-129] lugares de teste despublicados: ${removidos} (backup em catalog.places_backup_kan129)\n`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE catalog.places p
      SET status = b.status,
          updated_at = clock_timestamp()
      FROM catalog.places_backup_kan129 b
      WHERE p.id = b.id
    `);
    await queryRunner.query(`DROP TABLE IF EXISTS catalog.places_backup_kan129`);
  }
}
