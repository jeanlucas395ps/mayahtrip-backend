import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EntradaDeGasto, GastosUseCase } from './gastos.use-case';

const PAINEL = { gastos: [] };
const entrada = (extra: Partial<EntradaDeGasto> = {}): EntradaDeGasto => ({
  title: 'Jantar', amount: 100, currency: 'brl', categoryId: 'cat', context: 'trip' as never, paidByParticipantId: 'p1',
  splits: [{ participantId: 'p1', allocationType: 'equal' }, { participantId: 'p2', allocationType: 'equal' }], ...extra,
});
const FALHAS = ['ausente', 'semGasto', 'divisao', 'moeda', 'categoria', 'pessoa', 'data', 'cambio', 'recibo', 'acerto'] as const;

describe('GastosUseCase', () => {
  const gastos = {
    painel: vi.fn(), painelComoAdmin: vi.fn(), criar: vi.fn(), editar: vi.fn(), excluir: vi.fn(), guardarRecibo: vi.fn(),
    chaveDoRecibo: vi.fn(), acertar: vi.fn(), desfazerAcerto: vi.fn(),
  };
  const arquivos = { guardar: vi.fn(), apagar: vi.fn(), ler: vi.fn() };
  const dados = { query: vi.fn() };
  const avisos = { publicar: vi.fn() };
  let uc: GastosUseCase;
  const env = process.env.EXPENSE_NOTIFY_MIN_AMOUNT;

  beforeEach(() => {
    for (const m of [...Object.values(gastos), ...Object.values(arquivos), dados.query, avisos.publicar]) m.mockReset();
    arquivos.apagar.mockResolvedValue(undefined);
    gastos.painel.mockResolvedValue(PAINEL);
    delete process.env.EXPENSE_NOTIFY_MIN_AMOUNT;
    uc = new GastosUseCase(gastos as never, arquivos as never, dados as never, avisos as never);
  });
  afterEach(() => {
    if (env === undefined) delete process.env.EXPENSE_NOTIFY_MIN_AMOUNT;
    else process.env.EXPENSE_NOTIFY_MIN_AMOUNT = env;
  });
  const esperar = () => new Promise((r) => setTimeout(r, 0));

  it('delega painéis, exclusão, acertos', async () => {
    gastos.painelComoAdmin.mockResolvedValue(PAINEL);
    gastos.excluir.mockResolvedValue(PAINEL);
    gastos.acertar.mockResolvedValue(PAINEL);
    gastos.desfazerAcerto.mockResolvedValue(PAINEL);
    expect(await uc.painel('u', 'v')).toBe(PAINEL);
    expect(await uc.painelComoAdmin('v')).toBe(PAINEL);
    expect(await uc.excluir('u', 'v', 'g')).toBe(PAINEL);
    await uc.acertar('u', 'v', 'a', 'b', 10, 'usd');
    expect(gastos.acertar).toHaveBeenCalledWith('u', 'v', 'a', 'b', 10, 'USD');
    expect(await uc.desfazerAcerto('u', 'v', 'x')).toBe(PAINEL);
  });

  describe('criar/editar', () => {
    it('recusa divisão inválida sem tocar no repositório', async () => {
      expect(await uc.criar('u', 'v', entrada({ splits: [] }))).toBe('divisao');
      expect(await uc.editar('u', 'v', 'g', entrada({ splits: [] }))).toBe('divisao');
      expect(gastos.criar).not.toHaveBeenCalled();
    });

    it('cria normalizando a moeda e avisa os demais membros quando é relevante', async () => {
      gastos.criar.mockResolvedValue(PAINEL);
      dados.query.mockResolvedValueOnce([{ title: 'Rio', nome: 'Ana' }]).mockResolvedValueOnce([{ user_id: 'u2' }, { user_id: 'u3' }]);
      expect(await uc.criar('u', 'v', entrada())).toBe(PAINEL);
      expect(gastos.criar.mock.calls[0][2]).toMatchObject({ currency: 'BRL', splits: [expect.objectContaining({ shareAmount: 50 }), expect.anything()] });
      await esperar();
      expect(avisos.publicar).toHaveBeenCalledTimes(2);
      expect(avisos.publicar).toHaveBeenCalledWith('u2', 'expense.shared', { nome: 'Ana', descricao: 'Jantar', viagem: 'Rio' }, { tripId: 'v', amount: '100', currency: 'brl', username: '' });
    });

    it('descrição do aviso cai para description, depois para valor', async () => {
      gastos.criar.mockResolvedValue(PAINEL);
      dados.query.mockResolvedValue([{ title: 'Rio', nome: 'Ana', user_id: 'u2' }]);
      await uc.criar('u', 'v', entrada({ title: undefined, description: 'Almoço' }));
      await uc.criar('u', 'v', entrada({ title: undefined }));
      await uc.criar('u', 'v', entrada({ title: '   ' }));
      await esperar();
      const descricoes = avisos.publicar.mock.calls.map((c) => c[2].descricao);
      expect(descricoes).toEqual(expect.arrayContaining(['Almoço', '100 brl', 'um gasto']));
    });

    it('não avisa se é estimativa, abaixo do mínimo ou com mínimo inválido (padrão 50)', async () => {
      gastos.criar.mockResolvedValue(PAINEL);
      await uc.criar('u', 'v', entrada({ isEstimate: true }));
      await uc.criar('u', 'v', entrada({ amount: 10 }));
      process.env.EXPENSE_NOTIFY_MIN_AMOUNT = 'abc';
      await uc.criar('u', 'v', entrada({ amount: 49 }));
      await esperar();
      expect(dados.query).not.toHaveBeenCalled();
      process.env.EXPENSE_NOTIFY_MIN_AMOUNT = '5';
      dados.query.mockResolvedValue([]);
      await uc.criar('u', 'v', entrada({ amount: 10 }));
      await esperar();
      expect(dados.query).toHaveBeenCalledTimes(1);
      expect(avisos.publicar).not.toHaveBeenCalled();
    });

    it('não avisa se a criação falhou ou não há serviço de avisos', async () => {
      gastos.criar.mockResolvedValueOnce('categoria');
      expect(await uc.criar('u', 'v', entrada())).toBe('categoria');
      gastos.criar.mockResolvedValue(PAINEL);
      const semAvisos = new GastosUseCase(gastos as never, arquivos as never, dados as never);
      await semAvisos.criar('u', 'v', entrada());
      await esperar();
      expect(dados.query).not.toHaveBeenCalled();
    });

    it('falha ao avisar não derruba a criação', async () => {
      gastos.criar.mockResolvedValue(PAINEL);
      dados.query.mockRejectedValueOnce(new Error('db')).mockRejectedValueOnce('texto');
      expect(await uc.criar('u', 'v', entrada())).toBe(PAINEL);
      expect(await uc.criar('u', 'v', entrada())).toBe(PAINEL);
      await esperar();
    });

    it('edita com os dados preparados', async () => {
      gastos.editar.mockResolvedValue(PAINEL);
      expect(await uc.editar('u', 'v', 'g', entrada())).toBe(PAINEL);
      expect(gastos.editar).toHaveBeenCalledWith('u', 'v', 'g', expect.objectContaining({ currency: 'BRL' }));
    });
  });

  describe('guardarRecibo', () => {
    it('valida mime e tamanho', async () => {
      expect(await uc.guardarRecibo('u', 'v', 'g', Buffer.from('x'), 'text/plain')).toBe('recibo');
      expect(await uc.guardarRecibo('u', 'v', 'g', Buffer.alloc(0), 'image/png')).toBe('recibo');
      expect(await uc.guardarRecibo('u', 'v', 'g', Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png')).toBe('recibo');
      expect(arquivos.guardar).not.toHaveBeenCalled();
    });

    it.each(FALHAS)('apaga o arquivo novo quando o repositório responde %s', async (falha) => {
      gastos.guardarRecibo.mockResolvedValue(falha);
      expect(await uc.guardarRecibo('u', 'v', 'g', Buffer.from('x'), 'image/png')).toBe(falha);
      expect(arquivos.apagar).toHaveBeenCalledWith(expect.stringMatching(/^viagens\/v\/recibo-g-/));
    });

    it('troca o recibo anterior', async () => {
      gastos.guardarRecibo.mockResolvedValueOnce('antigo').mockResolvedValueOnce(null);
      expect(await uc.guardarRecibo('u', 'v', 'g', Buffer.from('x'), 'image/webp')).toBe(PAINEL);
      expect(arquivos.apagar).toHaveBeenCalledWith('antigo');
      arquivos.apagar.mockClear();
      await uc.guardarRecibo('u', 'v', 'g', Buffer.from('x'), 'image/jpeg');
      expect(arquivos.apagar).not.toHaveBeenCalled();
    });
  });

  describe('recibo', () => {
    it.each(FALHAS)('repassa a falha %s', async (falha) => {
      gastos.chaveDoRecibo.mockResolvedValue(falha);
      expect(await uc.recibo('u', 'v', 'g')).toBe(falha);
    });

    it('lê o arquivo, ou recusa se não há chave ou arquivo', async () => {
      gastos.chaveDoRecibo.mockResolvedValueOnce(null);
      expect(await uc.recibo('u', 'v', 'g')).toBe('recibo');
      gastos.chaveDoRecibo.mockResolvedValue('k');
      arquivos.ler.mockResolvedValueOnce(null);
      expect(await uc.recibo('u', 'v', 'g')).toBe('recibo');
      arquivos.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'image/png' });
      expect(await uc.recibo('u', 'v', 'g')).toEqual({ bytes: Buffer.from('x'), mime: 'image/png' });
    });
  });
});
