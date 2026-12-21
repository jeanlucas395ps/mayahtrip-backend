export const TRANSCRICAO = Symbol('TRANSCRICAO');

export interface EntradaTranscricao {
  /** Buffer em memória apenas — nunca persistido em disco ou GCS. */
  buffer: Buffer;
  mimetype: string;
  nomeArquivo: string;
  /** Hint de idioma (ex.: pt-BR, pt-PT, en, es). */
  idioma?: string;
  timeoutMs?: number;
}

export interface ResultadoTranscricao {
  texto: string;
  idiomaDetectado?: string;
  duracaoSegundos?: number;
  modelo: string;
  latenciaMs: number;
}

export interface TranscricaoPort {
  transcrever(entrada: EntradaTranscricao): Promise<ResultadoTranscricao>;
}
