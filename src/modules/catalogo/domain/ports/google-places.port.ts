export const GOOGLE_PLACES = Symbol('GOOGLE_PLACES');

export interface ResultadoGooglePlace {
  placeId: string;
  name: string;
  address?: string | null;
  lat: number;
  lng: number;
  rating?: number | null;
  userRatingsTotal?: number | null;
  types: string[];
  primaryType?: string | null;
  photoReference?: string | null;
  priceLevel?: number | null;
  businessStatus?: string | null;
}

export interface DetalheGooglePlace extends ResultadoGooglePlace {
  phone?: string | null;
  website?: string | null;
  description?: string | null;
  openingHoursWeekdayText?: string[];
  /** Períodos brutos do Google (`opening_hours.periods`), se presentes. */
  openingHoursPeriods?: {
    open: { day: number; time: string };
    close?: { day: number; time: string };
  }[];
  reviews?: {
    authorName: string | null;
    rating: number | null;
    text: string | null;
    relativeTime: string | null;
  }[];
  photos: { reference: string; width?: number; height?: number }[];
}

export interface GooglePlacesCliente {
  /**
   * Nearby Search paginado (até ~60 resultados Google).
   * `page` 1-based com `pageSize` (ex.: 50).
   */
  nearby(opcoes: {
    lat: number;
    lng: number;
    idioma: string;
    page: number;
    pageSize: number;
    /** Sobrepõe o raio padrão (ex.: fallback 200 m no roteiro). */
    radiusM?: number;
  }): Promise<{ items: ResultadoGooglePlace[]; total: number; temMais: boolean }>;

  /**
   * Text Search com bias de localização, paginado.
   */
  textSearch(opcoes: {
    query: string;
    lat: number;
    lng: number;
    idioma: string;
    page: number;
    pageSize: number;
    /** KAN-254: `lodging` restringe a busca a hospedagem. */
    includedType?: string;
  }): Promise<{ items: ResultadoGooglePlace[]; total: number; temMais: boolean }>;

  detalhes(placeId: string, idioma: string): Promise<DetalheGooglePlace | null>;

  /** Baixa bytes da foto (proxy — não expõe a key ao cliente). */
  foto(photoReference: string, maxWidth?: number): Promise<{ bytes: Buffer; mime: string } | null>;

  /**
   * Faz request na Photo API (segue redirect). Só devolve a URL final se HTTP 200.
   * Links inválidos/quebrados retornam null e não devem ser cadastrados.
   */
  urlFotoSeOk(photoReference: string, maxWidth?: number): Promise<string | null>;

  /**
   * Capa de cidade: Text Search (aceita locality) → foto.
   * Cache Redis: mapa `gplaces:city-cover:v2:{cityId}` + bytes em `gplaces:photo:v2:…`.
   */
  capaCidade(opcoes: {
    cityId: string;
    query: string;
    lat: number | null;
    lng: number | null;
    idioma: string;
  }): Promise<{ bytes: Buffer; mime: string } | null>;

  /**
   * KAN-430: Text Search que mantém locality. O `textSearch` do roteiro descarta cidade.
   */
  buscarLocalidade(opcoes: {
    query: string;
    lat: number;
    lng: number;
    idioma: string;
  }): Promise<ResultadoGooglePlace[]>;
}
