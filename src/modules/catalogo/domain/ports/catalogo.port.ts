export const CATALOGO = Symbol('CATALOGO');

export type IdiomaCatalogo = 'pt-BR' | 'en' | 'es';

export interface CategoriaLida {
  id: string;
  slug: string;
  name: string;
  parentId: string | null;
}

export interface ResumoLido {
  averageRating: number | null;
  totalReviews: number;
}

/** Contagem de avaliações locais por estrela. Chaves fixas de 1 a 5. */
export interface DistribuicaoNota {
  '1': number;
  '2': number;
  '3': number;
  '4': number;
  '5': number;
}

export interface DicaLida {
  id: string;
  userId: string;
  username: string | null;
  displayName: string | null;
  content: string;
  /** Nota 1–5 quando a dica veio de review (Google ou MayahTrip). */
  rating?: number | null;
  relativeTime?: string | null;
  /** Origem da dica na ficha. */
  source?: 'google_places' | 'mayahtrip' | null;
  /** Marcas «Útil» de quem leu. Só nas dicas locais; o Google não traz. */
  helpfulCount?: number;
  markedHelpfulByMe?: boolean;
}

export interface LugarBuscado {
  id: string;
  slug: string;
  name: string;
  cityId: string | null;
  cityName: string | null;
  categories: CategoriaLida[];
  /** Slug canônico das 11 categorias (Imagery) — para placeholder no app. */
  categorySlug: string | null;
  averageRating: number | null;
  totalReviews: number;
  mediaCount: number;
  coverMediaId: string | null;
  /** Distância em km do ponto de busca (quando lat/lng foram enviados). */
  distanceKm?: number | null;
  /** Origem do resultado na busca. */
  source?: 'local' | 'osm' | 'google_places';
  /**
   * Campos ainda sem dado rico (nota, mídia, etc.) — o app mostra skeleton.
   * Típico de hits externos recém-chegados.
   */
  skeleton?: boolean;
  /** `place_id` Google (quando source = google_places). */
  googlePlaceId?: string | null;
  /** KAN-408: tipo hierárquico de entidade na pesquisa. */
  entityType?: 'pais' | 'estado' | 'cidade' | 'ponto_turistico' | 'experiencia_estabelecimento';
  /** KAN-408: rótulo legível do tipo (ex.: País, Estado, Cidade, Ponto turístico, Restaurante). */
  entityTypeLabel?: string;
  /** Referência da 1ª foto Google (capa via proxy). */
  googlePhotoReference?: string | null;
}


export interface BuscaLugaresOpcoes {
  texto: string;
  idioma: IdiomaCatalogo;
  page: number;
  pageSize: number;
  lat: number;
  lng: number;
}

export interface PaginaDeLugares {
  items: LugarBuscado[];
  total: number;
  page: number;
  pageSize: number;
}

export interface EnderecoLido {
  id: string;
  line1: string | null;
  neighborhood: string | null;
  postalCode: string | null;
  cityId: string | null;
}

export interface HorarioLido {
  id: string;
  weekday: number;
  openingTime: string | null;
  closingTime: string | null;
  isClosed: boolean;
}

export interface PrecoLido {
  id: string;
  currency: string | null;
  priceLevel: number | null;
  minimumPrice: number | null;
  maximumPrice: number | null;
}

export interface VisitaLida {
  id: string;
  recommendedDurationMinutes: number | null;
  bestTimeToVisit: string | null;
  accessibilityInformation: string | null;
}

export interface MidiaLida {
  id: string;
  mediaType: string;
  attribution: string | null;
  sortOrder: number | null;
  /** URL externa validada (ex.: foto Google com HTTP 200). */
  externalUrl?: string | null;
}

export interface ReferenciaLida {
  id: string;
  provider: string;
  externalId: string;
  externalUrl: string | null;
  providerMetadata: Record<string, unknown> | null;
  lastSyncedAt: string | null;
}

export interface ReviewLida {
  id: string;
  userId: string;
  username: string | null;
  displayName: string | null;
  rating: number | null;
  text: string | null;
  /** KAN-322: etiquetas da review. */
  tags: string[];
  createdAt: string | null;
}

