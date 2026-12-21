import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { ConfigType } from '@nestjs/config';
import { redisConfig } from '../../../config/redis.config';
import { currentLocale } from '../../../common/i18n/locale-context';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import { REMETENTE_DE_EMAIL, RemetenteDeEmail } from '../../identidade/domain/ports/remetente-de-email.port';
import { VisitasUseCase } from '../../identidade/application/use-cases/visitas.use-case';
import { Idioma, LocaleOficial } from '../../identidade/domain/value-objects/idioma.vo';
import { UNSPLASH, UnsplashCliente } from '../../midia/domain/ports/unsplash.port';
import { NotificacaoUseCase } from '../../notificacao/application/notificacao.use-case';
import {
  AtualizarViagem,
  Carteira,
  ConviteAberto,
  ConviteNovo,
  ConviteParaEnviar,
  CriarViagem,
  DestinoNovo,
  FalhaViagem,
  FiltroDaCarteira,
  ModoDeComeco,
  PapelDoConvite,
  VIAGEM,
  ViagemLida,
  ViagemPublica,
  ViagemRepositorio,
} from '../domain/ports/viagem.port';

const LIMITE_BYTES = 10 * 1024 * 1024;
const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DIAS_SEM_ROTEIRO = 14;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAPEIS_DE_CONVITE = new Set<PapelDoConvite>(['supreme_traveler', 'experienced_traveler', 'junior_assistant']);

export interface NovaViagem {
  title?: string | null;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  durationDays?: number | null;
  startMode: ModoDeComeco;
  adultCount?: number;
  childCount?: number;
  budgetAmount?: number | null;
  budgetCurrency?: string | null;
  destinations: { cityId?: string | null; customName?: string | null; arrivalDate?: string | null; departureDate?: string | null }[];
  invites?: { email: string; role: PapelDoConvite }[];
}

export interface NovaViagemAtualizacao {
  title?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  durationDays?: number | null;
  destinations?: { cityId?: string | null; customName?: string | null }[];
}

const FOTO_TTL = 86_400; // 24h

@Injectable()
export class ViagemUseCase implements OnModuleDestroy {
  private readonly redis: Redis | null;

  constructor(
    @Inject(VIAGEM) private readonly viagens: ViagemRepositorio,
    @Inject(VisitasUseCase) private readonly visitas: VisitasUseCase,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(REMETENTE_DE_EMAIL) private readonly remetente: RemetenteDeEmail,
    @Inject(UNSPLASH) private readonly unsplash: UnsplashCliente,
    @Inject(NotificacaoUseCase) private readonly notificacoes: NotificacaoUseCase,
    @Inject(redisConfig.KEY) redisCfg: ConfigType<typeof redisConfig>,
  ) {
    this.redis = redisCfg?.url ? new Redis(redisCfg.url, { maxRetriesPerRequest: 1, enableOfflineQueue: false }) : null;
    this.redis?.on('error', () => undefined);
  }

  onModuleDestroy(): void {
    this.redis?.disconnect();
  }

  async criar(donoId: string, entrada: NovaViagem): Promise<ViagemLida | FalhaViagem> {
    const pronta = await this.normalizar(entrada, donoId);
    if (typeof pronta === 'string') return pronta;
    const criada = await this.viagens.criar({ ...pronta, ownerId: donoId });
    if (typeof criada === 'string') return criada;
    await this.visitas.registrarDaViagem(criada.id);
    await this.enviar(criada.convites);
    const ficha = await this.viagens.ficha(donoId, criada.id, idiomaDaRequisicao());
    return ficha ?? 'ausente';
  }

  async atualizar(userId: string, viagemId: string, entrada: NovaViagemAtualizacao): Promise<ViagemLida | FalhaViagem> {
    const atual = await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao());
    if (!atual) return 'ausente';
    if (!atual.view.edit) return 'proibido';

