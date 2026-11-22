import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { storageConfig } from '../../../config/storage.config';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import {
  CATALOGO_ADMIN,
  CatalogoAdminRepositorio,
  CategoriaAdmin,
  CidadeAdmin,
  CidadeResumoAdmin,
  FalhaCatalogo,
  LugarAdmin,
  LugarRelevanteAdmin,
  PaginaDeCidades,
  PaginaDeLugares,
  PaginaDePaises,
  PaisAdmin,
  SalvarCategoria,
  SalvarLugar,
  StatusLugar,
} from '../domain/ports/catalogo-admin.port';

const IDIOMAS = ['pt-BR', 'pt-PT', 'en', 'es'] as const;
const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'video/mp4']);
const MIMES_IMAGEM = new Set(['image/jpeg', 'image/png', 'image/webp']);
const LIMITE_BYTES = 10 * 1024 * 1024;
const PAGE_SIZE = 10;
const GEO_PAGE_SIZE = 50;

@Injectable()
export class CatalogoAdminUseCase {
  constructor(
    @Inject(CATALOGO_ADMIN) private readonly catalogo: CatalogoAdminRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(storageConfig.KEY) private readonly storage: ConfigType<typeof storageConfig>,
  ) {}

  listar(
    texto: string | undefined,
    status: string | undefined,
    pageBruta: string | undefined,
  ): Promise<PaginaDeLugares | 'invalido'> {
    const filtro = status?.trim() ?? '';
    if (filtro && filtro !== 'active' && filtro !== 'archived') return Promise.resolve('invalido');
    const page = Math.max(1, Number.parseInt(pageBruta ?? '1', 10) || 1);
    return this.catalogo.listar(texto?.trim().slice(0, 80) ?? '', filtro ? (filtro as StatusLugar) : null, page, PAGE_SIZE);
  }

  buscarCidades(texto: string | undefined): Promise<CidadeResumoAdmin[]> {
    return this.catalogo.buscarCidades(texto?.trim().slice(0, 80) ?? '');
  }

  listarPaises(texto: string | undefined, pageBruta: string | undefined): Promise<PaginaDePaises> {
    const page = Math.max(1, Number.parseInt(pageBruta ?? '1', 10) || 1);
    return this.catalogo.listarPaises(texto?.trim().slice(0, 80) ?? '', page, GEO_PAGE_SIZE);
  }

  salvarPais(
    id: string | null,
    entrada: {
      name: string;
      iso2?: string | null;
      iso3?: string | null;
      isPopular?: boolean;
      popularSort?: number;
    },
  ): Promise<PaisAdmin | FalhaCatalogo> {
    return this.catalogo.salvarPais(id, {
      name: entrada.name,
      iso2: entrada.iso2 ?? null,
      iso3: entrada.iso3 ?? null,
      isPopular: entrada.isPopular,
      popularSort: entrada.popularSort,
    });
  }

  listarCidadesAdmin(
    texto: string | undefined,
    countryId: string | undefined,
    pageBruta: string | undefined,
  ): Promise<PaginaDeCidades> {
    const page = Math.max(1, Number.parseInt(pageBruta ?? '1', 10) || 1);
    return this.catalogo.listarCidadesAdmin(
      texto?.trim().slice(0, 80) ?? '',
      countryId?.trim() || null,
      page,
      GEO_PAGE_SIZE,
    );
  }

  salvarCidade(
    id: string | null,
    entrada: {
      name: string;
      countryId: string;
      latitude?: number | null;
      longitude?: number | null;
      isPopular?: boolean;
      popularSort?: number;
    },
  ): Promise<CidadeAdmin | FalhaCatalogo> {
    return this.catalogo.salvarCidade(id, {
      name: entrada.name,
      countryId: entrada.countryId,
      latitude: entrada.latitude ?? null,
      longitude: entrada.longitude ?? null,
      isPopular: entrada.isPopular,
      popularSort: entrada.popularSort,
    });
  }

