import { PessoaRestrita } from './pessoa-restrita';

export const COMUNIDADE = Symbol('COMUNIDADE');
export type { PessoaRestrita };

export type AbaDoFeed = 'para-voce' | 'seguindo' | 'proximas-viagens' | 'salvos' | 'em-alta';
export type Visibilidade = 'public' | 'private';

/** Resposta pública/autenticada do feed (array paginado via page/pageSize). Sem e-mail/telefone. */
export interface PublicacaoLida {
  id: string;
  authorId: string;
  username: string;
  displayName: string;
  content: string | null;
  visibility: Visibilidade;
  origin: 'user' | 'review';
  liked: boolean;
  saved: boolean;
  /** KAN-314: true quando o leitor segue o autor do post. */
  following?: boolean;
  likeCount: number;
  commentCount: number;
  /** Contador vitalício de views (KAN-147). */
  viewCount: number;
  /** KAN-159: cityId/cityName localizados; null quando o lugar não tem cidade. */
  places: {
    id: string;
    name: string;
    cityId: string | null;
    cityName: string | null;
    /** KAN-164: média do catálogo; null sem avaliações. */
    averageRating: number | null;
    totalReviews: number;
    /** KAN-164: categoria oficial (slug) e nome no idioma do pedido; null se desconhecida. */
    categorySlug: string | null;
    categoryName: string | null;
  }[];
  mentions: { userId: string; username: string }[];
  cover: { id: string; width: number; height: number } | null;
  /** KAN-322: fotos/vídeos do autor, na ordem de envio. Vazio = sem mídia. */
  media: MidiaPublicada[];
  /** Nota da review (1–5). Null em post que não é avaliação. */
  rating: number | null;
  /** Etiquetas da review. A coluna ainda não existe: fica vazia. */
  tags: string[];
}

export interface MidiaPublicada {
  id: string;
  type: 'photo' | 'video';
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  order: number;
}

/** Resposta de «Em alta» com indicador da janela usada (KAN-147). */
export interface FeedEmAltaResposta {
  items: PublicacaoLida[];
  janela: 'atual' | 'anterior';
}

export type FeedResposta = PublicacaoLida[] | FeedEmAltaResposta;

export interface ViewRegistrada {
  publicacao: PublicacaoLida;
  counted: boolean;
}

export interface FeedPaginacao {
  page: number;
  pageSize: number;
}

export interface ComentarioLido {
  id: string;
  authorId: string;
  username: string;
  displayName: string;
  content: string;
  parentId: string | null;
  likeCount: number;
  liked: boolean;
  edited: boolean;
  removed: boolean;
  replies: ComentarioLido[];
}

export interface CurtidaLida {
  userId: string;
  username: string;
  displayName: string;
  following: boolean;
  requested: boolean;
}

export interface PessoaBusca {
  userId: string;
  username: string;
  displayName: string;
  city: string | null;
  isPrivate: boolean;
}

export interface PessoaLista extends PessoaBusca {
  hasAvatar: boolean;
}

export interface PublicacaoNova {
  content: string | null;
  visibility: Visibilidade;
  placeIds: string[];
  mentionIds: string[];
}

/** KAN-324: o autor altera legenda, nota e a ordem das mídias. */
export interface EdicaoPublicacao {
  content?: string | null;
  rating?: number | null;
  mediaOrder?: string[];
}

export interface MidiaNova {
  storageKey: string;
  mime: string;
  width: number;
  height: number;
  byteSize: number;
}

export interface MidiaAvaliacao extends MidiaNova {
  mediaType: 'photo' | 'video';
  /** Obrigatório para vídeo (CHECK duration_seconds BETWEEN 1 AND 60). */
  durationSeconds?: number | null;
}

export interface AvaliacaoNova {
  rating: number;
  reviewText: string | null;
  midias: MidiaAvaliacao[];
  stopId?: string | null;
  markStopDone?: boolean;
  /** KAN-322: etiquetas escolhidas na review (normalizadas, ≤ 10). */
  tags?: string[];
}

export interface DenunciaNova {
  categoryId: string;
  description: string | null;
  postId: string | null;
  commentId: string | null;
  reviewId: string | null;
  reportedUserId: string | null;
}

