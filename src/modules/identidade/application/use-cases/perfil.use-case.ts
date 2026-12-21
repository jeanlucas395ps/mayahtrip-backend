import { randomUUID } from 'node:crypto';
import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import Redis from 'ioredis';
import { redisConfig } from '../../../../config/redis.config';
import { storageConfig } from '../../../../config/storage.config';
import {
  CAPAS_PADRAO,
  chaveCapaPadrao,
  ehCapaPadrao,
  idCapaPadraoDeChave,
} from '../../domain/capas-padrao';
import { aplicarEdicao, EdicaoDePerfil, PerfilGravado, VisibilidadeDoPerfil } from '../../domain/perfil';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo, OpcoesDeArmazenamento } from '../../domain/ports/armazenamento.port';
import { JornadaDoPerfil, JornadaPublica, PERFIL_REPOSITORIO, PerfilRepositorio, UsernameEmUsoError } from '../../domain/ports/perfil-repositorio.port';
import { PREPARADOR_DE_AVATAR, PreparadorDeAvatar } from '../../domain/ports/preparador-de-avatar.port';
import { VisitasUseCase } from './visitas.use-case';

/** Mesmo teto já fechado para foto: 10 MB. A API reduz para 256 px. */
export const LIMITE_AVATAR_BYTES = 10 * 1024 * 1024;

export interface PerfilVisivel {
  /** userId (JWT sub) — exposto para o cliente filtrar posts próprios. */
  id: string;
  nome: string;
  usuario: string;
  cidade: string | null;
  link: string | null;
  bio: string | null;
  visibilidade: 'publico' | 'privado';
  temAvatar: boolean;
  avatarVersao: string | null;
  temCapa: boolean;
  capaPadraoId: string | null;
  conteudoVisivel: boolean;
  /** KAN-382. Toggle "mostrar jornada no perfil". */
  jornadaVisivel: boolean;
  /** KAN-317. Relação do espectador com este perfil. */
  seguindo?: boolean;
  pedido?: boolean;
  bloqueei?: boolean;
  seguidores?: number;
  seguindoContagem?: number;
  posts?: number;
  /** KAN-325. Só no perfil da própria conta. */
  jornada?: JornadaDoPerfil;
}

export interface CapaPadraoVisivel {
  id: string;
  rotulo: string;
}

/** KAN-383. Estados da jornada pública. */
export type EstadoJornada = 'visivel' | 'oculta' | 'privada';

export interface JornadaPublicaVisivel extends JornadaPublica {
  estado: EstadoJornada;
}

const MIMES_CAPA = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
/** Mesmo teto do avatar / capa de viagem. */
export const LIMITE_CAPA_BYTES = 10 * 1024 * 1024;

export class AvatarInvalidoError extends Error {
  constructor(readonly motivo: 'tipo' | 'tamanho') {
    super(motivo);
    this.name = 'AvatarInvalidoError';
  }
}

export class PerfilAusenteError extends Error {
  constructor() {
    super('perfil ausente');
    this.name = 'PerfilAusenteError';
  }
}

export class CapaPadraoInvalidaError extends Error {
  constructor() {
    super('capa padrao invalida');
    this.name = 'CapaPadraoInvalidaError';
  }
}

const FOTO_TTL = 86_400; // 24h

@Injectable()
export class PerfilUseCase implements OnModuleDestroy {
  private readonly redis: Redis | null;

  constructor(
    @Inject(PERFIL_REPOSITORIO) private readonly perfis: PerfilRepositorio,
    @Inject(ARMAZENAMENTO) private readonly armazenamento: ArmazenamentoDeArquivo,
    @Inject(PREPARADOR_DE_AVATAR) private readonly preparador: PreparadorDeAvatar,
    @Inject(storageConfig.KEY) private readonly storage: ConfigType<typeof storageConfig>,
    @Inject(redisConfig.KEY) redisCfg: ConfigType<typeof redisConfig>,
    private readonly visitas: VisitasUseCase,
  ) {
    this.redis = redisCfg?.url ? new Redis(redisCfg.url, { maxRetriesPerRequest: 1, enableOfflineQueue: false }) : null;
    this.redis?.on('error', () => undefined);
  }

  onModuleDestroy(): void {
    this.redis?.disconnect();
  }