  /** Capa do país → `countries/{pais}/.images/{uuid}.ext`. */
  async capaPais(
    id: string,
    bytes: Buffer,
    mime: string,
  ): Promise<PaisAdmin | 'ausente' | 'invalido'> {
    if (!MIMES_IMAGEM.has(mime) || bytes.length === 0 || bytes.length > LIMITE_BYTES) return 'invalido';
    const pais = await this.catalogo.obterPais(id);
    if (!pais) return 'ausente';
    const ext = extensaoDe(mime);
    const chave = `countries/${slugPath(pais.name) || id}/.images/${randomUUID()}.${ext}`;
    const bucket = this.storage.bucketPlaces || this.storage.bucket;
    await this.arquivos.guardar(chave, bytes, mime, { bucket });
    const gravada = await this.catalogo.definirCapaPais(id, chave);
    if (gravada === 'ausente') {
      await this.arquivos.apagar(chave, { bucket });
      return 'ausente';
    }
    return gravada;
  }

  /** Capa da cidade → `countries/{pais}/cities/{cidade}/.images/{uuid}.ext`. */
  async capaCidade(
    id: string,
    bytes: Buffer,
    mime: string,
  ): Promise<CidadeAdmin | 'ausente' | 'invalido'> {
    if (!MIMES_IMAGEM.has(mime) || bytes.length === 0 || bytes.length > LIMITE_BYTES) return 'invalido';
    const cidade = await this.catalogo.obterCidade(id);
    if (!cidade) return 'ausente';
    const ext = extensaoDe(mime);
    const chave = [
      'countries',
      slugPath(cidade.countryName) || cidade.countryId,
      'cities',
      slugPath(cidade.name) || id,
      '.images',
      `${randomUUID()}.${ext}`,
    ].join('/');
    const bucket = this.storage.bucketPlaces || this.storage.bucket;
    await this.arquivos.guardar(chave, bytes, mime, { bucket });
    const gravada = await this.catalogo.definirCapaCidade(id, chave);
    if (gravada === 'ausente') {
      await this.arquivos.apagar(chave, { bucket });
      return 'ausente';
    }
    return gravada;
  }

  ficha(id: string): Promise<LugarAdmin | null> {
    return this.catalogo.ficha(id);
  }

  salvar(id: string | null, entrada: SalvarLugar): Promise<LugarAdmin | FalhaCatalogo> {
    const pronta = normalizarLugar(entrada);
    if (!pronta) return Promise.resolve('invalido');
    return this.catalogo.salvar(id, pronta);
  }

  arquivar(id: string): Promise<LugarAdmin | 'ausente'> {
    return this.catalogo.arquivar(id);
  }

  unificar(destinoId: string, origemId: string): Promise<LugarAdmin | 'ausente' | 'mesmo'> {
    return this.catalogo.unificar(destinoId, origemId);
  }

  categorias(): Promise<CategoriaAdmin[]> {
    return this.catalogo.categorias();
  }

  salvarCategoria(id: string | null, entrada: SalvarCategoria): Promise<CategoriaAdmin | FalhaCatalogo> {
    const traducoes = entrada.translations
      .filter((item) => item.name.trim())
      .map((item) => ({ locale: item.locale, name: item.name.trim() }));
    if (new Set(traducoes.map((item) => item.locale)).size !== traducoes.length) return Promise.resolve('invalido');
    return this.catalogo.salvarCategoria(id, {
      slug: entrada.slug.trim(),
      parentId: entrada.parentId,
      translations: traducoes,
    });
  }

  excluirCategoria(id: string): Promise<'ok' | 'ausente' | 'em_uso'> {
    return this.catalogo.excluirCategoria(id);
  }

