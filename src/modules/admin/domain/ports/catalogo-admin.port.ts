export const CATALOGO_ADMIN = Symbol('CATALOGO_ADMIN');

export type IdiomaCatalogo = 'pt-BR' | 'en' | 'es';
export type StatusLugar = 'active' | 'archived';

export interface TraducaoEntrada {
  locale: IdiomaCatalogo;
  name: string | null;
  description: string | null;
}

export interface EnderecoEntrada {
  line1: string | null;
  neighborhood: string | null;
  postalCode: string | null;
  cityId: string | null;
}

export interface HorarioEntrada {
  weekday: number;
  openingTime: string | null;
  closingTime: string | null;
  isClosed: boolean;
}

export interface PrecoEntrada {
  currency: string | null;
  priceLevel: number | null;
  minimumPrice: number | null;
  maximumPrice: number | null;
}

export interface VisitaEntrada {
  recommendedDurationMinutes: number | null;
  bestTimeToVisit: string | null;
  accessibilityInformation: string | null;
}

export interface ReferenciaEntrada {
  provider: string;
  externalId: string;
  externalUrl: string | null;
  providerMetadata: Record<string, unknown> | null;
}

export interface SalvarLugar {
  slug: string;
  name: string;
  description: string | null;
  cityId: string | null;
  latitude: number | null;
  longitude: number | null;
  websiteUrl: string | null;
  phone: string | null;
  status: StatusLugar;
  translations: TraducaoEntrada[];
  categoryIds: string[];
  addresses: EnderecoEntrada[];
  openingHours: HorarioEntrada[];
  prices: PrecoEntrada[];
  visitInformation: VisitaEntrada[];
  externalReferences: ReferenciaEntrada[];
}

export interface LugarResumo {
  id: string;
  slug: string;
  name: string;
  status: StatusLugar;
  cityName: string | null;
}

export interface PaginaDeLugares {
  items: LugarResumo[];
  total: number;
  page: number;
  pageSize: number;
}

/** Contexto para montar o path GCS de mídia do lugar. */
export interface CaminhoMidiaDoLugar {
  countryName: string | null;
  cityName: string | null;
  placeSlug: string;
  placeName: string;
}

export interface LugarAdmin extends SalvarLugar {
  id: string;
  averageRating: number | null;
  totalReviews: number;
  media: { id: string; mediaType: string; attribution: string | null; sortOrder: number | null }[];
}

export interface CategoriaAdmin {
  id: string;
  slug: string;
  parentId: string | null;
  translations: { locale: IdiomaCatalogo; name: string }[];
}

export interface SalvarCategoria {
  slug: string;
  parentId: string | null;
  translations: { locale: IdiomaCatalogo; name: string }[];
}

export type FalhaCatalogo = 'ausente' | 'slug' | 'cidade' | 'categoria' | 'referencia' | 'em_uso' | 'mesmo' | 'invalido';

/** Busca read-only de cidades para o seletor do lugar. */
export interface CidadeResumoAdmin {
  id: string;
  name: string;
  countryName: string | null;
  countryIso2: string | null;
}

export interface PaisAdmin {
  id: string;
  name: string;
  iso2: string | null;
  iso3: string | null;
  citiesCount: number;
  coverStorageKey: string | null;
  isPopular: boolean;
  popularSort: number;
}

export interface CidadeAdmin {
  id: string;
  name: string;
  countryId: string;
  countryName: string | null;
  /** ISO-3166-1 alpha-2 do país — bandeira no painel/app. */
  countryIso2: string | null;
  latitude: number | null;
  longitude: number | null;
  coverStorageKey: string | null;
  isPopular: boolean;
  popularSort: number;
  /** Prioridade na busca do app (top mundiais); independente de Em alta. */
  isRelevant: boolean;
  relevantSort: number;
}

export interface PaginaDePaises {
  items: PaisAdmin[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginaDeCidades {
  items: CidadeAdmin[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CatalogoAdminRepositorio {
  listar(texto: string, status: StatusLugar | null, page: number, pageSize: number): Promise<PaginaDeLugares>;
  buscarCidades(texto: string): Promise<CidadeResumoAdmin[]>;
  listarPaises(texto: string, page: number, pageSize: number): Promise<PaginaDePaises>;
  salvarPais(
    id: string | null,
    entrada: {
      name: string;
      iso2: string | null;
      iso3: string | null;
      isPopular?: boolean;
      popularSort?: number;
      coverStorageKey?: string | null;
    },
  ): Promise<PaisAdmin | FalhaCatalogo>;
  listarCidadesAdmin(texto: string, countryId: string | null, page: number, pageSize: number): Promise<PaginaDeCidades>;
  salvarCidade(
    id: string | null,
    entrada: {
      name: string;
      countryId: string;
      latitude: number | null;
      longitude: number | null;
      isPopular?: boolean;
      popularSort?: number;
      isRelevant?: boolean;
      relevantSort?: number;
      coverStorageKey?: string | null;
    },
  ): Promise<CidadeAdmin | FalhaCatalogo>;
  definirCapaPais(id: string, chave: string): Promise<PaisAdmin | 'ausente'>;
  definirCapaCidade(id: string, chave: string): Promise<CidadeAdmin | 'ausente'>;
  obterPais(id: string): Promise<PaisAdmin | null>;
  obterCidade(id: string): Promise<CidadeAdmin | null>;
  ficha(id: string): Promise<LugarAdmin | null>;
  caminhoMidia(lugarId: string): Promise<CaminhoMidiaDoLugar | null>;
  salvar(id: string | null, entrada: SalvarLugar): Promise<LugarAdmin | FalhaCatalogo>;
  arquivar(id: string): Promise<LugarAdmin | 'ausente'>;
  unificar(destinoId: string, origemId: string): Promise<LugarAdmin | 'ausente' | 'mesmo'>;
  categorias(): Promise<CategoriaAdmin[]>;
  salvarCategoria(id: string | null, entrada: SalvarCategoria): Promise<CategoriaAdmin | FalhaCatalogo>;
  excluirCategoria(id: string): Promise<'ok' | 'ausente' | 'em_uso'>;
  adicionarMidia(lugarId: string, chave: string, tipo: 'photo' | 'video', atribuicao: string | null, ordem: number | null): Promise<{ id: string } | 'ausente'>;
  removerMidia(lugarId: string, midiaId: string): Promise<{ chave: string } | 'ausente'>;
  listarRelevantes(): Promise<LugarRelevanteAdmin[]>;
  adicionarRelevante(placeId: string, sortOrder?: number): Promise<LugarRelevanteAdmin | 'ausente' | 'duplicado'>;
  removerRelevante(placeId: string): Promise<'ok' | 'ausente'>;
}

export interface LugarRelevanteAdmin {
  placeId: string;
  name: string;
  cityName: string | null;
  status: StatusLugar;
  sortOrder: number;
  totalReviews: number;
}
