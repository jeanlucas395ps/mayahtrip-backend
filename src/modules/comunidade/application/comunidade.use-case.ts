import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import Redis from 'ioredis';
import { redisConfig } from '../../../config/redis.config';
import sharp from 'sharp';
import { CatalogoUseCase } from '../../catalogo/application/catalogo.use-case';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo, CACHE_CONTROL_MIDIA_IMUTAVEL } from '../../identidade/domain/ports/armazenamento.port';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';
import { chaveDoVisualizador } from '../domain/em-alta';
import { normalizarFotoUpload, LIMITE_ENTRADA_FOTO, MAX_BYTES_FOTO_ENVIO } from './comprimir-foto-review';
import { varianteDeFoto } from './variante-midia';
import { chaveIdempotenciaValida, executarIdempotente, lojaIdempotencia } from './idempotencia-review';
import { assinarMidiaPendente, lerMidiaPendente, segredoMidiaPendente } from './midia-pendente.token';
import { ModeracaoTextoService } from './moderacao-texto.service';
import {
  AbaDoFeed,
  AvaliacaoNova,
  ComentarioLido,
  COMUNIDADE,
  ComunidadeRepositorio,
  DenunciaNova,
  EdicaoPublicacao,
  FalhaComunidade,
  FeedPaginacao,
  FeedResposta,
  PublicacaoLida,
  PublicacaoNova,
  ViewRegistrada,
} from '../domain/comunidade.port';

/** Default alinhado ao LIMIT histórico do feed; máx. igual ao catálogo. */
export const FEED_PAGE_SIZE = 30;
export const FEED_PAGE_SIZE_MAX = 50;

const FOTOS = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const HEIC = new Set(['image/heic', 'image/heif', 'image/heic-sequence']);
const VIDEOS = new Set(['video/mp4', 'video/quicktime', 'video/webm']);
const TETO = 10 * 1024 * 1024;
const TETO_VIDEO = 50 * 1024 * 1024;
const MAX_MIDIAS_REVIEW = 10;
/** Celulares mandam até ~2048; o metadata só precisa caber no banco. */
/** Alinhado ao CHECK `width/height <= 1920` em `community.place_review_media` / `post_media`. */
const MAX_LADO_FOTO = 1920;

export interface FotoRecebida {
  bytes: Buffer;
  mime: string;
  width: number;
  height: number;
}

export interface MidiaRecebida extends FotoRecebida {
  durationSeconds?: number | null;
}

export interface MidiaAvulsa {
  id: string;
  token: string;
  mime: string;
  width: number;
  height: number;
  byteSize: number;
  mediaType: 'photo' | 'video';
}

export interface ReferenciaMidia {
  id: string;
  token: string;
}

const LEGENDA_MAX = 500;

const MIDIA_TTL = 86_400; // 24h

@Injectable()
export class ComunidadeUseCase implements OnModuleDestroy {
  private readonly log = new Logger(ComunidadeUseCase.name);
  private readonly redis: Redis | null;

  constructor(
    @Inject(COMUNIDADE) private readonly comunidade: ComunidadeRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(NotificacaoUseCase) private readonly avisos: NotificacaoUseCase,
    @Inject(CatalogoUseCase) private readonly catalogo: CatalogoUseCase,
    @Inject(redisConfig.KEY) redisCfg: ConfigType<typeof redisConfig>,
    private readonly moderacao = new ModeracaoTextoService(),
  ) {
    this.redis = redisCfg?.url ? new Redis(redisCfg.url, { maxRetriesPerRequest: 1, enableOfflineQueue: false }) : null;
    this.redis?.on('error', () => undefined);
  }

  onModuleDestroy(): void { this.redis?.disconnect(); }

  feed(userId: string | null, aba: AbaDoFeed, page?: string | number, pageSize?: string | number): Promise<FeedResposta> {
    return this.comunidade.feed(userId, aba, paginacaoDe(page, pageSize));
  }

  meusPosts(userId: string, page?: string | number, pageSize?: string | number): Promise<PublicacaoLida[]> {
    return this.comunidade.meusPosts(userId, paginacaoDe(page, pageSize));
  }

