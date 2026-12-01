import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentoAusenteError, DocumentoUseCase } from './documento.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const entrada = { tipo: 'onibus', codigo: 'ABC', carteira: 'google', nomeArquivo: 'bilhete.pdf', mime: 'application/pdf', bytes: Buffer.from('abc') };

/** O armazenamento pode falhar na limpeza: o erro que o usuário vê é sempre o do fluxo principal. */
describe('DocumentoUseCase — limpeza do armazenamento', () => {
  const docs = { inserir: vi.fn(), listar: vi.fn(), buscar: vi.fn(), excluir: vi.fn() };
  const armazenamento = { guardar: vi.fn(), apagar: vi.fn(), ler: vi.fn() };
  let uc: DocumentoUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(docs), ...Object.values(armazenamento)]) mock.mockReset();
    armazenamento.guardar.mockResolvedValue(undefined);
    armazenamento.apagar.mockRejectedValue(new Error('gcs fora'));
    uc = new DocumentoUseCase(docs as never, armazenamento as never);
  });

  it('se o banco falhar ao inserir, tenta apagar o arquivo órfão e propaga o erro original', async () => {
    docs.inserir.mockRejectedValue(new Error('db caiu'));
    await expect(uc.criar('u1', entrada as never)).rejects.toThrow('db caiu');
    expect(armazenamento.apagar).toHaveBeenCalledWith(expect.stringMatching(/^documentos\/u1\//));
  });

  it('se o documento gravado não for encontrado, apaga o arquivo e responde "ausente"', async () => {
    docs.inserir.mockResolvedValue(ID);
    docs.buscar.mockResolvedValue(null);
    await expect(uc.criar('u1', entrada as never)).rejects.toBeInstanceOf(DocumentoAusenteError);
    expect(armazenamento.apagar).toHaveBeenCalledTimes(1);
  });

  it('excluir remove o registro mesmo se apagar o arquivo falhar; sem registro é "ausente"', async () => {
    docs.excluir.mockResolvedValueOnce('documentos/u1/k');
    await expect(uc.excluir('u1', ID)).resolves.toBeUndefined();
    expect(armazenamento.apagar).toHaveBeenCalledWith('documentos/u1/k');
    docs.excluir.mockResolvedValueOnce(null);
    await expect(uc.excluir('u1', ID)).rejects.toBeInstanceOf(DocumentoAusenteError);
  });

  it('baixar: arquivo sumido do armazenamento é "ausente"; presente devolve bytes, mime e nome', async () => {
    docs.buscar.mockResolvedValue({ id: ID, userId: 'u1', tipo: 'cpf', nome: 'cpf.png', storageKey: 'k', mime: 'image/png', bytes: 3, codigo: null, carteira: null });
    armazenamento.ler.mockResolvedValueOnce(null);
    await expect(uc.baixar('u1', ID)).rejects.toBeInstanceOf(DocumentoAusenteError);
    armazenamento.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'image/png' });
    expect(await uc.baixar('u1', ID)).toEqual({ bytes: Buffer.from('x'), mime: 'image/png', nome: 'cpf.png' });
  });
});