    const patch: AtualizarViagem = {};
    if (entrada.title !== undefined && entrada.title !== null) {
      const titulo = entrada.title.trim();
      // KAN-177: vazio tem mensagem própria; só o excesso é «passou de 255».
      if (!titulo) return 'nomeVazio';
      if (titulo.length > 255) return 'nome';
      patch.title = titulo;
    }

    const mexeDatas =
      entrada.startDate !== undefined ||
      entrada.endDate !== undefined ||
      entrada.durationDays !== undefined;
    if (mexeDatas) {
      const datas = await this.periodo({
        startDate: entrada.startDate ?? null,
        endDate: entrada.endDate ?? null,
        durationDays: entrada.durationDays ?? null,
        startMode: atual.startMode,
        destinations: [],
      });
      if (typeof datas === 'string') return datas;
      patch.startDate = datas.startDate;
      patch.endDate = datas.endDate;
      patch.durationDays = datas.durationDays;
    }

    if (entrada.destinations !== undefined) {
      const destinos = entrada.destinations.map((item) => ({
        cityId: item.cityId ?? null,
        customName: item.customName?.trim() || null,
      }));
      if (destinos.length === 0 || destinos.some((item) => !item.cityId && !item.customName)) return 'destino';
      const ids = destinos.flatMap((item) => (item.cityId ? [item.cityId] : []));
      const nomes = await this.viagens.nomesDasCidades(ids);
      if (!nomes) return 'cidade';
      patch.destinations = destinos;
    }

    if (Object.keys(patch).length === 0) return atual;