  mencoes(userId: string, page?: string | number, pageSize?: string | number): Promise<PublicacaoLida[]> {
    return this.comunidade.mencoes(userId, paginacaoDe(page, pageSize));
  }

  editar(userId: string, postId: string, entrada: EdicaoPublicacao): Promise<PublicacaoLida | FalhaComunidade> {
    if (entrada.content != null && entrada.content.trim().length > LEGENDA_MAX) return Promise.resolve('legenda');
    if (entrada.rating != null && (!Number.isInteger(entrada.rating) || entrada.rating < 1 || entrada.rating > 5)) {
      return Promise.resolve('nota');
    }
    const content = entrada.content === undefined ? undefined : entrada.content?.trim() || null;
    return this.comunidade.editar(userId, postId, { ...entrada, content });
  }

  apagar(userId: string, postId: string): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.apagar(userId, postId);
  }

  async criar(userId: string, entrada: PublicacaoNova): Promise<PublicacaoLida | FalhaComunidade> {
    const criada = await this.comunidade.criar(userId, entrada);
    if (typeof criada !== 'string') {
      for (const mencao of criada.mentions) {
        if (mencao.userId !== userId) await this.avisos.publicar(mencao.userId, 'post.mention', { nome: criada.displayName }, { postId: criada.id });
      }
    }
    return criada;
  }

  async anexar(userId: string, postId: string, foto: FotoRecebida): Promise<PublicacaoLida | FalhaComunidade> {
    if (foto.bytes.length === 0 || foto.bytes.length > LIMITE_ENTRADA_FOTO) return 'midia';
    const mimeEntrada = normalizarMime(foto.mime);
    if (!FOTOS.has(mimeEntrada) && !HEIC.has(mimeEntrada)) return 'midia';
    const normalizada = await normalizarFotoUpload({ ...foto, mime: mimeEntrada });
    if (!normalizada) return 'midia';
    const midia = fotoValida(normalizada);
    if (midia !== 'ok') return midia;
    const mime = normalizarMime(normalizada.mime);
    const chave = `comunidade/${postId}/midia-${randomUUID()}.webp`;
    await this.arquivos.guardar(chave, normalizada.bytes, mime, { cacheControl: CACHE_CONTROL_MIDIA_IMUTAVEL });
    const resultado = await this.comunidade.anexar(userId, postId, {
      storageKey: chave,
      mime,
      width: normalizada.width,
      height: normalizada.height,
      byteSize: normalizada.bytes.length,
    });
    if (typeof resultado === 'string') await this.arquivos.apagar(chave);
    return resultado;
  }

  salvar(userId: string, postId: string, salvo: boolean): Promise<PublicacaoLida | FalhaComunidade> {
    return this.comunidade.salvar(userId, postId, salvo);
  }

  async curtir(userId: string, postId: string, ativo: boolean): Promise<PublicacaoLida | FalhaComunidade> {
    const curtida = await this.comunidade.curtir(userId, postId, ativo);
    if (ativo && typeof curtida !== 'string' && curtida.authorId !== userId) {
      const nomeAtor = await this.comunidade.nomeDe(userId);
      await this.avisos.publicar(curtida.authorId, 'post.liked', { nome: nomeAtor }, { postId, actorUserId: userId, nome: nomeAtor });
    }
    return curtida;
  }

  /**
   * KAN-147: POST público de view. Com token usa userId; sem token exige deviceId UUID v4.
   * Sem identificador → 'viewer' (400 no controller). Idempotência 24 h no repositório.
   */
  registrarView(
    userId: string | null,
    postId: string,
    deviceId: string | null,
  ): Promise<ViewRegistrada | FalhaComunidade | 'viewer'> {
    const viewerKey = chaveDoVisualizador(userId, deviceId);
    if (!viewerKey) return Promise.resolve('viewer');
    return this.comunidade.registrarView(userId, postId, viewerKey);
  }

  comentarios(userId: string, postId: string): Promise<ComentarioLido[] | FalhaComunidade> {
    return this.comunidade.comentarios(userId, postId);
  }

  async comentar(userId: string, postId: string, content: string, parentId: string | null): Promise<ComentarioLido[] | FalhaComunidade> {
    if (this.moderacao.recusado(content)) {
      this.log.warn('conteudo recusado categoria=comentario');
      return 'conteudo';
    }
    const lista = await this.comunidade.comentar(userId, postId, content.trim(), parentId);
    if (typeof lista !== 'string') {
      const nome = await this.comunidade.nomeDe(userId);
      const destino = parentId ? await this.comunidade.autorDoComentario(parentId) : await this.comunidade.autorDaPublicacao(postId);
      if (destino && destino !== userId) {
        await this.avisos.publicar(destino, parentId ? 'comment.reply' : 'comment.created', { nome }, { postId, actorUserId: userId, nome });
      }
    }
    return lista;
  }

  apagarComentario(userId: string, commentId: string): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.apagarComentario(userId, commentId);
  }

  async editarComentario(userId: string, commentId: string, content: string): Promise<ComentarioLido[] | FalhaComunidade> {
    const texto = content.trim();
    if (!texto) return 'vazio';
    if (this.moderacao.recusado(texto)) return 'conteudo';
    return this.comunidade.editarComentario(userId, commentId, texto);
  }

  curtidas(userId: string, postId: string, page?: string, pageSize?: string) {
    return this.comunidade.curtidas(userId, postId, paginacaoDe(page, pageSize));
  }

  postsDe(userId: string | null, authorId: string, page?: string, pageSize?: string) {
    return this.comunidade.postsDe(userId, authorId, paginacaoDe(page, pageSize));
  }

  buscarPessoas(userId: string | null, q: string, page?: string, pageSize?: string) {
    return this.comunidade.buscarPessoas(userId, q, paginacaoDe(page, pageSize));
  }

  listarSeguidores(userId: string, page?: string, pageSize?: string) {
    return this.comunidade.listarSeguidores(userId, paginacaoDe(page, pageSize));
  }

  listarSeguindo(userId: string, page?: string, pageSize?: string) {
    return this.comunidade.listarSeguindo(userId, paginacaoDe(page, pageSize));
  }

  curtirComentario(userId: string, commentId: string, ativo: boolean): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.curtirComentario(userId, commentId, ativo);
  }

  seguir(userId: string, alvoId: string): Promise<'segue' | 'pedido' | FalhaComunidade> {
    return this.comunidade.seguir(userId, alvoId);
  }

  deixarDeSeguir(userId: string, alvoId: string): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.deixarDeSeguir(userId, alvoId);
  }

  responderPedido(userId: string, requesterId: string, aceitar: boolean): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.responderPedido(userId, requesterId, aceitar);
  }

  bloquear(userId: string, alvoId: string, ativo: boolean): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.bloquear(userId, alvoId, ativo);
  }

  silenciar(userId: string, alvoId: string, ativo: boolean): Promise<'ok' | FalhaComunidade> {
    return this.comunidade.silenciar(userId, alvoId, ativo);
  }

  listarBloqueados(userId: string) {
    return this.comunidade.listarBloqueados(userId);
  }

  listarSilenciados(userId: string) {
    return this.comunidade.listarSilenciados(userId);
  }

  async avaliar(
    userId: string,
    placeId: string,
    rating: number,
    reviewText: string | null,
    arquivos: MidiaRecebida[],
    opcoes?: { stopId?: string | null; markStopDone?: boolean; idempotencyKey?: string | null; tags?: string[] },
  ): Promise<PublicacaoLida | FalhaComunidade> {
    if (chaveIdempotenciaValida(opcoes?.idempotencyKey)) {
      return executarIdempotente(lojaIdempotencia(), userId, opcoes.idempotencyKey, () =>
        this.avaliar(userId, placeId, rating, reviewText, arquivos, { ...opcoes, idempotencyKey: null }),
      );
    }
    // KAN-185: NaN/float não podem escapar para o INSERT (virava 500).
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'nota';
    if (!arquivos.length || arquivos.length > MAX_MIDIAS_REVIEW) return 'midia';
    if (reviewText && reviewText.length > LEGENDA_MAX) return 'legenda';
    if (reviewText && this.moderacao.recusado(reviewText)) {
      this.log.warn('conteudo recusado categoria=avaliacao');
      return 'conteudo';
    }
    // MIME/tamanho antes de catálogo/storage (text/plain → 400, nunca 500 por I/O).
    const preparados: MidiaRecebida[] = [];
    for (const bruto of arquivos) {
      if (bruto.bytes.length === 0) return 'midia';
      const mime = normalizarMime(bruto.mime);
      const foto = FOTOS.has(mime) || HEIC.has(mime);
      if (!foto && !VIDEOS.has(mime)) return 'midia';
      if (foto && bruto.bytes.length > LIMITE_ENTRADA_FOTO) return 'midia';
      if (VIDEOS.has(mime) && bruto.bytes.length > TETO_VIDEO) return 'midia';
      const encolhida = foto ? await normalizarFotoUpload({ ...bruto, mime }) : bruto;
      if (!encolhida) return 'midia';
      const mimeFinal = normalizarMime(encolhida.mime);
      if (FOTOS.has(mimeFinal) && encolhida.bytes.length > MAX_BYTES_FOTO_ENVIO) return 'midia';
      if (HEIC.has(mimeFinal)) return 'midia';
      preparados.push(encolhida);
    }
    // Hits Google da busca podem ainda não ter sido persistidos (só Redis/Kafka).
    const noBanco = await this.catalogo.garantirNoBanco(placeId);
    if (!noBanco) return 'lugar';
    const midias: AvaliacaoNova['midias'] = [];
    const chaves: string[] = [];
    try {
      for (const bruto of preparados) {
        const arquivo = await normalizarMidia(bruto);
        const ok = midiaValida(arquivo);
        if (ok !== 'ok') {
          for (const chave of chaves) await this.arquivos.apagar(chave);
          return ok;
        }
        const mime = normalizarMime(arquivo.mime);
        const tipo = VIDEOS.has(mime) ? 'video' : 'photo';
        const chave = `comunidade/avaliacoes/${placeId}-${randomUUID()}`;
        try {
          await this.arquivos.guardar(chave, arquivo.bytes, mime, { cacheControl: CACHE_CONTROL_MIDIA_IMUTAVEL });
        } catch (erroStorage) {
          const causa = erroStorage instanceof Error ? erroStorage.message : String(erroStorage);
          this.log.error(`review upload storage failed placeId=${placeId}: ${causa}`);
          for (const antiga of chaves) await this.arquivos.apagar(antiga);
          // KAN-200: storage (GCS/local) não pode virar 500 opaco «Erro interno».
          throw new ServiceUnavailableException({
            message: 'Não foi possível enviar a mídia. Tente de novo em instantes.',
          });
        }
        chaves.push(chave);
        midias.push({
          storageKey: chave,
          mime,
          width: arquivo.width,
          height: arquivo.height,
          byteSize: arquivo.bytes.length,
          mediaType: tipo,
          durationSeconds: tipo === 'video' ? arquivo.durationSeconds ?? null : null,
        });
      }
      const entrada: AvaliacaoNova = {
        rating,
        reviewText,
        midias,
        stopId: opcoes?.stopId ?? null,
        markStopDone: opcoes?.markStopDone === true,
        tags: opcoes?.tags ?? [],
      };
      const resultado = await this.comunidade.avaliar(userId, placeId, entrada);
      if (typeof resultado === 'string') {
        for (const chave of chaves) await this.arquivos.apagar(chave);
      }
      return resultado;
    } catch (erro) {
      for (const chave of chaves) await this.arquivos.apagar(chave);
      // CHECK/varchar do Postgres e mídia ilegível → 400 estável, nunca 500.
      if (ehFalhaDeMidiaOuLegenda(erro)) return mensagemDeConstraint(erro);
      const causa = erro instanceof Error ? erro.message : String(erro);
      this.log.error(`review upload failed placeId=${placeId}: ${causa}`);
      throw erro;
    }
  }

  /**
   * KAN-320: uma mídia por request. A review depois só manda o token.
   * Foto sai em JPEG ≤ 1 MB e ≤ 1920 px; vídeo segue o teto de 15 MB.
   */
  async guardarMidiaAvulsa(userId: string, arquivo: MidiaRecebida): Promise<MidiaAvulsa | FalhaComunidade> {
    if (arquivo.bytes.length === 0) return 'midia';
    const mime = normalizarMime(arquivo.mime);
    const foto = FOTOS.has(mime) || HEIC.has(mime);
    const video = VIDEOS.has(mime);
    if (!foto && !video) return 'midia';
    if (arquivo.bytes.length > (foto ? LIMITE_ENTRADA_FOTO : TETO_VIDEO)) return 'midia';

    let bytes = arquivo.bytes;
    let mimeFinal = mime;
    let width = arquivo.width;
    let height = arquivo.height;
    let duration = arquivo.durationSeconds ?? null;
    let kind: 'photo' | 'video' = 'photo';

    if (foto) {
      const encolhida = await normalizarFotoUpload({ ...arquivo, mime });
      if (!encolhida) return 'midia';
      mimeFinal = normalizarMime(encolhida.mime);
      if (!FOTOS.has(mimeFinal) || encolhida.bytes.length === 0 || encolhida.bytes.length > MAX_BYTES_FOTO_ENVIO) return 'midia';
      bytes = encolhida.bytes;
      width = encolhida.width;
      height = encolhida.height;
      duration = null;
    } else {
      kind = 'video';
      if (!Number.isInteger(duration) || (duration as number) < 1 || (duration as number) > 60) return 'midia';
      width = Math.min(MAX_LADO_FOTO, Math.max(1, Math.round(Number(width)) || 1280));
      height = Math.min(MAX_LADO_FOTO, Math.max(1, Math.round(Number(height)) || 720));
    }

    const id = randomUUID();
    const ext = kind === 'photo' ? 'webp' : mimeFinal === 'video/webm' ? 'webm' : mimeFinal === 'video/quicktime' ? 'mov' : 'mp4';
    const key = `comunidade/pendentes/${userId}/${id}.${ext}`;
    try {
      await this.arquivos.guardar(key, bytes, mimeFinal === 'image/jpg' ? 'image/jpeg' : mimeFinal, { cacheControl: CACHE_CONTROL_MIDIA_IMUTAVEL });
    } catch (erroStorage) {
      const causa = erroStorage instanceof Error ? erroStorage.message : String(erroStorage);
      this.log.error(`media upload storage failed userId=${userId}: ${causa}`);
      throw new ServiceUnavailableException({
        message: 'Não foi possível enviar a mídia. Tente de novo em instantes.',
      });
    }

    const token = assinarMidiaPendente(
      {
        sub: userId,
        key,
        mime: mimeFinal === 'image/jpg' ? 'image/jpeg' : mimeFinal,
        w: width,
        h: height,
        n: bytes.length,
        kind,
        dur: duration,
        exp: Date.now() + 2 * 60 * 60 * 1000,
      },
      segredoMidiaPendente(),
    );
    return {
      id,
      token,
      mime: mimeFinal === 'image/jpg' ? 'image/jpeg' : mimeFinal,
      width,
      height,
      byteSize: bytes.length,
      mediaType: kind,
    };
  }

  /** Publica a review com mídias já gravadas (tokens de `POST /media`). */
  async avaliarPorTokens(
    userId: string,
    placeId: string,
    rating: number,
    reviewText: string | null,
    refs: ReferenciaMidia[],
    opcoes?: { stopId?: string | null; markStopDone?: boolean; idempotencyKey?: string | null; tags?: string[] },
  ): Promise<PublicacaoLida | FalhaComunidade> {
    if (chaveIdempotenciaValida(opcoes?.idempotencyKey)) {
      return executarIdempotente(lojaIdempotencia(), userId, opcoes.idempotencyKey, () =>
        this.avaliarPorTokens(userId, placeId, rating, reviewText, refs, { ...opcoes, idempotencyKey: null }),
      );
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'nota';
    if (!refs.length || refs.length > MAX_MIDIAS_REVIEW) return 'midia';
    if (reviewText && reviewText.length > LEGENDA_MAX) return 'legenda';
    if (reviewText && this.moderacao.recusado(reviewText)) {
      this.log.warn('conteudo recusado categoria=avaliacao');
      return 'conteudo';
    }
    const midias: AvaliacaoNova['midias'] = [];
    for (const ref of refs) {
      const claims = lerMidiaPendente(ref.token, segredoMidiaPendente());
      if (!claims || claims.sub !== userId) return 'midia';
      if (!claims.key.startsWith(`comunidade/pendentes/${userId}/${ref.id}.`)) return 'midia';
      const mime = normalizarMime(claims.mime);
      if (claims.kind === 'photo' && (!FOTOS.has(mime) || claims.n > MAX_BYTES_FOTO_ENVIO)) return 'midia';
      if (claims.kind === 'video' && !VIDEOS.has(mime)) return 'midia';
      if (claims.w < 1 || claims.h < 1 || claims.w > MAX_LADO_FOTO || claims.h > MAX_LADO_FOTO) return 'midia';
      midias.push({
        storageKey: claims.key,
        mime,
        width: claims.w,
        height: claims.h,
        byteSize: claims.n,
        mediaType: claims.kind,
        durationSeconds: claims.kind === 'video' ? claims.dur : null,
      });
    }
    const noBanco = await this.catalogo.garantirNoBanco(placeId);
    if (!noBanco) return 'lugar';
    const resultado = await this.comunidade.avaliar(userId, placeId, {
      rating,
      reviewText,
      midias,
      stopId: opcoes?.stopId ?? null,
      markStopDone: opcoes?.markStopDone === true,
      tags: opcoes?.tags ?? [],
    });
    if (typeof resultado === 'string') {
      for (const midia of midias) await this.arquivos.apagar(midia.storageKey);
    }
    return resultado;
  }

  categorias(): Promise<{ id: string; name: string }[]> {
    return this.comunidade.categorias();
  }

  denunciar(userId: string, entrada: DenunciaNova): Promise<{ id: string } | FalhaComunidade> {
    return this.comunidade.denunciar(userId, entrada);
  }

  /** KAN-322: bytes da mídia do post (thumb 400 / full 1080 para foto). KAN-399: Redis cache. */
  async lerMidiaPublicacao(
    userId: string | null,
    postId: string,
    mediaId: string,
    variante: 'thumb' | 'full',
  ): Promise<{ bytes: Buffer; mime: string } | 'ausente'> {
    const ref = await this.comunidade.lerMidia(postId, mediaId, userId);
    if (ref === 'ausente') return 'ausente';
    if (ref.mediaType === 'photo') {
      const cacheKey = `${ref.storageKey}:${variante}`;
      const cached = await this.lerMidiaCache(cacheKey);
      if (cached) return cached;
      const arquivo = await this.arquivos.ler(ref.storageKey);
      if (!arquivo) return 'ausente';
      const resultado = await varianteDeFoto(arquivo.bytes, arquivo.mime, variante);
      await this.gravarMidiaCache(cacheKey, resultado);
      return resultado;
    }
    const arquivo = await this.arquivos.ler(ref.storageKey);
    if (!arquivo) return 'ausente';
    return { bytes: arquivo.bytes, mime: arquivo.mime || 'video/mp4' };
  }

  private async lerMidiaCache(storageKey: string): Promise<{ bytes: Buffer; mime: string } | null> {
    if (!this.redis) return null;
    try {
      const raw = await this.redis.get(`midia:v1:${storageKey}`);
      if (!raw) return null;
      const { b64, mime } = JSON.parse(raw) as { b64: string; mime: string };
      return { bytes: Buffer.from(b64, 'base64'), mime };
    } catch { return null; }
  }

  private async gravarMidiaCache(storageKey: string, arquivo: { bytes: Buffer; mime: string }): Promise<void> {
    if (!this.redis) return;
    try {
      await this.redis.set(`midia:v1:${storageKey}`, JSON.stringify({ b64: arquivo.bytes.toString('base64'), mime: arquivo.mime }), 'EX', MIDIA_TTL);
    } catch { /* Redis offline: serve sem cache */ }
  }
}

