import { registerAs } from '@nestjs/config';
import { resolve } from 'node:path';

export interface StorageConfig {
  bucket: string;
  /** Bucket de mídia de lugares (`GCS_BUCKET_PLACES`, ex.: mayahtrip-places). */
  bucketPlaces: string;
  /** Projeto GCP (`GCS_PROJECT_ID`). */
  projectId: string;
  /** Caminho do JSON da service account (`GCS_KEY_FILE`). */
  keyFile: string;
  /**
   * Pasta local com a mesma árvore do bucket (`countries/…/cities/…/lugar/…`).
   * Quando definida, o adapter local é usado no lugar do GCS.
   */
  uploadsDir: string;
}

/** Bucket do Cloud Storage. Vazio recusa o upload. O nome não é decisão de produto. */
export const storageConfig = registerAs('storage', (): StorageConfig => {
  const uploads = (process.env.UPLOADS_DIR ?? '').trim();
  const keyFile = (process.env.GCS_KEY_FILE ?? '').trim();
  return {
    bucket: process.env.GCS_BUCKET ?? process.env.GCS_BUCKET_PLACES ?? '',
    bucketPlaces: process.env.GCS_BUCKET_PLACES || process.env.GCS_BUCKET || '',
    projectId: (process.env.GCS_PROJECT_ID ?? '').trim(),
    keyFile: keyFile ? resolve(keyFile) : '',
    uploadsDir: uploads ? resolve(uploads) : '',
  };
});