    const resultado = await this.viagens.atualizar(userId, viagemId, patch);
    if (resultado !== 'ok') return resultado;
    await this.visitas.reconciliarViagem(viagemId);
    return (await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao())) ?? 'ausente';
  }

  async convidar(userId: string, viagemId: string, convites: { email: string; role: PapelDoConvite }[]): Promise<ViagemLida | FalhaViagem> {
    const prontos = prepararConvites(convites);
    if (typeof prontos === 'string') return prontos;
    const enviados = await this.viagens.convidar(userId, viagemId, prontos);
    if (!Array.isArray(enviados)) return enviados;
    await this.enviar(enviados);
    const ficha = await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao());
    return ficha ?? 'ausente';
  }

  async abrirConvite(userId: string, token: string): Promise<ConviteAberto | FalhaViagem> {
    return this.viagens.abrirConvite(userId, token);
  }

  async aceitarConvite(userId: string, token: string): Promise<ViagemLida | FalhaViagem> {
    const aceito = await this.viagens.aceitarConvite(userId, token);
    if (typeof aceito !== 'object') return aceito;
    const ficha = await this.viagens.ficha(userId, aceito.tripId, idiomaDaRequisicao());
    void this.notificarAceiteConvite(userId, aceito.tripId, ficha);
    return ficha ?? 'ausente';
  }

  async recusarConvite(userId: string, token: string): Promise<'ok' | FalhaViagem> {
    return this.viagens.recusarConvite(userId, token);
  }

  async aceitarConvitePorId(userId: string, inviteId: string): Promise<ViagemLida | FalhaViagem> {
    const aceito = await this.viagens.aceitarConvitePorId(userId, inviteId);
    if (typeof aceito !== 'object') return aceito;
    const ficha = await this.viagens.ficha(userId, aceito.tripId, idiomaDaRequisicao());
    void this.notificarAceiteConvite(userId, aceito.tripId, ficha);
    return ficha ?? 'ausente';
  }

  private notificarAceiteConvite(userId: string, tripId: string, ficha: ViagemLida | null): Promise<void> {
    const titulo = ficha?.title ?? '';
    const nome = ficha?.participants?.find((p) => p.userId === userId)?.displayName ?? '';
    return this.notificacoes.publicarConviteAceito({ tripId, nome, viagem: titulo, inviteeUserId: userId }).catch(() => undefined);
  }

  async recusarConvitePorId(userId: string, inviteId: string): Promise<'ok' | FalhaViagem> {
    return this.viagens.recusarConvitePorId(userId, inviteId);
  }

  async alterarPapel(userId: string, viagemId: string, participanteId: string, papel: PapelDoConvite): Promise<ViagemLida | FalhaViagem> {
    const resultado = await this.viagens.alterarPapel(userId, viagemId, participanteId, papel);
    if (resultado !== 'ok') return resultado;
    return (await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao())) ?? 'ausente';
  }

  async remover(userId: string, viagemId: string, participanteId: string): Promise<ViagemLida | FalhaViagem> {
    const resultado = await this.viagens.remover(userId, viagemId, participanteId);
    if (resultado !== 'ok') return resultado;
    await this.visitas.reconciliarViagem(viagemId);
    return (await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao())) ?? 'ausente';
  }

  /** Soft-delete — só o dono (KAN-203). KAN-407: reconcilia mapa/números do perfil. */
  async excluir(userId: string, viagemId: string): Promise<'ok' | FalhaViagem> {
    const resultado = await this.viagens.excluir(userId, viagemId);
    if (resultado === 'ok') {
      await this.visitas.reconciliarViagem(viagemId);
    }
    return resultado;
  }

  async sair(userId: string, viagemId: string): Promise<'ok' | FalhaViagem> {
    const resultado = await this.viagens.sair(userId, viagemId);
    if (resultado === 'ok') {
      await this.visitas.sincronizarViagensEncerradas(userId);
    }
    return resultado;
  }

  async publicar(userId: string, viagemId: string, visibility: 'private' | 'public'): Promise<ViagemLida | FalhaViagem> {
    const resultado = await this.viagens.publicar(userId, viagemId, visibility);
    if (resultado !== 'ok') return resultado;
    return (await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao())) ?? 'ausente';
  }

  async clonar(userId: string, viagemId: string): Promise<ViagemLida | FalhaViagem> {
    const id = await this.viagens.clonar(userId, viagemId);
    if (id === 'ausente' || id === 'privada') return id;
    return (await this.viagens.ficha(userId, id, idiomaDaRequisicao())) ?? 'ausente';
  }

  async passarPosse(userId: string, viagemId: string, participanteId: string): Promise<ViagemLida | FalhaViagem> {
    const resultado = await this.viagens.passarPosse(userId, viagemId, participanteId);
    if (resultado !== 'ok') return resultado;
    return (await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao())) ?? 'ausente';
  }

  carteira(donoId: string, filtro: string | undefined, idioma?: string): Promise<Carteira | 'filtro'> {
    if (filtro !== undefined && filtro !== '' && filtro !== 'todas' && filtro !== 'proximas' && filtro !== 'rascunhos') {
      return Promise.resolve('filtro');
    }
    const escolhido: FiltroDaCarteira = filtro === 'proximas' || filtro === 'rascunhos' ? filtro : 'todas';
    return this.viagens.carteira(donoId, escolhido, idiomaDaRequisicao(idioma));
  }

  async ficha(donoId: string, viagemId: string, idioma?: string): Promise<ViagemLida | null> {
    return this.viagens.ficha(donoId, viagemId, idiomaDaRequisicao(idioma));
  }

  async fichaPublica(viagemId: string, idioma?: string): Promise<ViagemPublica | 'ausente' | 'privada'> {
    return this.viagens.fichaPublica(viagemId, idiomaDaRequisicao(idioma));
  }

  async guardarCapa(donoId: string, viagemId: string, bytes: Buffer, mime: string): Promise<ViagemLida | FalhaViagem> {
    if (!MIMES.has(mime) || bytes.length === 0 || bytes.length > LIMITE_BYTES) return 'capa';
    const chave = `viagens/${viagemId}/capa-${randomUUID()}`;
    await this.arquivos.guardar(chave, bytes, mime);
    const anterior = await this.viagens.guardarCapa(donoId, viagemId, chave);
    if (anterior === 'ausente' || anterior === 'proibido') {
      await this.arquivos.apagar(chave);
      return anterior;
    }
    if (anterior) await this.arquivos.apagar(anterior);
    const ficha = await this.viagens.ficha(donoId, viagemId, idiomaDaRequisicao());
    return ficha ?? 'ausente';
  }

  async renomear(userId: string, viagemId: string, participanteId: string, nome: string): Promise<ViagemLida | FalhaViagem> {
    const resultado = await this.viagens.renomear(userId, viagemId, participanteId, nome.trim());
    if (resultado !== 'ok') return resultado;
    const ficha = await this.viagens.ficha(userId, viagemId, idiomaDaRequisicao());
    return ficha ?? 'ausente';
  }

  /** Local → Unsplash (nome exato do 1º destino) → sem capa. */
  async capa(donoId: string, viagemId: string): Promise<{ bytes: Buffer; mime: string } | 'ausente' | 'capa'> {
    const chave = await this.viagens.chaveDaCapa(donoId, viagemId);
    if (chave === 'ausente') return 'ausente';
    if (chave) {
      const cached = await this.lerFotoCache(chave);
      if (cached) return cached;
      const arquivo = await this.arquivos.ler(chave);
      if (arquivo) {
        await this.gravarFotoCache(chave, arquivo);
        return arquivo;
      }
    }
    const ficha = await this.viagens.ficha(donoId, viagemId, idiomaDaRequisicao());
    if (!ficha) return 'ausente';
    const termos = [
      ...ficha.destinations.map((d) => d.cityName ?? d.customName ?? d.name),
      ficha.title,
    ]
      .map((t) => t?.trim() ?? '')
      .filter((t) => t.length >= 2);
    for (const termo of termos) {
      const foto = await this.unsplash.fotoExata(termo);
      if (foto) return foto;
    }
    return 'capa';
  }

  private async normalizar(entrada: NovaViagem, donoId: string): Promise<Omit<CriarViagem, 'ownerId'> | FalhaViagem> {
    const destinos = entrada.destinations.map((item) => ({
      cityId: item.cityId ?? null,
      customName: item.customName?.trim() || null,
      arrivalDate: item.arrivalDate ?? null,
      departureDate: item.departureDate ?? null,
    }));
    if (destinos.length === 0 || destinos.some((item) => !item.cityId && !item.customName)) return 'destino';
    const ids = destinos.flatMap((item) => (item.cityId ? [item.cityId] : []));
    const nomes = await this.viagens.nomesDasCidades(ids);
    if (!nomes) return 'cidade';

    const datas = await this.periodo(entrada);
    if (typeof datas === 'string') return datas;

    const valor = entrada.budgetAmount ?? null;
    const enviada = entrada.budgetCurrency?.trim().toUpperCase() || null;
    // KAN-155: orçamento padrão do wizard na moeda do utilizador (sem FX).
    // Preferência do perfil prevalece; senão usa a moeda enviada no contrato.
    const preferida = valor !== null ? await this.viagens.moedaDoUsuario(donoId) : null;
    const moeda = valor === null ? enviada : preferida || enviada;
    if ((valor === null) !== (moeda === null)) return 'orcamento';
    if (moeda && !(await this.viagens.moedaAtiva(moeda))) return 'moeda';

    const convites = prepararConvites(entrada.invites ?? []);
    if (typeof convites === 'string') return convites;

    const titulo = entrada.title?.trim() || juntar(destinos, nomes, currentLocale());
    if (!titulo || titulo.length > 255) return 'nome';

    // KAN-157: se há mais e-mails que adultCount, alinha adultCount a dono+convidados.
    const adultCountPedido = entrada.adultCount ?? 1;
    const adultCount = Math.max(adultCountPedido, 1 + convites.length);

    return {
      title: titulo,
      description: entrada.description?.trim() || null,
      startDate: datas.startDate,
      endDate: datas.endDate,
      durationDays: datas.durationDays,
      startMode: entrada.startMode,
      adultCount,
      childCount: entrada.childCount ?? 0,
      budgetAmount: valor,
      budgetCurrency: moeda,
      destinations: destinos,
      invites: convites,
    };
  }

  private async enviar(convites: ConviteParaEnviar[]): Promise<void> {
    for (const convite of convites) {
      await this.remetente.enviarConvite({
        paraEmail: convite.email,
        nomeDeQuemConvida: convite.nomeDeQuemConvida,
        viagem: convite.titulo,
        token: convite.token,
        idioma: new Idioma(convite.idioma),
        inicio: convite.inicio,
        fim: convite.fim,
        dias: convite.dias,
        cidades: convite.cidades,
        participantes: convite.participantes,
      });
    }
  }

  private async periodo(entrada: NovaViagem): Promise<{ startDate: string | null; endDate: string | null; durationDays: number | null } | FalhaViagem> {
    const inicio = entrada.startDate ?? null;
    const fim = entrada.endDate ?? null;
    const duracao = entrada.durationDays ?? null;
    const comData = Boolean(inicio || fim);
    if (comData && (!inicio || !fim)) return 'data';
    if (!comData && duracao === null) return 'data';
    if (comData && duracao !== null) return 'data';

    const tetoCalendario = (await this.viagens.teto('trip_calendar_max_days')) ?? 92;
    const tetoFlexivel = (await this.viagens.teto('trip_flexible_max_days')) ?? 30;

    if (!inicio || !fim) {
      if (duracao === null || duracao > tetoFlexivel) return 'dias';
      if (duracao > DIAS_SEM_ROTEIRO && entrada.startMode !== 'from_scratch') return 'modo';
      return { startDate: null, endDate: null, durationDays: duracao };
    }

    if (fim < inicio) return 'data';
    const hoje = await this.viagens.hoje();
    const dias = diasEntre(inicio, fim);
    if (dias > tetoCalendario) return 'dias';
    // Viagem já encerrada pode existir, mas não sai com roteiro da IA.
    if (fim < hoje && entrada.startMode !== 'from_scratch') return 'modo';
    if (dias > DIAS_SEM_ROTEIRO && entrada.startMode !== 'from_scratch') return 'modo';
    return { startDate: inicio, endDate: fim, durationDays: null };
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

const IDIOMAS_VIAGEM = ['pt-BR', 'en', 'es'] as const;

/** Alinhado a geography: ?idioma= pt-BR|en|es; sem query → Accept-Language / pt-BR. */
function idiomaDaRequisicao(valor?: string): LocaleOficial {
  if (valor && (IDIOMAS_VIAGEM as readonly string[]).includes(valor)) return valor as LocaleOficial;
  return currentLocale();
}

function prepararConvites(convites: { email: string; role: PapelDoConvite }[]): ConviteNovo[] | 'email' | 'pessoa' {
  const vistos = new Set<string>();
  const prontos: ConviteNovo[] = [];
  for (const convite of convites) {
    const email = convite.email.trim();
    if (!EMAIL.test(email) || email.length > 255 || !PAPEIS_DE_CONVITE.has(convite.role)) return 'email';
    const chave = email.toLowerCase();
    if (vistos.has(chave)) return 'pessoa';
    vistos.add(chave);
    prontos.push({ email, role: convite.role });
  }
  return prontos;
}

function juntar(destinos: DestinoNovo[], nomes: Map<string, string>, locale: LocaleOficial = 'pt-BR'): string {
  const lista = destinos.map((item) => (item.cityId ? nomes.get(item.cityId) : item.customName) ?? '').filter(Boolean);
  if (lista.length === 0) return '';
  if (lista.length === 1) return lista[0];
  if (lista.length === 2) {
    const e = locale === 'en' ? ' and ' : locale === 'es' ? ' y ' : ' e ';
    return `${lista[0]}${e}${lista[1]}`;
  }
  const resto = lista.length - 2;
  const mais = locale === 'en' ? `and ${resto} more` : locale === 'es' ? `y ${resto} más` : `e mais ${resto}`;
  return `${lista[0]}, ${lista[1]} ${mais}`;
}

function diasEntre(inicio: string, fim: string): number {
  const a = Date.parse(`${inicio}T00:00:00Z`);
  const b = Date.parse(`${fim}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000) + 1;
}
