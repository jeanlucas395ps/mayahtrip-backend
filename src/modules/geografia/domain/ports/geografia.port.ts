export const GEOGRAFIA = Symbol('GEOGRAFIA');

export type IdiomaGeografia = 'pt-BR' | 'en' | 'es';

export interface DestinoLido {
  cityId: string;
  cityName: string;
  countryId: string;
  countryName: string;
  countryIso2: string | null;
  continentName: string | null;
  regionName: string | null;
  coverStorageKey: string | null;
  countryCoverStorageKey: string | null;
  isPopular: boolean;
  /** Prioridade na busca (top mundiais). */
  isRelevant: boolean;
  relevantSort: number;
}

export interface PaginaDeDestinos {
  items: DestinoLido[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CidadeLida extends DestinoLido {
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
}

export interface PaisLido {
  id: string;
  iso2: string | null;
  name: string;
  continentId: string | null;
  continentName: string | null;
  coverStorageKey: string | null;
  isPopular: boolean;
  popularSort: number;
}

export interface ContinenteLido {
  id: string;
  code: string | null;
  name: string;
  countryCount: number;
}

export interface GeografiaRepositorio {
  buscarDestinos(texto: string, idioma: IdiomaGeografia, page: number, pageSize: number): Promise<PaginaDeDestinos>;
  cidade(id: string, idioma: IdiomaGeografia): Promise<CidadeLida | null>;
  chaveCapaCidade(id: string): Promise<string | null>;
  chaveCapaPais(id: string): Promise<string | null>;
  paises(idioma: IdiomaGeografia): Promise<PaisLido[]>;
  paisesPopulares(idioma: IdiomaGeografia): Promise<PaisLido[]>;
  cidadesPopulares(idioma: IdiomaGeografia): Promise<DestinoLido[]>;
  continentes(idioma: IdiomaGeografia): Promise<ContinenteLido[]>;
}
