/**
 * Traduções canónicas das cidades `is_popular` (KAN-130).
 * Fonte: D-1 da spec 122 + auditoria da lista em CorrigirCidadesPopularesPorPais1583.
 * Match por nome canónico (inglês/GeoNames) + iso2 do país.
 */
export type TraducaoCidadePopular = {
  /** Nome em `geography.cities.name` (lower-case na comparação). */
  nome: string;
  iso2: string;
  'pt-BR': string;
  en: string;
  es: string;
};

/** Só o payload actual de `/cities/popular` (lista fixa da migration 1583). */
export const TRADUCOES_CIDADES_POPULARES: readonly TraducaoCidadePopular[] = [
  { nome: 'rome', iso2: 'IT', 'pt-BR': 'Roma', en: 'Rome', es: 'Roma' },
  { nome: 'paris', iso2: 'FR', 'pt-BR': 'Paris', en: 'Paris', es: 'París' },
  { nome: 'barcelona', iso2: 'ES', 'pt-BR': 'Barcelona', en: 'Barcelona', es: 'Barcelona' },
  { nome: 'madrid', iso2: 'ES', 'pt-BR': 'Madri', en: 'Madrid', es: 'Madrid' },
  { nome: 'london', iso2: 'GB', 'pt-BR': 'Londres', en: 'London', es: 'Londres' },
  { nome: 'new york', iso2: 'US', 'pt-BR': 'Nova York', en: 'New York', es: 'Nueva York' },
  { nome: 'são paulo', iso2: 'BR', 'pt-BR': 'São Paulo', en: 'São Paulo', es: 'São Paulo' },
  { nome: 'sao paulo', iso2: 'BR', 'pt-BR': 'São Paulo', en: 'São Paulo', es: 'São Paulo' },
  { nome: 'milan', iso2: 'IT', 'pt-BR': 'Milão', en: 'Milan', es: 'Milán' },
  { nome: 'berlin', iso2: 'DE', 'pt-BR': 'Berlim', en: 'Berlin', es: 'Berlín' },
  { nome: 'vienna', iso2: 'AT', 'pt-BR': 'Viena', en: 'Vienna', es: 'Viena' },
  { nome: 'prague', iso2: 'CZ', 'pt-BR': 'Praga', en: 'Prague', es: 'Praga' },
  { nome: 'budapest', iso2: 'HU', 'pt-BR': 'Budapeste', en: 'Budapest', es: 'Budapest' },
  { nome: 'bratislava', iso2: 'SK', 'pt-BR': 'Bratislava', en: 'Bratislava', es: 'Bratislava' },
];

/** cityId estável de New York em staging/seed-top30 (premissa P-1). */
export const NEW_YORK_CITY_ID = '1ca337e4-2895-5e5c-b367-684b39b27047';

export function traducaoCidadePopular(
  nome: string,
  iso2: string,
  locale: 'pt-BR' | 'en' | 'es',
): string | undefined {
  const achada = TRADUCOES_CIDADES_POPULARES.find(
    (t) => t.nome === nome.trim().toLowerCase() && t.iso2.toUpperCase() === iso2.toUpperCase(),
  );
  return achada?.[locale];
}
