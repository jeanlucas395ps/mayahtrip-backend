import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CarteiraDocumento, TipoDocumento } from '../../../domain/documento';
import { AnexoDeViagem, DocumentoGravado, DocumentoNovo, DocumentoRepositorio } from '../../../domain/ports/documento-repositorio.port';

interface LinhaDocumento {
  id: string;
  user_id: string;
  document_type: TipoDocumento;
  file_name: string;
  storage_key: string;
  mime_type: string;
  byte_size: number;
  barcode_payload: string | null;
  wallet_provider: CarteiraDocumento | null;
}

const COLUNAS = `id, user_id, document_type::text, file_name, storage_key, mime_type, byte_size, barcode_payload, wallet_provider::text`;

@Injectable()
export class DocumentoTypeOrmRepositorio implements DocumentoRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async inserir(documento: DocumentoNovo): Promise<string> {
    const linhas = await this.dados.query<{ id: string }[]>(
      `INSERT INTO identity.user_documents
         (user_id, document_type, file_name, storage_key, mime_type, byte_size, barcode_payload, wallet_provider)
       VALUES ($1, $2::identity.document_type, $3, $4, $5, $6, $7, $8::identity.wallet_provider)
       RETURNING id`,
      [
        documento.userId,
        documento.tipo,
        documento.nome,
        documento.storageKey,
        documento.mime,
        documento.bytes,
        documento.codigo,
        documento.carteira,
      ],
    );
    return linhas[0].id;
  }

  async listar(userId: string): Promise<DocumentoGravado[]> {
    const linhas = await this.dados.query<LinhaDocumento[]>(
      `SELECT ${COLUNAS} FROM identity.user_documents
       WHERE user_id = $1 AND deleted_at IS NULL
       ORDER BY created_at DESC`,
      [userId],
    );
    return linhas.map(paraDocumento);
  }

  async buscar(userId: string, id: string): Promise<DocumentoGravado | null> {
    const linhas = await this.dados.query<LinhaDocumento[]>(
      `SELECT ${COLUNAS} FROM identity.user_documents
       WHERE user_id = $1 AND id = $2 AND deleted_at IS NULL`,
      [userId, id],
    );
    return linhas[0] ? paraDocumento(linhas[0]) : null;
  }

  async renomear(userId: string, id: string, nome: string): Promise<DocumentoGravado | null> {
    const resultado = await this.dados.query<LinhaDocumento[]>(
      `UPDATE identity.user_documents
       SET file_name = $3
       WHERE user_id = $1 AND id = $2 AND deleted_at IS NULL
       RETURNING ${COLUNAS}`,
      [userId, id, nome],
    );
    const linhas = Array.isArray(resultado[0]) ? (resultado[0] as LinhaDocumento[]) : resultado;
    return linhas[0] ? paraDocumento(linhas[0]) : null;
  }

  async anexarNaViagem(anexo: AnexoDeViagem): Promise<boolean> {
    const acesso = await this.dados.query<{ id: string }[]>(
      `SELECT t.id
       FROM travel.trips t
       WHERE t.id = $1 AND t.deleted_at IS NULL AND t.is_active
         AND (
           t.owner_user_id = $2
           OR EXISTS (
             SELECT 1 FROM travel.trip_participants p
             WHERE p.trip_id = t.id AND p.user_id = $2 AND p.removed_at IS NULL
           )
         )
       LIMIT 1`,
      [anexo.viagemId, anexo.userId],
    );
    if (!acesso[0]) return false;
    const contagem = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total
       FROM organization.trip_documents
       WHERE trip_id = $1 AND uploaded_by_user_id = $2 AND deleted_at IS NULL`,
      [anexo.viagemId, anexo.userId],
    );
    if (Number(contagem[0]?.total ?? 0) >= 10) return false;
    await this.dados.query(
      `INSERT INTO organization.trip_documents
         (trip_id, uploaded_by_user_id, name, document_type, storage_key, mime_type, file_size, is_shared)
       VALUES ($1, $2, $3, $4, $5, $6, $7, false)`,
      [anexo.viagemId, anexo.userId, anexo.nome, anexo.tipo, anexo.storageKey, anexo.mime, anexo.bytes],
    );
    return true;
  }

  async excluir(userId: string, id: string): Promise<string | null> {
    const resultado = await this.dados.query<{ storage_key: string }[]>(
      `UPDATE identity.user_documents
       SET deleted_at = now()
       WHERE user_id = $1 AND id = $2 AND deleted_at IS NULL
       RETURNING storage_key`,
      [userId, id],
    );
    // O driver devolve [linhas, quantidade] em UPDATE. Em SELECT devolve só as linhas.
    const linhas = Array.isArray(resultado[0]) ? resultado[0] : resultado;
    return linhas[0]?.storage_key ?? null;
  }
}

function paraDocumento(linha: LinhaDocumento): DocumentoGravado {
  return {
    id: linha.id,
    userId: linha.user_id,
    tipo: linha.document_type,
    nome: linha.file_name,
    storageKey: linha.storage_key,
    mime: linha.mime_type,
    bytes: Number(linha.byte_size),
    codigo: linha.barcode_payload,
    carteira: linha.wallet_provider,
  };
}
