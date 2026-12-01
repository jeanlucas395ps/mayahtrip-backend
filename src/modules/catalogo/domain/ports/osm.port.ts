export const OSM_BUSCA = Symbol('OSM_BUSCA');

export interface ResultadoOsm {
  osmType: 'node' | 'way' | 'relation' | string;
  osmId: string;
  name: string;
  lat: number;
  lng: number;
  classe?: string;
  tipo?: string;
  cityName?: string | null;
  countryCode?: string | null;
  neighborhood?: string | null;
  line1?: string | null;
  displayName?: string | null;
  raw?: Record<string, unknown>;
}

export interface OsmBuscaCliente {
  buscar(texto: string, opcoes: { lat: number; lng: number; idioma: string; limite: number }): Promise<ResultadoOsm[]>;
}