  async meu(userId: string): Promise<PerfilVisivel> {
    const perfil = await this.exigir(userId);
    const jornada = await this.perfis.jornada(userId);
    return { ...visao(perfil, true), jornada };
  }

  async editar(userId: string, edicao: EdicaoDePerfil): Promise<PerfilVisivel> {
    const atual = await this.exigir(userId);
    const editado = aplicarEdicao(atual, edicao);
    const outro = await this.perfis.buscarPorUsername(editado.username);
    if (outro && outro.userId !== atual.userId) {
      throw new UsernameEmUsoError();
    }
    await this.perfis.salvar(editado);
    return visao(editado, true);
  }

  async publicar(username: string, espectadorId: string | null): Promise<PerfilVisivel> {
    const perfil = await this.perfis.buscarPorUsername(username.replace(/^@+/, ''));
    if (!perfil) throw new PerfilAusenteError();
    const bloqueio = await this.relacaoDeBloqueio(perfil, espectadorId);
    const mesmo = espectadorId === perfil.userId;
    const podeConsultar = bloqueio === 'nenhum' && !!espectadorId && !mesmo;
    const segue = podeConsultar ? await this.perfis.segue(espectadorId, perfil.userId) : false;
    const pedido = podeConsultar && !segue ? await this.perfis.pedidoPendente(espectadorId, perfil.userId) : false;
    const podeVer = bloqueio === 'nenhum' && (perfil.visibility === 'public' || mesmo || segue);
    const jornada = bloqueio === 'bloqueou' ? null : await this.perfis.jornada(perfil.userId);
    return {
      ...visao(perfil, podeVer),
      seguindo: segue,
      pedido,
      bloqueei: bloqueio === 'bloqueei',
      seguidores: jornada?.seguidores,
      seguindoContagem: jornada?.seguindo,
      posts: jornada?.posts,
    };
  }

  async jornadaDoUsuario(
    username: string,
    espectadorId: string | null,
    locale: string,
  ): Promise<JornadaPublicaVisivel> {
    const perfil = await this.perfis.buscarPorUsername(username.replace(/^@+/, ''));
    if (!perfil) throw new PerfilAusenteError();
    const bloqueio = await this.relacaoDeBloqueio(perfil, espectadorId);
    if (bloqueio === 'bloqueou') throw new PerfilAusenteError();
    const mesmo = espectadorId === perfil.userId;
    const podeVer = perfil.visibility === 'public' || mesmo || (bloqueio === 'nenhum' && !!espectadorId && await this.perfis.segue(espectadorId, perfil.userId));
    if (!podeVer) return { estado: 'privada', paises: 0, cidades: 0, continentes: 0, resumoPaises: [] };
    if (!perfil.jornadaVisivel && !mesmo) return { estado: 'oculta', paises: 0, cidades: 0, continentes: 0, resumoPaises: [] };
    try {
      await this.visitas.sincronizarViagensEncerradas(perfil.userId);
    } catch { /* não crítico — melhor mostrar dados parciais do que falhar */ }
    const dados = await this.perfis.jornadaPublica(perfil.userId, locale, { apenasPublicas: !mesmo });
    return { estado: 'visivel', ...dados };
  }

  listarCapasPadrao(): CapaPadraoVisivel[] {
    return CAPAS_PADRAO.map(({ id, rotulo }) => ({ id, rotulo }));
  }

  async definirAvatar(userId: string, bytes: Buffer, mime: string): Promise<{ avatarVersao: string }> {
    if (bytes.length > LIMITE_AVATAR_BYTES) throw new AvatarInvalidoError('tamanho');
    const atual = await this.exigir(userId);
    let pronto: { bytes: Buffer; mime: string };
    try {
      pronto = await this.preparador.preparar(bytes, mime);
    } catch {
      throw new AvatarInvalidoError('tipo');
    }

    const chave = `avatars/${userId}/${randomUUID()}`;
    const bucketUsers = this.opcoesUsers();
    await this.armazenamento.guardar(chave, pronto.bytes, pronto.mime, bucketUsers);
    try {
      await this.perfis.salvar({ ...atual, avatarStorageKey: chave });
    } catch (erro) {
      await this.armazenamento.apagar(chave, bucketUsers).catch(() => undefined);
      throw erro;
    }
    if (atual.avatarStorageKey && atual.avatarStorageKey !== chave) {
      await this.armazenamento.apagar(atual.avatarStorageKey, bucketUsers).catch(() => undefined);
    }
    return { avatarVersao: extrairVersaoChave(chave)! };
  }

