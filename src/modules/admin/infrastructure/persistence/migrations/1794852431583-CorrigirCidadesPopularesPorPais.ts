import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * GeografiaMidiaPopular1573 marcou is_popular só pelo nome da cidade
 * (Roma/US, Paris/CA, Londres/CA…). Recalibra com nome + iso2 do país.
 */
export class CorrigirCidadesPopularesPorPais1794852431583 implements MigrationInterface {
  name = 'CorrigirCidadesPopularesPorPais1794852431583';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE geography.cities
      SET is_popular = false, popular_sort = 0
      WHERE is_popular
    `);
    await queryRunner.query(`
      UPDATE geography.cities c
      SET is_popular = true, popular_sort = v.sort
      FROM geography.countries p,
      (VALUES
        ('rome', 'IT', 1),
        ('paris', 'FR', 2),
        ('barcelona', 'ES', 3),
        ('madrid', 'ES', 4),
        ('london', 'GB', 5),
        ('new york', 'US', 6),
        ('são paulo', 'BR', 7),
        ('sao paulo', 'BR', 7),
        ('milan', 'IT', 8),
        ('berlin', 'DE', 9),
        ('vienna', 'AT', 10),
        ('prague', 'CZ', 11),
        ('budapest', 'HU', 12),
        ('bratislava', 'SK', 13)
      ) AS v(nome, iso2, sort)
      WHERE c.country_id = p.id
        AND UPPER(p.iso2) = v.iso2
        AND lower(c.name) = v.nome
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Não restaura o seed por nome (errado de propósito).
    await queryRunner.query(`
      UPDATE geography.cities
      SET is_popular = false, popular_sort = 0
      WHERE is_popular
    `);
  }
}