export interface LugarLido extends LugarBuscado {
  /** KAN-358: true quando o usuário autenticado salvou este lugar. */
  isSaved?: boolean;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  websiteUrl: string | null;
  phone: string | null;
  addresses: EnderecoLido[];
  openingHours: HorarioLido[];
  /** Textos legíveis do Google (`weekdayDescriptions`), se houver. */
  openingHoursWeekdayText?: string[];
  prices: PrecoLido[];
  visitInformation: VisitaLida[];
  media: MidiaLida[];
  /**
   * Mídia para o carrossel “Vídeos e fotos”:
   * - sem review MayahTrip → fotos Google (ou catálogo);
   * - com review MayahTrip → só mídia das reviews (capa continua via /cover).
   */
  galleryMedia?: MidiaLida[];
  /** Quantidade de reviews publicadas no MayahTrip (não Google). */
  localReviewsCount?: number;
  /** Avaliações locais por estrela. Zeros quando o lugar ainda não tem nota no MayahTrip. */
  ratingDistribution?: DistribuicaoNota;
  externalReferences: ReferenciaLida[];
  communityTips: DicaLida[];
}

export interface FotoUpsertValidada {
  url: string;
  reference?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface PayloadUpsertOsm {
  placeId: string;
  provider: 'osm' | 'google_places';
  externalId: string;
  osmType: string;
  osmId: string;
  name: string;
  lat: number;
  lng: number;
  categorySlug: string;
  /** Preenchido quando a geografia resolve a cidade; upsert grava se vier. */
  cityId?: string | null;
  cityName: string | null;
  countryCode: string | null;
  neighborhood: string | null;
  line1: string | null;
  displayName: string | null;
  idioma: IdiomaCatalogo;
  googlePhotoReference?: string | null;
  rating?: number | null;
  userRatingsTotal?: number | null;
  description?: string | null;
  phone?: string | null;
  website?: string | null;
  priceLevel?: number | null;
  businessStatus?: string | null;
  types?: string[];
  openingHoursWeekdayText?: string[];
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
  /** Só URLs de foto que responderam HTTP 200. */
  fotosValidadas?: FotoUpsertValidada[];
  /** Snapshot bruto opcional para auditoria. */
  googleDetalheBruto?: Record<string, unknown> | null;
}

export interface CatalogoRepositorio {
  buscar(opcoes: BuscaLugaresOpcoes): Promise<PaginaDeLugares>;
  lugar(id: string, idioma: IdiomaCatalogo): Promise<LugarLido | null>;
  chaveDeMidia(lugarId: string, midiaId: string): Promise<string | null>;
  /** URL externa da mídia (foto Google validada), se houver. */
  urlExternaDeMidia(lugarId: string, midiaId: string): Promise<string | null>;
  /** Mapa external_id (`node/123`) → place_id já persistido. */
  idsPorOsm(externalIds: string[]): Promise<Map<string, string>>;
  enfileirarUpsertOsm(payload: PayloadUpsertOsm, eventType: string): Promise<void>;
  upsertDeOsm(payload: PayloadUpsertOsm): Promise<string>;
  /**
   * KAN-179: cidade da geografia mais próxima da coordenada (caixa de ~0,5°),
   * no idioma pedido; `null` se não houver. Usada quando o lugar não tem `city_id`.
   */
  cidadeMaisProxima?(lat: number, lng: number, idioma: IdiomaCatalogo, enderecoGoogle?: string | null): Promise<{ id: string; name: string } | null>;
  /** KAN-179: persiste city_id resolvido quando o lugar está com city_id NULL no banco. */
  atualizarCidadeSeVazia?(placeId: string, cityId: string): Promise<void>;
  /** KAN-357: dos ids/place_ids externos dados, os arquivados ou não listados no catálogo. */
  ocultos?(ids: string[], externos: string[]): Promise<{ ids: Set<string>; externos: Set<string> }>;
  /** KAN-408: busca países, estados/regiões e cidades no schema geography para ordenação hierárquica. */
  buscarEntidadesGeograficas?(termo: string, idioma: IdiomaCatalogo): Promise<LugarBuscado[]>;
  /** KAN-358: salva ou remove o lugar dos favoritos do usuário. */
  salvarLugar(userId: string, placeId: string, salvar: boolean): Promise<void>;
  /** KAN-358: retorna true se o usuário já salvou este lugar. */
  isSalvo(userId: string, placeId: string): Promise<boolean>;
  /** KAN-358: ids dos lugares ativos salvos pelo usuário (mais recentes primeiro) e o total. */
  idsSalvos?(userId: string, page: number, pageSize: number): Promise<{ ids: string[]; total: number }>;
  /** KAN-358: lista reviews da comunidade para o chip de reviews. */
  reviewsDeLugar(placeId: string, page: number, pageSize: number): Promise<{ items: ReviewLida[]; total: number }>;
}
