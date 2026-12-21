import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { storageConfig } from '../../../config/storage.config';
import { GOOGLE_PLACES, GooglePlacesCliente } from '../../catalogo/domain/ports/google-places.port';
import { ARMAZENAMENTO, ArmazenamentoDeArquivo } from '../../identidade/domain/ports/armazenamento.port';
import { UNSPLASH, UnsplashCliente } from '../../midia/domain/ports/unsplash.port';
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

export type CapaResolvida = { bytes: Buffer; mime: string };

export type ReviewCidadeGoogle = {
  authorName: string | null;
  rating: number | null;
  text: string | null;
  relativeTime: string | null;
};

export type CidadeGoogleLida = {
  cityId: string;
  cityName: string;
  countryName: string;
  countryIso2: string | null;
  rating: number | null;
  userRatingsTotal: number | null;
  reviews: ReviewCidadeGoogle[];
  coverUrl: string;
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDIOMAS = ['pt-BR', 'en', 'es'] as const;
const PAGE_SIZE = 100;
const PAGE_SIZE_MAX = 100;

@Injectable()
export class GeografiaUseCase {
  constructor(
    @Inject(GEOGRAFIA) private readonly geografia: GeografiaRepositorio,
    @Inject(ARMAZENAMENTO) private readonly arquivos: ArmazenamentoDeArquivo,
    @Inject(storageConfig.KEY) private readonly storage: ConfigType<typeof storageConfig>,
    @Inject(UNSPLASH) private readonly unsplash: UnsplashCliente,
    @Inject(GOOGLE_PLACES) private readonly google: GooglePlacesCliente,
  ) {}

  /** Lista paginada de cidades. Sem `q`: relevantes na frente. */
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

  /**
   * KAN-430: review do Google da cidade. Sem chave ou sem hit, devolve nome e país
   * sem inventar nota. A capa continua no proxy `/cities/:id/cover`.
   */
  async googleDaCidade(id: string, idioma: string | undefined): Promise<CidadeGoogleLida> {
    const cidade = await this.cidade(id, idioma);
    const base: CidadeGoogleLida = {
      cityId: cidade.cityId,
      cityName: cidade.cityName,
      countryName: cidade.countryName,
      countryIso2: cidade.countryIso2,
      rating: null,
      userRatingsTotal: null,
      reviews: [],
      coverUrl: `/v1/geography/cities/${cidade.cityId}/cover`,
    };
    const idiomaEfetivo = idiomaDe(idioma);
    const query = [cidade.cityName, cidade.countryName].filter(Boolean).join(', ');
    if (!query) return base;
    try {
      const busca = await this.google.textSearch({
        query,
        lat: cidade.latitude ?? 0,
        lng: cidade.longitude ?? 0,
        idioma: idiomaEfetivo,
        page: 1,
        pageSize: 5,
      });
      const hit =
        busca.items.find((item) => item.types.includes('locality') || item.primaryType === 'locality') ??
        busca.items[0];
      if (!hit) return base;
      const detalhe = await this.google.detalhes(hit.placeId, idiomaEfetivo);
      const fonte = detalhe ?? hit;
      return {
        ...base,
        rating: fonte.rating ?? null,
        userRatingsTotal: fonte.userRatingsTotal ?? null,
        reviews: (detalhe?.reviews ?? []).map((r) => ({
          authorName: r.authorName,
          rating: r.rating,
          text: r.text,
          relativeTime: r.relativeTime,
        })),
      };
    } catch {
      return base;
    }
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

  /** Local → Unsplash (nome exato do país) → 404. */
  async capaPais(id: string, idioma?: string): Promise<CapaResolvida> {
    if (!UUID.test(id)) throw new MidiaAusenteError();
    const chave = await this.geografia.chaveCapaPais(id);
    if (chave) {
      try {
        const arquivo = await this.arquivos.ler(chave, {
          bucket: this.storage.bucketPlaces || this.storage.bucket,
        });
        if (arquivo) return { bytes: arquivo.bytes, mime: arquivo.mime };
      } catch {
        /* cai no Unsplash */
      }
    }
    const paises = await this.geografia.paises(idiomaDe(idioma));
    const pais = paises.find((p) => p.id === id);
    if (!pais?.name) throw new MidiaAusenteError();
    const foto = await this.unsplash.fotoExata(pais.name);
    if (!foto) throw new MidiaAusenteError();
    return foto;
  }

  /** Local → Google Places (Redis) → Unsplash → 404. */
  async capaCidade(id: string, idioma?: string): Promise<CapaResolvida> {
    if (!UUID.test(id)) throw new MidiaAusenteError();
    const chave = await this.geografia.chaveCapaCidade(id);
    if (chave) {
      try {
        const arquivo = await this.arquivos.ler(chave, {
          bucket: this.storage.bucketPlaces || this.storage.bucket,
        });
        if (arquivo) return { bytes: arquivo.bytes, mime: arquivo.mime };
      } catch {
        /* cai no Google / Unsplash */
      }
    }
    const cidade = await this.geografia.cidade(id, idiomaDe(idioma));
    if (!cidade?.cityName) throw new MidiaAusenteError();
    const query = [cidade.cityName, cidade.countryName].filter(Boolean).join(', ');
    const google = await this.google.capaCidade({
      cityId: id,
      query,
      lat: cidade.latitude,
      lng: cidade.longitude,
      idioma: idiomaDe(idioma),
    });
    if (google) return google;
    const foto = await this.unsplash.fotoExata(cidade.cityName);
    if (!foto) throw new MidiaAusenteError();
    return foto;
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
