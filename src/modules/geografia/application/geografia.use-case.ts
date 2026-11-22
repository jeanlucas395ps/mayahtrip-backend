import { Inject, Injectable } from '@nestjs/common';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import { storageConfig } from '../../../config/storage.config';
import { ConfigType } from '@nestjs/config';
import {
  CidadeLida,
  ContinenteLido,
  DestinoLido,
  GEOGRAFIA,
  GeografiaRepositorio,
  IdiomaGeografia,
  PaginaDeDestinos,
  PaisLido,
} from '../domain/ports/geografia.port';

export class CidadeAusenteError extends Error {
  constructor() {
    super('ausente');
    this.name = 'CidadeAusenteError';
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
const PAGE_SIZE = 100;
const PAGE_SIZE_MAX = 100;

@Injectable()
export class GeografiaUseCase {
  constructor(
    @Inject(GEOGRAFIA) private readonly geografia: GeografiaRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(storageConfig.KEY) private readonly storage: ConfigType<typeof storageConfig>,
  ) {}

  /** Lista paginada de cidades (até 100). Sem `q` devolve página em ordem alfabética. */
  destinos(
    texto: string | undefined,
    idioma: string | undefined,
    page: string | number | undefined,
    pageSize: string | number | undefined,
  ): Promise<PaginaDeDestinos> {
    const busca = texto?.trim().slice(0, 80) ?? '';
    return this.geografia.buscarDestinos(busca, idiomaDe(idioma), paginaDe(page), tamanhoDe(pageSize));
  }

  async cidade(id: string, idioma: string | undefined): Promise<CidadeLida> {
    if (!UUID.test(id)) throw new CidadeAusenteError();
    const cidade = await this.geografia.cidade(id, idiomaDe(idioma));
    if (!cidade) throw new CidadeAusenteError();
    return cidade;
  }

  paises(idioma: string | undefined): Promise<PaisLido[]> {
    return this.geografia.paises(idiomaDe(idioma));
  }

  paisesPopulares(idioma: string | undefined): Promise<PaisLido[]> {
    return this.geografia.paisesPopulares(idiomaDe(idioma));
  }

  cidadesPopulares(idioma: string | undefined): Promise<DestinoLido[]> {
    return this.geografia.cidadesPopulares(idiomaDe(idioma));
  }

  continentes(idioma: string | undefined): Promise<ContinenteLido[]> {
    return this.geografia.continentes(idiomaDe(idioma));
  }

  async capaPais(id: string): Promise<{ bytes: Buffer; mime: string }> {
    if (!UUID.test(id)) throw new MidiaAusenteError();
    const chave = await this.geografia.chaveCapaPais(id);
    if (!chave) throw new MidiaAusenteError();
    const arquivo = await this.arquivos.ler(chave, { bucket: this.storage.bucketPlaces || this.storage.bucket });
    if (!arquivo) throw new MidiaAusenteError();
    return arquivo;
  }

  async capaCidade(id: string): Promise<{ bytes: Buffer; mime: string }> {
    if (!UUID.test(id)) throw new MidiaAusenteError();
    const chave = await this.geografia.chaveCapaCidade(id);
    if (!chave) throw new MidiaAusenteError();
    const arquivo = await this.arquivos.ler(chave, { bucket: this.storage.bucketPlaces || this.storage.bucket });
    if (!arquivo) throw new MidiaAusenteError();
    return arquivo;
  }
}

function idiomaDe(valor: string | undefined): IdiomaGeografia {
  if (valor && (IDIOMAS as readonly string[]).includes(valor)) return valor as IdiomaGeografia;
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
