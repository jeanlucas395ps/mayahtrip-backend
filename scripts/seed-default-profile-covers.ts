/**
 * Sobe as 5 capas default do perfil para o bucket de places (HML + prod)
 * e espelha no UPLOADS_DIR local.
 *
 * Uso (na pasta mayahtrip-backend):
 *   npx tsx scripts/seed-default-profile-covers.ts
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Storage } from '@google-cloud/storage';
import { config as loadEnv } from 'dotenv';
import { CAPAS_PADRAO, PASTA_CAPAS_PADRAO } from '../src/modules/identidade/domain/capas-padrao';

const raizScript = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(raizScript, '../.env') });

const FONTE = resolve(
  raizScript,
  '../../mayahtrip-app/assets/photos/login_carousel',
);

const BUCKETS_PLACES = [
  process.env.GCS_BUCKET_PLACES || 'mayahtrip-places-hml',
  'mayahtrip-places',
  'mayahtrip-places-hml',
].filter((b, i, arr) => b && arr.indexOf(b) === i);

const BUCKETS_USERS = [
  process.env.GCS_BUCKET || 'mayahtrip-users-hml',
  'mayahtrip-users',
  'mayahtrip-users-hml',
].filter((b, i, arr) => b && arr.indexOf(b) === i);

async function main(): Promise<void> {
  const projectId = (process.env.GCS_PROJECT_ID || '').trim();
  const keyFile = (process.env.GCS_KEY_FILE || '').trim();
  const uploadsDir = (process.env.UPLOADS_DIR || '').trim();

  const storage =
    projectId || keyFile
      ? new Storage({
          ...(projectId ? { projectId } : {}),
          ...(keyFile ? { keyFilename: resolve(raizScript, '..', keyFile) } : {}),
        })
      : null;

  const marcadorUsers = Buffer.from('mayahtrip covers folder\n', 'utf8');
  for (const bucket of BUCKETS_USERS) {
    const chave = 'covers/.keep';
    if (uploadsDir) {
      const destino = join(resolve(raizScript, '..', uploadsDir), bucket, chave);
      await mkdir(dirname(destino), { recursive: true });
      await writeFile(destino, marcadorUsers);
      console.log(`  local ${bucket}/${chave}`);
    }
    if (storage) {
      await storage.bucket(bucket).file(chave).save(marcadorUsers, {
        contentType: 'text/plain',
        resumable: false,
      });
      console.log(`  gcs gs://${bucket}/${chave}`);
    }
  }

  for (const capa of CAPAS_PADRAO) {
    const origem = join(FONTE, capa.arquivo);
    const bytes = await readFile(origem);
    const chave = `${PASTA_CAPAS_PADRAO}/${capa.arquivo}`;
    console.log(`→ ${capa.id} (${bytes.length} bytes)`);

    if (uploadsDir) {
      for (const bucket of BUCKETS_PLACES) {
        const destino = join(resolve(raizScript, '..', uploadsDir), bucket, chave);
        await mkdir(dirname(destino), { recursive: true });
        await writeFile(destino, bytes);
        await writeFile(`${destino}.mime`, 'image/jpeg', 'utf8');
        console.log(`  local ${bucket}/${chave}`);
      }
    }

    if (storage) {
      for (const bucket of BUCKETS_PLACES) {
        const file = storage.bucket(bucket).file(chave);
        await file.save(bytes, { contentType: 'image/jpeg', resumable: false });
        console.log(`  gcs gs://${bucket}/${chave}`);
      }
    }
  }

  console.log('Capas default prontas.');
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
