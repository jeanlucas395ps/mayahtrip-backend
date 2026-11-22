import { Inject, Injectable } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { storageConfig } from '../../../../config/storage.config';
import { ArmazenamentoDeArquivo, OpcoesDeArmazenamento } from '../../domain/ports/armazenamento.port';

/**
 * Espelho local do bucket (`UPLOADS_DIR`), mesma chave que o GCS:
 * `countries/{pais}/cities/{cidade}/{lugar}/{uuid}.ext`.
 */
@Injectable()
export class LocalArmazenamento implements ArmazenamentoDeArquivo {
  constructor(@Inject(storageConfig.KEY) private readonly config: ConfigType<typeof storageConfig>) {}

  async guardar(chave: string, bytes: Buffer, mime: string, opcoes?: OpcoesDeArmazenamento): Promise<void> {
    const caminho = this.caminho(chave, opcoes);
    await mkdir(dirname(caminho), { recursive: true });
    await writeFile(caminho, bytes);
    await writeFile(`${caminho}.mime`, mime, 'utf8');
  }

  async ler(chave: string, opcoes?: OpcoesDeArmazenamento): Promise<{ bytes: Buffer; mime: string } | null> {
    const caminho = this.caminho(chave, opcoes);
    try {
      const bytes = await readFile(caminho);
      let mime = 'application/octet-stream';
      try {
        mime = (await readFile(`${caminho}.mime`, 'utf8')).trim() || mime;
      } catch {
        /* sem sidecar */
      }
      return { bytes, mime };
    } catch {
      return null;
    }
  }

  async apagar(chave: string, opcoes?: OpcoesDeArmazenamento): Promise<void> {
    const caminho = this.caminho(chave, opcoes);
    await unlink(caminho).catch(() => undefined);
    await unlink(`${caminho}.mime`).catch(() => undefined);
  }

  private caminho(chave: string, opcoes?: OpcoesDeArmazenamento): string {
    const raiz = (this.config.uploadsDir || '').trim();
    if (!raiz) throw new Error('UPLOADS_DIR vazio');
    const bucket = (opcoes?.bucket || this.config.bucketPlaces || this.config.bucket || 'mayahtrip-places').trim();
    const limpa = chave.replace(/^\/+/, '').replace(/\.\./g, '');
    return join(raiz, bucket, limpa);
  }
}
