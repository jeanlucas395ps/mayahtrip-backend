import { beforeEach, describe, expect, it, vi } from 'vitest';

const arquivo = { save: vi.fn(), exists: vi.fn(), download: vi.fn(), getMetadata: vi.fn(), delete: vi.fn() };
const bucket = { file: vi.fn(() => arquivo) };
const construtor = vi.fn();
const cliente = { bucket: vi.fn(() => bucket) };

vi.mock('@google-cloud/storage', () => ({
  Storage: class {
    constructor(opcoes: unknown) {
      construtor(opcoes);
      return cliente;
    }
  },
}));

const { GcsArmazenamento } = await import('./gcs-armazenamento.adapter');

const config = (extra: Record<string, string> = {}) => ({ bucket: 'meu-bucket', bucketPlaces: '', projectId: '', keyFile: '', uploadsDir: '', ...extra }) as never;

describe('GcsArmazenamento', () => {
  beforeEach(() => {
    for (const mock of [...Object.values(arquivo), bucket.file, construtor, cliente.bucket]) mock.mockClear();
  });

  it('guarda o arquivo no bucket padrão sem upload resumível', async () => {
    await new GcsArmazenamento(config()).guardar('a/b.png', Buffer.from('x'), 'image/png');
    expect(cliente.bucket).toHaveBeenCalledWith('meu-bucket');
    expect(bucket.file).toHaveBeenCalledWith('a/b.png');
    expect(arquivo.save).toHaveBeenCalledWith(Buffer.from('x'), { contentType: 'image/png', resumable: false });
  });

  it('o bucket das opções vence o da configuração', async () => {
    await new GcsArmazenamento(config()).guardar('k', Buffer.from('x'), 'image/png', { bucket: ' outro ' });
    expect(cliente.bucket).toHaveBeenCalledWith('outro');
  });

  it('sem nenhum bucket falha antes de criar o cliente', async () => {
    await expect(new GcsArmazenamento(config({ bucket: '' })).guardar('k', Buffer.from('x'), 'image/png')).rejects.toThrow('GCS_BUCKET');
    expect(construtor).not.toHaveBeenCalled();
  });

  it('cria o cliente uma só vez, com projeto e chave só quando configurados', async () => {
    const semOpcoes = new GcsArmazenamento(config());
    await semOpcoes.apagar('k1');
    await semOpcoes.apagar('k2');
    expect(construtor).toHaveBeenCalledTimes(1);
    expect(construtor).toHaveBeenCalledWith({});
    const completo = new GcsArmazenamento(config({ projectId: 'proj', keyFile: '/chave.json' }));
    await completo.apagar('k');
    expect(construtor).toHaveBeenLastCalledWith({ projectId: 'proj', keyFilename: '/chave.json' });
  });

  describe('ler', () => {
    it('devolve bytes e mime do objeto', async () => {
      arquivo.exists.mockResolvedValue([true]);
      arquivo.download.mockResolvedValue([Buffer.from('conteudo')]);
      arquivo.getMetadata.mockResolvedValue([{ contentType: 'image/webp' }]);
      expect(await new GcsArmazenamento(config()).ler('k')).toEqual({ bytes: Buffer.from('conteudo'), mime: 'image/webp' });
    });

    it('sem content-type cai em application/octet-stream', async () => {
      arquivo.exists.mockResolvedValue([true]);
      arquivo.download.mockResolvedValue([Buffer.from('x')]);
      arquivo.getMetadata.mockResolvedValue([{}]);
      expect((await new GcsArmazenamento(config()).ler('k'))?.mime).toBe('application/octet-stream');
    });

    it('objeto inexistente é null e não baixa nada', async () => {
      arquivo.exists.mockResolvedValue([false]);
      expect(await new GcsArmazenamento(config()).ler('k')).toBeNull();
      expect(arquivo.download).not.toHaveBeenCalled();
    });
  });

  it('apaga ignorando objeto inexistente', async () => {
    await new GcsArmazenamento(config()).apagar('k');
    expect(arquivo.delete).toHaveBeenCalledWith({ ignoreNotFound: true });
  });
  it('KAN-420 AC-D1: aplica metadata.cacheControl quando informado nas opcoes de armazenamento', async () => {
    const gcs = new GcsArmazenamento(config({ bucket: 'b-midia' }));
    await gcs.guardar('comunidade/p1/foto.webp', Buffer.from('webp'), 'image/webp', {
      cacheControl: 'public, max-age=31536000, immutable',
    });
    expect(arquivo.save).toHaveBeenCalledWith(Buffer.from('webp'), {
      contentType: 'image/webp',
      resumable: false,
      metadata: { cacheControl: 'public, max-age=31536000, immutable' },
    });
  });
});