  async lerAvatar(username: string, espectadorId: string | null): Promise<{ bytes: Buffer; mime: string }> {
    const perfil = await this.perfis.buscarPorUsername(username.replace(/^@+/, ''));
    const chaveAvatar = perfil?.avatarStorageKey?.trim();
    if (!perfil || !chaveAvatar) throw new PerfilAusenteError();
    const relacao = await this.relacaoDeBloqueio(perfil, espectadorId);
    if (relacao === 'bloqueou') throw new PerfilAusenteError();
    if (relacao === 'nenhum' && !(await this.podeVerConteudo(perfil, espectadorId))) throw new PerfilAusenteError();
    const cached = await this.lerFotoCache(chaveAvatar);
    if (cached) return cached;
    let arquivo: { bytes: Buffer; mime: string } | null = null;
    try {
      arquivo = await this.armazenamento.ler(chaveAvatar, this.opcoesUsers());
    } catch {
      throw new PerfilAusenteError();
    }
    if (!arquivo) throw new PerfilAusenteError();
    await this.gravarFotoCache(perfil.avatarStorageKey, arquivo);
    return arquivo;
  }

  async definirCapa(userId: string, bytes: Buffer, mime: string): Promise<void> {
    if (bytes.length === 0 || bytes.length > LIMITE_CAPA_BYTES) throw new AvatarInvalidoError('tamanho');
    if (!MIMES_CAPA.has(mime)) throw new AvatarInvalidoError('tipo');
    const atual = await this.exigir(userId);
    const chave = `covers/${userId}/${randomUUID()}`;
    const bucketUsers = this.opcoesUsers();
    await this.armazenamento.guardar(chave, bytes, mime, bucketUsers);
    try {
      await this.perfis.salvar({ ...atual, coverStorageKey: chave });
    } catch (erro) {
      await this.armazenamento.apagar(chave, bucketUsers).catch(() => undefined);
      throw erro;
    }
    await this.apagarCapaAnteriorSeUpload(atual.coverStorageKey, chave);
  }

  async escolherCapaPadrao(userId: string, id: string): Promise<void> {
    let chave: string;
    try {
      chave = chaveCapaPadrao(id);
    } catch {
      throw new CapaPadraoInvalidaError();
    }
    const atual = await this.exigir(userId);
    const existe = await this.armazenamento.ler(chave, this.opcoesPlaces());
    if (!existe) throw new CapaPadraoInvalidaError();
    await this.perfis.salvar({ ...atual, coverStorageKey: chave });
    await this.apagarCapaAnteriorSeUpload(atual.coverStorageKey, chave);
  }

  async lerCapaPadrao(id: string): Promise<{ bytes: Buffer; mime: string }> {
    let chave: string;
    try {
      chave = chaveCapaPadrao(id);
    } catch {
      throw new CapaPadraoInvalidaError();
    }
    const arquivo = await this.armazenamento.ler(chave, this.opcoesPlaces());
    if (!arquivo) throw new CapaPadraoInvalidaError();
    return arquivo;
  }

  async lerCapa(username: string, espectadorId: string | null): Promise<{ bytes: Buffer; mime: string }> {
    const perfil = await this.perfis.buscarPorUsername(username.replace(/^@+/, ''));
    const chaveCapa = perfil?.coverStorageKey?.trim();
    if (!perfil || !chaveCapa) throw new PerfilAusenteError();
    if (!(await this.podeVerConteudo(perfil, espectadorId))) throw new PerfilAusenteError();
    const cached = await this.lerFotoCache(chaveCapa);
    if (cached) return cached;
    let arquivo: { bytes: Buffer; mime: string } | null = null;
    try {
      arquivo = await this.armazenamento.ler(chaveCapa, this.opcoesDaCapa(chaveCapa));
    } catch {
      throw new PerfilAusenteError();
    }
    if (!arquivo) throw new PerfilAusenteError();
    await this.gravarFotoCache(perfil.coverStorageKey, arquivo);
    return arquivo;
  }

