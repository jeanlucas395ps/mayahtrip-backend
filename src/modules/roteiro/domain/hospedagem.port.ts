import type { HospedagemNoItem } from './estadia';

export const HOSPEDAGEM = Symbol('HOSPEDAGEM');

export interface HospedagemLida {
  id: string;
  name: string;
  address: string | null;
  lodgingType: string;
  source: string;
  googlePlaceId: string | null;
  lat: number | null;
  lng: number | null;
  photoUrl: string | null;
  checkInAt: string;
  checkOutAt: string;
  notes: string | null;
  nightsTotal: number;
  warnings?: string[];
}

export interface HospedagemNova {
  name: string;
  address?: string | null;
  lodgingType: string;
  source: string;
  googlePlaceId?: string | null;
  lat?: number | null;
  lng?: number | null;
  photoUrl?: string | null;
  checkInAt: string;
  checkOutAt: string;
  notes?: string | null;
  autoItems?: boolean;
}

export interface HospedagemPatch {
  name?: string;
  address?: string | null;
  lodgingType?: string;
  notes?: string | null;
  checkInAt?: string;
  checkOutAt?: string;
}

export type FalhaHospedagem = 'ausente' | 'semEdicao' | 'hospedagem' | { falha: 'estadiaDatas' } | { falha: 'estadiaOrdem' };

export type ResultadoHospedagem = HospedagemLida | FalhaHospedagem;

export interface HospedagemRepositorio {
  listar(userId: string, viagemId: string): Promise<HospedagemLida[] | 'ausente'>;
  criar(userId: string, viagemId: string, pedido: HospedagemNova): Promise<ResultadoHospedagem>;
  atualizar(userId: string, viagemId: string, hospedagemId: string, pedido: HospedagemPatch): Promise<ResultadoHospedagem>;
  remover(userId: string, viagemId: string, hospedagemId: string): Promise<'ok' | 'ausente' | 'semEdicao' | 'hospedagem'>;
}

export type { HospedagemNoItem };