function normalizarMime(mime: string): string {
  const m = (mime || '').toLowerCase().trim();
  if (m === 'image/jpg') return 'image/jpeg';
  if (m === 'video/mov') return 'video/quicktime';
  return m;
}

async function normalizarMidia(arquivo: MidiaRecebida): Promise<MidiaRecebida> {
  const mime = normalizarMime(arquivo.mime);
  let width = Number(arquivo.width);
  let height = Number(arquivo.height);
  const precisa =
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1;

  if (precisa && FOTOS.has(mime)) {
    try {
      const meta = await sharp(arquivo.bytes).metadata();
      width = meta.width ?? 1080;
      height = meta.height ?? 1080;
    } catch {
      width = 1080;
      height = 1080;
    }
  } else if (precisa) {
    width = 1280;
    height = 720;
  }

  width = Math.max(1, Math.round(width));
  height = Math.max(1, Math.round(height));
  // Foto e vídeo: CHECK width/height <= 1920 em post_media / place_review_media.
  width = Math.min(width, MAX_LADO_FOTO);
  height = Math.min(height, MAX_LADO_FOTO);

  let durationSeconds = arquivo.durationSeconds ?? null;
  if (durationSeconds != null) {
    const n = Number(durationSeconds);
    durationSeconds = Number.isInteger(n) ? n : null;
  }
  return { ...arquivo, mime, width, height, durationSeconds };
}

