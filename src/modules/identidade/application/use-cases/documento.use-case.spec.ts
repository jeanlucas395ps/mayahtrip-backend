import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentoInvalidoError } from '../../domain/documento';
import { DocumentoAusenteError, DocumentoUseCase } from './documento.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const gravado = (extra: Record<string, unknown> = {}) => ({ id: ID, userId: 'u', tipo: 'bus_ticket', nome: 'bilhete.pdf', storageKey: 'k', mime: 'application/pdf', bytes: 3, codigo: null, carteira: null, ...extra });

describe('DocumentoUseCase', () => {
  const docs = { inserir: vi.fn(), listar: vi.fn(), buscar: vi.fn(), excluir: vi.fn() };
  const armazenamento = { guardar: vi.fn(), apagar: vi.fn(), ler: vi.fn() };
  let uc: DocumentoUseCase;

  beforeEach(() => {
    for (const m of [...Object.values(docs), ...Object.values(armazenamento)]) m.mockReset();
    armazenamento.apagar.mockResolvedValue(undefined);
    uc = new DocumentoUseCase(docs as never, armazenamento as never);
  });

  it('lista e vê com tipos e carteiras traduzidos', async () => {
    docs.listar.mockResolvedValue([
      gravado({ tipo: 'cpf' }), gravado({ tipo: 'cnh' }), gravado({ tipo: 'bus_ticket' }),
      gravado({ tipo: 'flight_ticket', codigo: 'X', carteira: 'google_wallet' }), gravado({ carteira: 'apple_wallet' }),
    ]);
    const r = await uc.listar('u');
    expect(r.map((d) => d.tipo)).toEqual(['cpf', 'cnh', 'onibus', 'aviao', 'onibus']);
    expect(r[3]).toMatchObject({ temCodigo: true, carteira: 'google' });
    expect(r[4].carteira).toBe('apple');
    expect(r[0]).toMatchObject({ temCodigo: false, carteira: null, tamanho: 3 });
    docs.buscar.mockResolvedValue(gravado());
    expect(await uc.ver('u', ID)).toMatchObject({ id: ID });
  });

  it('só aceita ids válidos e existentes', async () => {
    await expect(uc.ver('u', 'abc')).rejects.toBeInstanceOf(DocumentoAusenteError);
    docs.buscar.mockResolvedValueOnce(null);
    await expect(uc.ver('u', ID)).rejects.toBeInstanceOf(DocumentoAusenteError);
  });

  describe('criar', () => {
    const entrada = (extra: Record<string, unknown> = {}) => ({ tipo: 'onibus', codigo: 'ABC', carteira: 'google', nomeArquivo: 'bilhete.pdf', mime: 'application/pdf', bytes: Buffer.from('abc'), ...extra });

    it('valida antes de guardar qualquer coisa', async () => {
      await expect(uc.criar('u', entrada({ tipo: 'x' }) as never)).rejects.toBeInstanceOf(DocumentoInvalidoError);
      expect(armazenamento.guardar).not.toHaveBeenCalled();
    });

    it('guarda o arquivo e registra o documento', async () => {
      docs.inserir.mockResolvedValue(ID);
      docs.buscar.mockResolvedValue(gravado({ codigo: 'ABC', carteira: 'google_wallet' }));
      expect(await uc.criar('u', entrada() as never)).toMatchObject({ temCodigo: true, carteira: 'google' });
      expect(armazenamento.guardar).toHaveBeenCalledWith(expect.stringMatching(/^documentos\/u\//), expect.any(Buffer), 'application/pdf');
    });

    it('apaga o arquivo se o registro falhar ou sumir', async () => {
      docs.inserir.mockRejectedValueOnce(new Error('db'));
      await expect(uc.criar('u', entrada() as never)).rejects.toThrow('db');
      expect(armazenamento.apagar).toHaveBeenCalledTimes(1);
      docs.inserir.mockResolvedValue(ID);
      docs.buscar.mockResolvedValueOnce(null);
      await expect(uc.criar('u', entrada() as never)).rejects.toBeInstanceOf(DocumentoAusenteError);
      expect(armazenamento.apagar).toHaveBeenCalledTimes(2);
    });
  });

  it('baixa o arquivo do documento', async () => {
    docs.buscar.mockResolvedValue(gravado());
    armazenamento.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'application/pdf' });
    expect(await uc.baixar('u', ID)).toMatchObject({ nome: 'bilhete.pdf', mime: 'application/pdf' });
    armazenamento.ler.mockResolvedValueOnce(null);
    await expect(uc.baixar('u', ID)).rejects.toBeInstanceOf(DocumentoAusenteError);
  });

  it('exclui o registro e o arquivo', async () => {
    docs.excluir.mockResolvedValueOnce(null);
    await expect(uc.excluir('u', ID)).rejects.toBeInstanceOf(DocumentoAusenteError);
    docs.excluir.mockResolvedValueOnce('k');
    await uc.excluir('u', ID);
    expect(armazenamento.apagar).toHaveBeenCalledWith('k');
  });
});