  private async apagarCapaAnteriorSeUpload(antiga: string | null, nova: string): Promise<void> {
    if (!antiga || antiga === nova || ehCapaPadrao(antiga)) return;
    await this.armazenamento.apagar(antiga, this.opcoesUsers()).catch(() => undefined);
  }

  private opcoesUsers(): OpcoesDeArmazenamento {
    return { bucket: this.storage.bucket || this.storage.bucketPlaces };
  }

  private opcoesPlaces(): OpcoesDeArmazenamento {
    return { bucket: this.storage.bucketPlaces || this.storage.bucket };
  }

  private opcoesDaCapa(chave: string): OpcoesDeArmazenamento {
    return ehCapaPadrao(chave) ? this.opcoesPlaces() : this.opcoesUsers();
  }

  private async exigir(userId: string): Promise<PerfilGravado> {
    const perfil = await this.perfis.buscarPorUsuario(userId);
    if (!perfil) throw new PerfilAusenteError();
    return perfil;
  }

  private async relacaoDeBloqueio(
    perfil: PerfilGravado,
    espectadorId: string | null,
  ): Promise<'nenhum' | 'bloqueei' | 'bloqueou'> {
    if (!espectadorId || espectadorId === perfil.userId) return 'nenhum';
    return this.perfis.bloqueioEntre(espectadorId, perfil.userId);
  }

  private async podeVerConteudo(perfil: PerfilGravado, espectadorId: string | null): Promise<boolean> {
    if ((await this.relacaoDeBloqueio(perfil, espectadorId)) !== 'nenhum') return false;
    if (perfil.visibility === 'public' || espectadorId === perfil.userId) return true;
    if (!espectadorId) return false;
    return this.perfis.segue(espectadorId, perfil.userId);
  }

  private async lerFotoCache(storageKey: string): Promise<{ bytes: Buffer; mime: string } | null> {
    if (!this.redis) return null;
    try {
      const raw = await this.redis.get(`foto:v1:${storageKey}`);
      if (!raw) return null;
      const { b64, mime } = JSON.parse(raw) as { b64: string; mime: string };
      return { bytes: Buffer.from(b64, 'base64'), mime };
    } catch {
      return null;
    }
  }

  private async gravarFotoCache(storageKey: string, arquivo: { bytes: Buffer; mime: string }): Promise<void> {
    if (!this.redis) return;
    try {
      await this.redis.set(`foto:v1:${storageKey}`, JSON.stringify({ b64: arquivo.bytes.toString('base64'), mime: arquivo.mime }), 'EX', FOTO_TTL);
    } catch {
      /* Redis offline: serve sem cache */
    }
  }
}

function visao(perfil: PerfilGravado, conteudoVisivel: boolean): PerfilVisivel {
  const visibilidade = perfil.visibility === 'private' ? 'privado' : 'publico';
  if (!conteudoVisivel) {
    return {
      id: perfil.userId,
      nome: perfil.displayName,
      usuario: perfil.username,
      cidade: null,
      link: null,
      bio: null,
      visibilidade,
      temAvatar: false,
      avatarVersao: null,
      temCapa: false,
      capaPadraoId: null,
      conteudoVisivel: false,
      jornadaVisivel: false,
    };
  }
  return {
    id: perfil.userId,
    nome: perfil.displayName,
    usuario: perfil.username,
    cidade: perfil.homeCity,
    link: perfil.websiteUrl,
    bio: perfil.bio,
    visibilidade,
    temAvatar: perfil.avatarStorageKey !== null,
    avatarVersao: extrairVersaoChave(perfil.avatarStorageKey),
    temCapa: perfil.coverStorageKey !== null,
    capaPadraoId: idCapaPadraoDeChave(perfil.coverStorageKey ?? ''),
    conteudoVisivel: true,
    jornadaVisivel: perfil.jornadaVisivel,
  };
}

export function visibilidadeDe(valor: 'publico' | 'privado' | undefined): VisibilidadeDoPerfil | undefined {
  if (valor === 'publico') return 'public';
  if (valor === 'privado') return 'private';
  return undefined;
}

function extrairVersaoChave(chave: string | null | undefined): string | null {
  const limpa = chave?.trim();
  if (!limpa) return null;
  const partes = limpa.split('/');
  const ultima = partes[partes.length - 1]?.trim();
  return ultima && ultima.length > 0 ? ultima : null;
}