function fotoValida(foto: FotoRecebida): 'ok' | 'midia' {
  const mime = normalizarMime(foto.mime);
  if (!FOTOS.has(mime) || foto.bytes.length === 0 || foto.bytes.length > TETO) return 'midia';
  if (!Number.isInteger(foto.width) || !Number.isInteger(foto.height) || foto.width < 1 || foto.height < 1) {
    return 'midia';
  }
  return 'ok';
}

function midiaValida(arquivo: MidiaRecebida): 'ok' | 'midia' {
  const mime = normalizarMime(arquivo.mime);
  if (FOTOS.has(mime)) return fotoValida({ ...arquivo, mime });
  if (VIDEOS.has(mime)) {
    if (arquivo.bytes.length === 0 || arquivo.bytes.length > TETO_VIDEO) return 'midia';
    if (!Number.isInteger(arquivo.width) || !Number.isInteger(arquivo.height) || arquivo.width < 1 || arquivo.height < 1) return 'midia';
    // CHECK review_media_video_check / post_media_video_check exige 1..60 s.
    const dur = arquivo.durationSeconds;
    if (!Number.isInteger(dur) || (dur as number) < 1 || (dur as number) > 60) return 'midia';
    return 'ok';
  }
  return 'midia';
}

function ehFalhaDeMidiaOuLegenda(erro: unknown): boolean {
  const codigo = codigoPg(erro);
  // 23514 = check_violation; 22001 = string_data_right_truncation (varchar).
  return codigo === '23514' || codigo === '22001';
}

function mensagemDeConstraint(erro: unknown): FalhaComunidade {
  const texto = erro instanceof Error ? erro.message : String(erro);
  if (/review_text|varchar\(500\)|22001/i.test(texto)) return 'legenda';
  return 'midia';
}

function codigoPg(erro: unknown): string | undefined {
  if (!erro || typeof erro !== 'object') return undefined;
  const candidato = erro as { code?: string; driverError?: { code?: string } };
  return candidato.code ?? candidato.driverError?.code;
}

function paginacaoDe(page: string | number | undefined, pageSize: string | number | undefined): FeedPaginacao {
  const p = Number(page ?? 1);
  const pagina = Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1;
  const s = Number(pageSize ?? FEED_PAGE_SIZE);
  const tamanho = !Number.isFinite(s) || s < 1 ? FEED_PAGE_SIZE : Math.min(Math.floor(s), FEED_PAGE_SIZE_MAX);
  return { page: pagina, pageSize: tamanho };
}
