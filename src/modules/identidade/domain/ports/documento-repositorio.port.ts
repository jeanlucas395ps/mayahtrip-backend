import { CarteiraDocumento, TipoDocumento } from '../documento';

export const DOCUMENTO_REPOSITORIO = Symbol('DOCUMENTO_REPOSITORIO');

export interface DocumentoGravado {
  id: string;
  userId: string;
  tipo: TipoDocumento;
  nome: string;
  storageKey: string;
  mime: string;
  bytes: number;
  codigo: string | null;
  carteira: CarteiraDocumento | null;
}

export interface DocumentoNovo {
  userId: string;
  tipo: TipoDocumento;
  nome: string;
  storageKey: string;
  mime: string;
  bytes: number;
  codigo: string | null;
  carteira: CarteiraDocumento | null;
}

export interface AnexoDeViagem {
  userId: string;
  viagemId: string;
  nome: string;
  tipo: TipoDocumento;
  storageKey: string;
  mime: string;
  bytes: number;
}

export interface DocumentoRepositorio {
  inserir(documento: DocumentoNovo): Promise<string>;
  listar(userId: string): Promise<DocumentoGravado[]>;
  buscar(userId: string, id: string): Promise<DocumentoGravado | null>;
  renomear(userId: string, id: string, nome: string): Promise<DocumentoGravado | null>;
  anexarNaViagem(anexo: AnexoDeViagem): Promise<boolean>;
  excluir(userId: string, id: string): Promise<string | null>;
}