  async adicionarMidia(
    lugarId: string,
    bytes: Buffer,
    mime: string,
    atribuicao: string | null,
    ordem: number | null,
  ): Promise<{ id: string; mediaType: 'photo' | 'video'; attribution: string | null; sortOrder: number | null } | 'ausente' | 'invalido'> {
    if (!MIMES.has(mime) || bytes.length === 0 || bytes.length > LIMITE_BYTES) return 'invalido';
    const caminho = await this.catalogo.caminhoMidia(lugarId);
    if (!caminho) return 'ausente';

    const tipo = mime === 'video/mp4' ? 'video' : 'photo';
    const ext = extensaoDe(mime);
    const chave = [
      'countries',
      slugPath(caminho.countryName) || '_',
      'cities',
      slugPath(caminho.cityName) || '_',
      slugPath(caminho.placeSlug || caminho.placeName) || lugarId,
      '.images',
      `${randomUUID()}.${ext}`,
    ].join('/');

    const bucket = this.storage.bucketPlaces || this.storage.bucket;
    await this.arquivos.guardar(chave, bytes, mime, { bucket });
    const gravada = await this.catalogo.adicionarMidia(lugarId, chave, tipo, atribuicao?.trim() || null, ordem);
    if (gravada === 'ausente') {
      await this.arquivos.apagar(chave, { bucket });
      return 'ausente';
    }
    return { id: gravada.id, mediaType: tipo, attribution: atribuicao?.trim() || null, sortOrder: ordem };
  }

  async removerMidia(lugarId: string, midiaId: string): Promise<'ok' | 'ausente'> {
    const removida = await this.catalogo.removerMidia(lugarId, midiaId);
    if (removida === 'ausente') return 'ausente';
    const bucket = this.storage.bucketPlaces || this.storage.bucket;
    await this.arquivos.apagar(removida.chave, { bucket });
    return 'ok';
  }

  listarRelevantes(): Promise<LugarRelevanteAdmin[]> {
    return this.catalogo.listarRelevantes();
  }

  adicionarRelevante(
    placeId: string,
    sortOrder?: number,
  ): Promise<LugarRelevanteAdmin | 'ausente' | 'duplicado'> {
    return this.catalogo.adicionarRelevante(placeId, sortOrder);
  }

  removerRelevante(placeId: string): Promise<'ok' | 'ausente'> {
    return this.catalogo.removerRelevante(placeId);
  }
}

function extensaoDe(mime: string): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  if (mime === 'video/mp4') return 'mp4';
  return 'jpg';
}

/** Segmento de path GCS a partir do nome (sem espaços/acentos). */
function slugPath(valor: string | null | undefined): string {
  const base = (valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base;
}

function normalizarLugar(entrada: SalvarLugar): SalvarLugar | null {
  const traducoes = entrada.translations.filter((item) => item.name?.trim() || item.description?.trim());
  if (new Set(traducoes.map((item) => item.locale)).size !== traducoes.length) return null;
  if (!traducoes.every((item) => (IDIOMAS as readonly string[]).includes(item.locale))) return null;
  for (const preco of entrada.prices) {
    if (preco.minimumPrice !== null && preco.maximumPrice !== null && preco.minimumPrice > preco.maximumPrice) return null;
  }
  const referencias = entrada.externalReferences.map((item) => `${item.provider.trim()}::${item.externalId.trim()}`);
  if (new Set(referencias).size !== referencias.length) return null;
  return {
    ...entrada,
    slug: entrada.slug.trim(),
    name: entrada.name.trim(),
    description: entrada.description?.trim() || null,
    websiteUrl: entrada.websiteUrl?.trim() || null,
    phone: entrada.phone?.trim() || null,
    translations: traducoes.map((item) => ({
      locale: item.locale,
      name: item.name?.trim() || null,
      description: item.description?.trim() || null,
    })),
    categoryIds: [...new Set(entrada.categoryIds)],
    externalReferences: entrada.externalReferences.map((item) => ({
      ...item,
      provider: item.provider.trim(),
      externalId: item.externalId.trim(),
      externalUrl: item.externalUrl?.trim() || null,
    })),
  };
}
