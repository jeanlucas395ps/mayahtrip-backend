import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { visaoDe } from '../../../viagem/domain/visao';
import {
  DocumentoNovo,
  DocumentosLidos,
  DocumentosRepositorio,
  FalhaDocumento,
  LinkNovo,
} from '../../domain/documentos.port';
import { acessoDaViagem } from '../acesso';

const MAX_DOCS_POR_USUARIO = 10;

@Injectable()
export class DocumentosPgRepositorio implements DocumentosRepositorio {
  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  async listar(userId: string, viagemId: string): Promise<DocumentosLidos | FalhaDocumento> {
    const acesso = await this.acesso(userId, viagemId);
    if (acesso !== 'ok') return acesso;
    return this.montar(viagemId, userId);
  }

  async listarComoAdmin(viagemId: string): Promise<DocumentosLidos | 'ausente'> {
    const viagens = await this.dados.query<{ id: string }[]>(`SELECT id FROM travel.trips WHERE id = $1 AND deleted_at IS NULL`, [viagemId]);
    if (viagens.length === 0) return 'ausente';
    return this.montar(viagemId, null);
  }

  async criar(userId: string, viagemId: string, documento: DocumentoNovo): Promise<DocumentosLidos | FalhaDocumento> {
    const acesso = await this.acesso(userId, viagemId);
    if (acesso !== 'ok') return acesso;
    const contagem = await this.dados.query<{ total: string }[]>(
      `SELECT count(*)::text AS total
       FROM organization.trip_documents
       WHERE trip_id = $1 AND uploaded_by_user_id = $2 AND deleted_at IS NULL`,
      [viagemId, userId],
    );
    if (Number(contagem[0]?.total ?? 0) >= MAX_DOCS_POR_USUARIO) return 'limite';
    await this.dados.query(
      `INSERT INTO organization.trip_documents
         (trip_id, uploaded_by_user_id, name, document_type, storage_key, mime_type, file_size, is_shared)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        viagemId,
        userId,
        documento.name,
        documento.documentType,
        documento.storageKey,
        documento.mimeType,
        documento.fileSize,
        documento.isShared,
      ],
    );
    return this.montar(viagemId, userId);
  }

  async chave(userId: string, viagemId: string, documentoId: string): Promise<string | null | FalhaDocumento> {
    const acesso = await this.acesso(userId, viagemId);
    if (acesso !== 'ok') return acesso;
    const linhas = await this.dados.query<{ storage_key: string }[]>(
      `SELECT storage_key FROM organization.trip_documents
       WHERE id = $1 AND trip_id = $2 AND deleted_at IS NULL
         AND (is_shared OR uploaded_by_user_id = $3)`,
      [documentoId, viagemId, userId],
    );
    return linhas[0]?.storage_key ?? null;
  }

  async excluir(userId: string, viagemId: string, documentoId: string): Promise<{ lista: DocumentosLidos; chave: string } | FalhaDocumento> {
    const meta = await this.acessoComPapel(userId, viagemId);
    if (meta === 'ausente' || meta === 'proibido') return meta;
    const docs = await this.dados.query<{ storage_key: string; uploaded_by_user_id: string; is_shared: boolean }[]>(
      `SELECT storage_key, uploaded_by_user_id, is_shared
       FROM organization.trip_documents
       WHERE id = $1 AND trip_id = $2 AND deleted_at IS NULL`,
      [documentoId, viagemId],
    );
    if (!docs[0]) return 'sumido';
    const doc = docs[0];
    const autor = doc.uploaded_by_user_id === userId;
    const donoOuSupremo = meta.role === 'owner' || meta.role === 'supreme_traveler';
    const podeApagar = doc.is_shared ? autor || donoOuSupremo : autor;
    if (!podeApagar) return 'proibido';
    const linhas = await this.dados.query<{ storage_key: string }[]>(
      `UPDATE organization.trip_documents
       SET deleted_at = clock_timestamp()
       WHERE id = $1 AND trip_id = $2 AND deleted_at IS NULL
       RETURNING storage_key`,
      [documentoId, viagemId],
    );
    const gravadas = linhasRetornadas(linhas);
    if (gravadas.length === 0) return 'sumido';
    return { lista: await this.montar(viagemId, userId), chave: gravadas[0].storage_key };
  }

  async criarLink(userId: string, viagemId: string, link: LinkNovo): Promise<DocumentosLidos | FalhaDocumento> {
    const acesso = await this.acesso(userId, viagemId);
    if (acesso !== 'ok') return acesso;
    await this.dados.query(
      `INSERT INTO organization.trip_links (trip_id, created_by_user_id, title, url, description, is_shared)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [viagemId, userId, link.title, link.url, link.description, link.isShared],
    );
    return this.montar(viagemId, userId);
  }

