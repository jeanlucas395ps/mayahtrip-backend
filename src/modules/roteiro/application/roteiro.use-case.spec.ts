import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoteiroUseCase } from './roteiro.use-case';

describe('RoteiroUseCase', () => {
  const repo = Object.fromEntries(
    ['ler', 'lerComoAdmin', 'criarDia', 'criarParada', 'criarDeslocamento', 'marcarFeito', 'removerParada', 'reordenarParadas', 'gerar', 'otimizar'].map((n) => [n, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  const geracao = { rodar: vi.fn(), emitirCatalogoPronto: vi.fn(), on: vi.fn() };
  let uc: RoteiroUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), ...Object.values(geracao)]) mock.mockReset().mockResolvedValue({ days: [] });
    uc = new RoteiroUseCase(repo as never, geracao as never);
  });

  it('sem aceite não dispara a geração do roteiro', async () => {
    const dados = { query: vi.fn().mockResolvedValue([{ maya_ai_consent: null }]) };
    const bloqueado = new RoteiroUseCase(repo as never, geracao as never, dados as never);
    expect(await bloqueado.gerar('u', 'v', {} as never)).toBe('consentimento');
    expect(repo.gerar).not.toHaveBeenCalled();
    expect(geracao.rodar).not.toHaveBeenCalled();
  });

  it('leituras, edições, otimização e reordenação vão ao repositório com os argumentos certos', async () => {
    const dia = { title: 'D1' } as never;
    const parada = { name: 'P' } as never;
    const deslocamento = { mode: 'walk' } as never;
    await uc.ler('u', 'v');
    await uc.lerComoAdmin('v');
    await uc.criarDia('u', 'v', dia);
    await uc.criarParada('u', 'v', 'd1', parada);
    await uc.criarDeslocamento('u', 'v', 'd1', deslocamento);
    await uc.marcarFeito('u', 'v', 'p1', true);
    await uc.removerParada('u', 'v', 'p1');
    await uc.reordenarParadas('u', 'v', 'd1', ['p2', 'p1']);
    await uc.otimizar('u', 'v');
    expect(repo.ler).toHaveBeenCalledWith('u', 'v');
    expect(repo.lerComoAdmin).toHaveBeenCalledWith('v');
    expect(repo.criarDia).toHaveBeenCalledWith('u', 'v', dia);
    expect(repo.criarParada).toHaveBeenCalledWith('u', 'v', 'd1', parada);
    expect(repo.criarDeslocamento).toHaveBeenCalledWith('u', 'v', 'd1', deslocamento);
    expect(repo.marcarFeito).toHaveBeenCalledWith('u', 'v', 'p1', true);
    expect(repo.removerParada).toHaveBeenCalledWith('u', 'v', 'p1');
    expect(repo.reordenarParadas).toHaveBeenCalledWith('u', 'v', 'd1', ['p2', 'p1']);
    expect(repo.otimizar).toHaveBeenCalledWith('u', 'v');
  });

  it('KAN-228: a prévia não grava nada e a confirmação persiste só o texto revisado', async () => {
    const previa = uc.preverImportacao({ text: 'Dia 1 — Roma\n09:00 Coliseu\n\nDia 2 — Paris\n10:00 Louvre' });
    expect(previa).toMatchObject({
      days: [
        { cityName: 'Roma', stops: [{ title: 'Coliseu' }] },
        { cityName: 'Paris', stops: [{ title: 'Louvre' }] },
      ],
    });
    const pdf = Buffer.from('BT (Dia 1 - Roma) Tj (15:00 Fontana di Trevi) Tj', 'latin1').toString('base64');
    expect(uc.preverImportacao({ pdfBase64: pdf })).toMatchObject({
      days: [{ stops: [{ title: 'Fontana di Trevi', startTime: '15:00' }] }],
    });
    expect(uc.preverImportacao({})).toBe('vazio');
    expect(repo.ler).not.toHaveBeenCalled();
    expect(repo.criarParada).not.toHaveBeenCalled();

    repo.ler.mockResolvedValue({ id: 'r', days: [] });
    repo.criarDia.mockResolvedValue({ id: 'r', days: [{ id: 'd1', dayNumber: 1, stops: [] }] });
    repo.criarParada.mockResolvedValue({ id: 'r', days: [{ id: 'd1', dayNumber: 1, stops: [{ id: 's1' }] }] });
    await uc.confirmarImportacao('u', 'v', [
      { dayNumber: 1, cityName: 'Roma', stops: [{ title: 'Fórum Romano', startTime: '09:00' }] },
    ]);
    expect(repo.criarParada).toHaveBeenCalledTimes(1);
    expect(repo.criarParada).toHaveBeenCalledWith('u', 'v', 'd1', expect.objectContaining({ title: 'Fórum Romano', startTime: '09:00' }));
  });

  describe('gerar', () => {
    const pedido = { mode: 'ai' } as never;

    it('geração em andamento dispara a execução progressiva do job', async () => {
      repo.gerar.mockResolvedValue({ status: 'running', jobId: 'j1', itineraryId: 'i1' });
      expect(await uc.gerar('u', 'v', pedido, 'chave')).toMatchObject({ jobId: 'j1' });
      expect(repo.gerar).toHaveBeenCalledWith('u', 'v', pedido, 'chave');
      expect(geracao.rodar).toHaveBeenCalledWith('j1', 'v', 'i1');
      expect(geracao.emitirCatalogoPronto).not.toHaveBeenCalled();
    });

    it('geração a partir do catálogo só avisa que ficou pronta', async () => {
      repo.gerar.mockResolvedValue({ status: 'completed', jobId: 'j2', itineraryId: 'i2' });
      await uc.gerar('u', 'v', pedido);
      expect(geracao.emitirCatalogoPronto).toHaveBeenCalledWith('j2', 'i2');
      expect(geracao.rodar).not.toHaveBeenCalled();
    });

    it('KAN-153: job já activo (app aberto + novo POST) devolve o mesmo jobId sem rodar outro worker', async () => {
      repo.gerar.mockResolvedValue({ status: 'running', jobId: 'j1', itineraryId: 'i1', reaproveitado: true });
      const r = await uc.gerar('u', 'v', pedido);
      expect(r).toEqual({ status: 'running', jobId: 'j1', itineraryId: 'i1' });
      expect(geracao.rodar).not.toHaveBeenCalled();
      expect(geracao.emitirCatalogoPronto).not.toHaveBeenCalled();
    });

    it('KAN-153: resposta nova não expõe o campo interno reaproveitado', async () => {
      repo.gerar.mockResolvedValue({ status: 'running', jobId: 'j3', itineraryId: 'i3' });
      const r = await uc.gerar('u', 'v', pedido);
      expect(r).not.toHaveProperty('reaproveitado');
      expect(geracao.rodar).toHaveBeenCalledTimes(1);
    });

    it('falha do repositório volta como está e não dispara nada', async () => {
      repo.gerar.mockResolvedValue('limite');
      expect(await uc.gerar('u', 'v', pedido)).toBe('limite');
      expect(geracao.rodar).not.toHaveBeenCalled();
      expect(geracao.emitirCatalogoPronto).not.toHaveBeenCalled();
    });
  });

  it('ouvirGeracao devolve a função que cancela a inscrição', () => {
    const cancelar = vi.fn();
    geracao.on.mockReturnValue(cancelar);
    const listener = vi.fn();
    expect(uc.ouvirGeracao('j1', listener)).toBe(cancelar);
    expect(geracao.on).toHaveBeenCalledWith('j1', listener);
  });
});
