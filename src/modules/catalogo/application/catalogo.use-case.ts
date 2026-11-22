import { Inject, Injectable } from '@nestjs/common';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import {
  CATALOGO,
  CatalogoRepositorio,
  GEO_FALLBACK_SAO_PAULO,
  IdiomaCatalogo,
  PaginaDeLugares,
  LugarLido,
} from '../domain/ports/catalogo.port';

export class LugarAusenteError extends Error {
  constructor() {
    super('ausente');
    this.name = 'LugarAusenteError';
  }
}

export class MidiaAusenteError extends Error {
  constructor() {
    super('ausente');
    this.name = 'MidiaAusenteError';
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDIOMAS = ['pt-BR', 'pt-PT', 'en', 'es'] as const;
const PAGE_SIZE = 10;
const PAGE_SIZE_MAX = 30;

@Injectable()
export class CatalogoUseCase {
  constructor(
    @Inject(CATALOGO) private readonly catalogo: CatalogoRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
  ) {}

  buscar(
    texto: string | undefined,
    idioma: string | undefined,
    page: string | number | undefined,
    pageSize: string | number | undefined,
    lat?: string | number,
    lng?: string | number,
  ): Promise<PaginaDeLugares> {
    const busca = texto?.trim().slice(0, 80) ?? '';
    const coordenadas = coordenadasDe(lat, lng);
    return this.catalogo.buscar({
      texto: busca,
      idioma: idiomaDe(idioma),
      page: paginaDe(page),
      pageSize: tamanhoDe(pageSize),
      lat: coordenadas.lat,
      lng: coordenadas.lng,
    });
  }

  async lugar(id: string, idioma: string | undefined): Promise<LugarLido> {
    if (!UUID.test(id)) throw new LugarAusenteError();
    const lugar = await this.catalogo.lugar(id, idiomaDe(idioma));
    if (!lugar) throw new LugarAusenteError();
    return lugar;
  }

  async midia(lugarId: string, midiaId: string): Promise<{ bytes: Buffer; mime: string }> {
    if (!UUID.test(lugarId) || !UUID.test(midiaId)) throw new MidiaAusenteError();
    const chave = await this.catalogo.chaveDeMidia(lugarId, midiaId);
    if (!chave) throw new MidiaAusenteError();
    const arquivo = await this.arquivos.ler(chave);
    if (!arquivo) throw new MidiaAusenteError();
    return arquivo;
  }
}

function idiomaDe(valor: string | undefined): IdiomaCatalogo {
  if (valor && (IDIOMAS as readonly string[]).includes(valor)) return valor as IdiomaCatalogo;
  return 'pt-BR';
}

function paginaDe(valor: string | number | undefined): number {
  const n = Number(valor ?? 1);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

function tamanhoDe(valor: string | number | undefined): number {
  const n = Number(valor ?? PAGE_SIZE);
  if (!Number.isFinite(n) || n < 1) return PAGE_SIZE;
  return Math.min(Math.floor(n), PAGE_SIZE_MAX);
}

function coordenadasDe(
  lat: string | number | undefined,
  lng: string | number | undefined,
): { lat: number; lng: number } {
  const la = Number(lat);
  const lo = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) {
    return { lat: GEO_FALLBACK_SAO_PAULO.lat, lng: GEO_FALLBACK_SAO_PAULO.lng };
  }
  return { lat: la, lng: lo };
}
