import type { StorageConfig } from '../../../../config/storage.config';

/**
 * Preferência de storage: GCS sempre que houver bucket + credenciais.
 * UPLOADS_DIR não força pasta local quando o GCS está configurado.
 */
export function deveUsarGcs(storage: Pick<StorageConfig, 'bucket' | 'bucketPlaces' | 'keyFile' | 'projectId'>): boolean {
  const bucket = (storage.bucket || storage.bucketPlaces || '').trim();
  if (!bucket) return false;
  return Boolean((storage.keyFile || '').trim() || (storage.projectId || '').trim());
}
