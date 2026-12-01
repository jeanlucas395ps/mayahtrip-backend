export const UNSPLASH = Symbol('UNSPLASH');

export type FotoUnsplash = { bytes: Buffer; mime: string };

/** Busca só foto (sem vídeo). Query tratada como termo exato. */
export interface UnsplashCliente {
  /**
   * URL `regular` da 1ª foto cujo texto casa exatamente com `termo`
   * (description / alt / tags). Sem match → null.
   */
  urlExata(termo: string): Promise<string | null>;

  /**
   * Baixa a foto exata e devolve bytes (proxy). Preferível ao redirect 302
   * no Flutter web. Usa o mesmo cache Redis da URL.
   */
  fotoExata(termo: string): Promise<FotoUnsplash | null>;
}