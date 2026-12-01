import { MigrationInterface, QueryRunner } from 'typeorm';

/** Capas e flag de popularidade para países/cidades (Nova Viagem + admin). */
export class GeografiaMidiaPopular1794852431573 implements MigrationInterface {
  name = 'GeografiaMidiaPopular1794852431573';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE geography.countries
        ADD COLUMN IF NOT EXISTS cover_storage_key text,
        ADD COLUMN IF NOT EXISTS is_popular boolean NOT NULL DEFAULT false,
        ADD COLUMN IF NOT EXISTS popular_sort integer NOT NULL DEFAULT 0
    `);
    await queryRunner.query(`
      ALTER TABLE geography.cities
        ADD COLUMN IF NOT EXISTS cover_storage_key text,
        ADD COLUMN IF NOT EXISTS is_popular boolean NOT NULL DEFAULT false,
        ADD COLUMN IF NOT EXISTS popular_sort integer NOT NULL DEFAULT 0
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS countries_popular_idx ON geography.countries (is_popular, popular_sort, name)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS cities_popular_idx ON geography.cities (is_popular, popular_sort, name)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS cities_name_trgm_idx ON geography.cities USING gin (name gin_trgm_ops)`,
    );
    // Países populares iniciais (parametrizáveis no painel).
    await queryRunner.query(`
      UPDATE geography.countries SET is_popular = true, popular_sort = v.sort
      FROM (VALUES
        ('IT', 1), ('FR', 2), ('ES', 3), ('BR', 4), ('US', 5), ('GB', 6)
      ) AS v(iso2, sort)
      WHERE UPPER(geography.countries.iso2) = v.iso2
    `);
    await queryRunner.query(`
      UPDATE geography.cities c
      SET is_popular = true, popular_sort = v.sort
      FROM geography.countries p,
      (VALUES
        ('rome', 'IT', 1), ('paris', 'FR', 2), ('barcelona', 'ES', 3), ('madrid', 'ES', 4),
        ('london', 'GB', 5), ('new york', 'US', 6), ('são paulo', 'BR', 7), ('sao paulo', 'BR', 7),
        ('milan', 'IT', 8)
      ) AS v(nome, iso2, sort)
      WHERE c.country_id = p.id
        AND UPPER(p.iso2) = v.iso2
        AND lower(c.name) = v.nome
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS geography.cities_popular_idx`);
    await queryRunner.query(`DROP INDEX IF EXISTS geography.countries_popular_idx`);
    await queryRunner.query(`ALTER TABLE geography.cities DROP COLUMN IF EXISTS popular_sort`);
    await queryRunner.query(`ALTER TABLE geography.cities DROP COLUMN IF EXISTS is_popular`);
    await queryRunner.query(`ALTER TABLE geography.cities DROP COLUMN IF EXISTS cover_storage_key`);
    await queryRunner.query(`ALTER TABLE geography.countries DROP COLUMN IF EXISTS popular_sort`);
    await queryRunner.query(`ALTER TABLE geography.countries DROP COLUMN IF EXISTS is_popular`);
    await queryRunner.query(`ALTER TABLE geography.countries DROP COLUMN IF EXISTS cover_storage_key`);
  }
}