export type FalhaComunidade =
  | 'ausente'
  | 'proibido'
  | 'lugar'
  | 'pessoa'
  | 'midia'
  | 'nota'
  | 'legenda'
  | 'vazio'
  | 'nivel'
  | 'pedido'
  | 'categoria'
  | 'alvo'
  | 'conteudo'
  | 'autor';

export interface ComunidadeRepositorio {
  feed(userId: string | null, aba: AbaDoFeed, paginacao?: FeedPaginacao): Promise<FeedResposta>;
  meusPosts(userId: string, paginacao?: FeedPaginacao): Promise<PublicacaoLida[]>;
  mencoes(userId: string, paginacao?: FeedPaginacao): Promise<PublicacaoLida[]>;
  editar(userId: string, postId: string, entrada: EdicaoPublicacao): Promise<PublicacaoLida | FalhaComunidade>;
  apagar(userId: string, postId: string): Promise<'ok' | FalhaComunidade>;
  criar(userId: string, entrada: PublicacaoNova): Promise<PublicacaoLida | FalhaComunidade>;
  anexar(userId: string, postId: string, midia: MidiaNova): Promise<PublicacaoLida | FalhaComunidade>;
  salvar(userId: string, postId: string, salvo: boolean): Promise<PublicacaoLida | FalhaComunidade>;
  curtir(userId: string, postId: string, ativo: boolean): Promise<PublicacaoLida | FalhaComunidade>;
  /** KAN-147: no máximo 1 view/(post, viewerKey)/24h. */
  registrarView(userId: string | null, postId: string, viewerKey: string): Promise<ViewRegistrada | FalhaComunidade>;
  comentarios(userId: string, postId: string): Promise<ComentarioLido[] | FalhaComunidade>;
  comentar(userId: string, postId: string, content: string, parentId: string | null): Promise<ComentarioLido[] | FalhaComunidade>;
  apagarComentario(userId: string, commentId: string): Promise<'ok' | FalhaComunidade>;
  editarComentario(userId: string, commentId: string, content: string): Promise<ComentarioLido[] | FalhaComunidade>;
  curtidas(userId: string, postId: string, paginacao?: FeedPaginacao): Promise<CurtidaLida[] | FalhaComunidade>;
  postsDe(userId: string | null, authorId: string, paginacao?: FeedPaginacao): Promise<PublicacaoLida[] | FalhaComunidade>;
  buscarPessoas(userId: string | null, q: string, paginacao?: FeedPaginacao): Promise<PessoaBusca[]>;
  listarSeguidores(userId: string, paginacao?: FeedPaginacao): Promise<PessoaLista[]>;
  listarSeguindo(userId: string, paginacao?: FeedPaginacao): Promise<PessoaLista[]>;
  curtirComentario(userId: string, commentId: string, ativo: boolean): Promise<'ok' | FalhaComunidade>;
  seguir(userId: string, alvoId: string): Promise<'segue' | 'pedido' | FalhaComunidade>;
  deixarDeSeguir(userId: string, alvoId: string): Promise<'ok' | FalhaComunidade>;
  responderPedido(userId: string, requesterId: string, aceitar: boolean): Promise<'ok' | FalhaComunidade>;
  bloquear(userId: string, alvoId: string, ativo: boolean): Promise<'ok' | FalhaComunidade>;
  silenciar(userId: string, alvoId: string, ativo: boolean): Promise<'ok' | FalhaComunidade>;
  listarBloqueados(userId: string): Promise<PessoaRestrita[]>;
  listarSilenciados(userId: string): Promise<PessoaRestrita[]>;
  avaliar(userId: string, placeId: string, entrada: AvaliacaoNova): Promise<PublicacaoLida | FalhaComunidade>;
  /** Mídia do post se o leitor pode vê-lo. */
  lerMidia(postId: string, mediaId: string, userId: string | null): Promise<{ storageKey: string; mediaType: 'photo' | 'video' } | 'ausente'>;
  categorias(): Promise<{ id: string; name: string }[]>;
  denunciar(userId: string, entrada: DenunciaNova): Promise<{ id: string } | FalhaComunidade>;
  nomeDe(userId: string): Promise<string>;
  autorDaPublicacao(postId: string): Promise<string | null>;
  autorDoComentario(commentId: string): Promise<string | null>;
}
