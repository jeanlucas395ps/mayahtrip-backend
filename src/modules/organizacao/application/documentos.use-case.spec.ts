import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentosUseCase } from './documentos.use-case';

const bytes = Buffer.from('conteudo');
const lidos = { documents: [], links: [] };
const link = { title: 'Seguro', url: 'https://x', description: null };

describe('DocumentosUseCase', () => {
  const repo = { listar: vi.fn(), listarComoAdmin: vi.fn(), criar: vi.fn(), chave: vi.fn(), excluir: vi.fn(), criarLink: vi.fn(), editarLink: vi.fn(), excluirLink: vi.fn() };
  const arquivos = { guardar: vi.fn(), ler: vi.fn(), apagar: vi.fn() };
  let uc: DocumentosUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), ...Object.values(arquivos)]) mock.mockReset();
    uc = new DocumentosUseCase(repo as never, arquivos as never);
  });

  describe('guardar', () => {
    it('grava o arquivo sob a viagem e registra metadados aparados', async () => {
      repo.criar.mockResolvedValue(lidos);
      expect(await uc.guardar('u', 'v1', '  Passaporte ', ' identidade ', bytes, 'application/pdf', true)).toBe(lidos);
      const [chave, gravados, mime] = arquivos.guardar.mock.calls[0];
      expect(chave).toMatch(/^viagens\/v1\/documento-[0-9a-f-]{36}$/);
      expect(gravados).toBe(bytes);
      expect(mime).toBe('application/pdf');
      expect(repo.criar).toHaveBeenCalledWith('u', 'v1', {
        name: 'Passaporte', documentType: 'identidade', storageKey: chave, mimeType: 'application/pdf', fileSize: bytes.length, isShared: true,
      });
      expect(arquivos.apagar).not.toHaveBeenCalled();
    });

    it('tipo ausente ou em branco vira null e não é compartilhado por padrão', async () => {
      repo.criar.mockResolvedValue(lidos);
      await uc.guardar('u', 'v1', 'Reserva', undefined, bytes, 'image/png');
      await uc.guardar('u', 'v1', 'Reserva', '  ', bytes, 'image/png');
      for (const [, , dados] of repo.criar.mock.calls) expect(dados).toMatchObject({ documentType: null, isShared: false });
    });

    it.each([
      ['mime não aceito', 'Nome', undefined, bytes, 'text/plain'],
      ['arquivo vazio', 'Nome', undefined, Buffer.alloc(0), 'image/png'],
      ['arquivo acima de 10 MB', 'Nome', undefined, Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png'],
      ['nome em branco', '   ', undefined, bytes, 'image/png'],
      ['nome com mais de 255 caracteres', 'a'.repeat(256), undefined, bytes, 'image/png'],
      ['tipo com mais de 80 caracteres', 'Nome', 'a'.repeat(81), bytes, 'image/png'],
    ])('recusa %s antes de tocar no armazenamento', async (_motivo, nome, tipo, dados, mime) => {
      expect(await uc.guardar('u', 'v', nome, tipo, dados, mime)).toBe('arquivo');
      expect(arquivos.guardar).not.toHaveBeenCalled();
      expect(repo.criar).not.toHaveBeenCalled();
    });

    it('aceita exatamente 10 MB e as quatro mídias permitidas', async () => {
      repo.criar.mockResolvedValue(lidos);
      for (const mime of ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']) {
        expect(await uc.guardar('u', 'v', 'N', undefined, Buffer.alloc(10 * 1024 * 1024), mime)).toBe(lidos);
      }
    });

    it('se o repositório recusa (ex.: limite), apaga o arquivo recém-guardado', async () => {
      repo.criar.mockResolvedValue('limite');
      expect(await uc.guardar('u', 'v1', 'N', undefined, bytes, 'image/png')).toBe('limite');
      expect(arquivos.apagar).toHaveBeenCalledWith(arquivos.guardar.mock.calls[0][0]);
    });
  });

  describe('ler', () => {
    it.each(['ausente', 'proibido', 'sumido', 'arquivo'])('repassa a falha "%s" sem ler o armazenamento', async (falha) => {
      repo.chave.mockResolvedValue(falha);
      expect(await uc.ler('u', 'v', 'd')).toBe(falha);
      expect(arquivos.ler).not.toHaveBeenCalled();
    });

    it('documento sem chave guardada é "sumido"', async () => {
      repo.chave.mockResolvedValue(null);
      expect(await uc.ler('u', 'v', 'd')).toBe('sumido');
    });

    it('devolve bytes e mime do armazenamento, ou "sumido" se o arquivo se perdeu', async () => {
      repo.chave.mockResolvedValue('viagens/v/doc');
      arquivos.ler.mockResolvedValueOnce({ bytes, mime: 'application/pdf' });
      expect(await uc.ler('u', 'v', 'd')).toEqual({ bytes, mime: 'application/pdf' });
      expect(arquivos.ler).toHaveBeenCalledWith('viagens/v/doc');
      arquivos.ler.mockResolvedValueOnce(null);
      expect(await uc.ler('u', 'v', 'd')).toBe('sumido');
    });
  });

  describe('excluir', () => {
    it('apaga o arquivo depois do registro e devolve a lista nova', async () => {
      repo.excluir.mockResolvedValue({ lista: lidos, chave: 'viagens/v/doc' });
      expect(await uc.excluir('u', 'v', 'd')).toBe(lidos);
      expect(arquivos.apagar).toHaveBeenCalledWith('viagens/v/doc');
    });

    it('sem permissão não mexe no armazenamento', async () => {
      repo.excluir.mockResolvedValue('proibido');
      expect(await uc.excluir('u', 'v', 'd')).toBe('proibido');
      expect(arquivos.apagar).not.toHaveBeenCalled();
    });
  });

  it('listagens e links vão ao repositório com os mesmos argumentos', async () => {
    for (const mock of [repo.listar, repo.listarComoAdmin, repo.criarLink, repo.editarLink, repo.excluirLink]) mock.mockResolvedValue(lidos);
    expect(await uc.listar('u', 'v')).toBe(lidos);
    expect(await uc.listarComoAdmin('v')).toBe(lidos);
    expect(await uc.criarLink('u', 'v', link)).toBe(lidos);
    expect(await uc.editarLink('u', 'v', 'l', link)).toBe(lidos);
    expect(await uc.excluirLink('u', 'v', 'l')).toBe(lidos);
    expect(await uc.criarLink('u', 'v', { title: 'x', url: 'javascript:alert(1)', description: null, isShared: true })).toBe('url');
    expect(repo.editarLink).toHaveBeenCalledWith('u', 'v', 'l', link);
    expect(repo.excluirLink).toHaveBeenCalledWith('u', 'v', 'l');
  });
});
