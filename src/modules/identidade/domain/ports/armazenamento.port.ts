export const ARMAZENAMENTO = Symbol('ARMAZENAMENTO');

/** Mídias gravadas com chave UUID imutável podem ser cacheadas agressivamente por CDN/navegador (KAN-420). */
export const CACHE_CONTROL_MIDIA_IMUTAVEL = 'public, max-age=31536000, immutable';

export type OpcoesDeArmazenamento = {
  /** Sobrescreve o bucket padrão (ex.: mayahtrip-places). */
  bucket?: string;
  /** Cabeçalho Cache-Control aplicado ao objeto no GCS (ex.: public, max-age=31536000, immutable). */
  cacheControl?: string;
};

/** ARCHITECTURE.md: o binário fica no Cloud Storage. O Postgres guarda a chave. */
export interface ArmazenamentoDeArquivo {
  guardar(chave: string, bytes: Buffer, mime: string, opcoes?: OpcoesDeArmazenamento): Promise<void>;
  ler(chave: string, opcoes?: OpcoesDeArmazenamento): Promise<{ bytes: Buffer; mime: string } | null>;
  apagar(chave: string, opcoes?: OpcoesDeArmazenamento): Promise<void>;
}