  async editarLink(userId: string, viagemId: string, linkId: string, link: LinkNovo): Promise<DocumentosLidos | FalhaDocumento> {
    const acesso = await this.acesso(userId, viagemId);
    if (acesso !== 'ok') return acesso;
    const linhas = await this.dados.query<{ id: string }[]>(
      `UPDATE organization.trip_links
       SET title = $3, url = $4, description = $5, is_shared = $6
       WHERE id = $1 AND trip_id = $2
       RETURNING id`,
      [linkId, viagemId, link.title, link.url, link.description, link.isShared],
    );
    if (linhasRetornadas(linhas).length === 0) return 'sumido';
    return this.montar(viagemId, userId);
  }

  async excluirLink(userId: string, viagemId: string, linkId: string): Promise<DocumentosLidos | FalhaDocumento> {
    const acesso = await this.acesso(userId, viagemId);
    if (acesso !== 'ok') return acesso;
    const linhas = await this.dados.query<{ id: string }[]>(
      `DELETE FROM organization.trip_links WHERE id = $1 AND trip_id = $2 RETURNING id`,
      [linkId, viagemId],
    );
    if (linhasRetornadas(linhas).length === 0) return 'sumido';
    return this.montar(viagemId, userId);
  }

  private async acesso(userId: string, viagemId: string): Promise<'ok' | FalhaDocumento> {
    const meta = await this.acessoComPapel(userId, viagemId);
    if (meta === 'ausente' || meta === 'proibido') return meta;
    return 'ok';
  }

  private async acessoComPapel(
    userId: string,
    viagemId: string,
  ): Promise<{ role: string } | 'ausente' | 'proibido'> {
    const acesso = await acessoDaViagem(this.dados, viagemId, userId);
    if (acesso === 'ausente') return 'ausente';
    return visaoDe(acesso.role).documents ? { role: acesso.role } : 'proibido';
  }

  private async montar(viagemId: string, viewerId: string | null): Promise<DocumentosLidos> {
    const documentos =
      viewerId === null
        ? await this.dados.query<
            {
              id: string;
              name: string;
              document_type: string | null;
              mime_type: string | null;
              file_size: string | null;
              is_shared: boolean;
              uploaded_by_user_id: string;
            }[]
          >(
            `SELECT id, name, document_type, mime_type, file_size::text, is_shared, uploaded_by_user_id
             FROM organization.trip_documents
             WHERE trip_id = $1 AND deleted_at IS NULL
             ORDER BY created_at DESC, id`,
            [viagemId],
          )
        : await this.dados.query<
            {
              id: string;
              name: string;
              document_type: string | null;
              mime_type: string | null;
              file_size: string | null;
              is_shared: boolean;
              uploaded_by_user_id: string;
            }[]
          >(
            `SELECT id, name, document_type, mime_type, file_size::text, is_shared, uploaded_by_user_id
             FROM organization.trip_documents
             WHERE trip_id = $1 AND deleted_at IS NULL
               AND (is_shared OR uploaded_by_user_id = $2)
             ORDER BY created_at DESC, id`,
            [viagemId, viewerId],
          );

    let role: string | null = null;
    if (viewerId) {
      const meta = await this.acessoComPapel(viewerId, viagemId);
      if (meta !== 'ausente' && meta !== 'proibido') role = meta.role;
    }
    const donoOuSupremo = role === 'owner' || role === 'supreme_traveler';

    const links =
      viewerId === null
        ? await this.dados.query<{ id: string; title: string; url: string; description: string | null; is_shared: boolean }[]>(
            `SELECT id, title, url, description, is_shared
             FROM organization.trip_links
             WHERE trip_id = $1
             ORDER BY created_at, id`,
            [viagemId],
          )
        : await this.dados.query<{ id: string; title: string; url: string; description: string | null; is_shared: boolean }[]>(
            `SELECT id, title, url, description, is_shared
             FROM organization.trip_links
             WHERE trip_id = $1 AND (is_shared OR created_by_user_id = $2)
             ORDER BY created_at, id`,
            [viagemId, viewerId],
          );
    return {
      documents: documentos.map((linha) => {
        const autor = viewerId !== null && linha.uploaded_by_user_id === viewerId;
        const canDelete =
          viewerId === null
            ? true
            : linha.is_shared
              ? autor || donoOuSupremo
              : autor;
        return {
          id: linha.id,
          name: linha.name,
          documentType: linha.document_type,
          mimeType: linha.mime_type,
          fileSize: linha.file_size === null ? null : Number(linha.file_size),
          isShared: linha.is_shared,
          uploadedByUserId: linha.uploaded_by_user_id,
          canDelete,
        };
      }),
      links: links.map((linha) => ({ id: linha.id, title: linha.title, url: linha.url, description: linha.description, isShared: linha.is_shared })),
    };
  }
}

function linhasRetornadas<T>(resultado: T[] | [T[], number]): T[] {
  return Array.isArray(resultado[0]) ? resultado[0] : (resultado as T[]);
}
