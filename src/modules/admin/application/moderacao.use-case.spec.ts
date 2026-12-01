import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModeracaoUseCase } from './moderacao.use-case';

describe('ModeracaoUseCase', () => {
  const repo = Object.fromEntries(
    ['denuncias', 'assumir', 'julgar', 'registrarRecurso', 'lerRecurso', 'publicacoes', 'definirPublicacao', 'definirComentario', 'abrirEditorial', 'decidir', 'pedirRemocao', 'lerTarefa'].map((n) => [n, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  const usuarios = { definirAtivo: vi.fn() };
  const avisos = { publicar: vi.fn() };
  let uc: ModeracaoUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), usuarios.definirAtivo, avisos.publicar]) mock.mockReset().mockResolvedValue('ok');
    uc = new ModeracaoUseCase(repo as never, usuarios as never, avisos as never);
  });

  describe('julgar', () => {
    it('devolve a falha do repositório sem desativar conta nem avisar', async () => {
      repo.julgar.mockResolvedValue('fechada');
      expect(await uc.julgar('r1', 'a1', { decision: 'resolved', removeContent: false, deactivateAccount: false, reason: null })).toBe('fechada');
      expect(usuarios.definirAtivo).not.toHaveBeenCalled();
      expect(avisos.publicar).not.toHaveBeenCalled();
    });

    it('denúncia acolhida desativa a conta alvo e avisa quem denunciou', async () => {
      repo.julgar.mockResolvedValue({ actionId: 'ac1', accountId: 'c9', reporterId: 'u1', decision: 'resolved' });
      expect(await uc.julgar('r1', 'a1', { decision: 'resolved', removeContent: true, deactivateAccount: true, reason: 'x' })).toEqual({ actionId: 'ac1' });
      expect(usuarios.definirAtivo).toHaveBeenCalledWith('c9', false);
      expect(avisos.publicar).toHaveBeenCalledWith('u1', 'report.accepted', {}, { reportId: 'r1' });
    });

    it('denúncia descartada sem conta alvo só avisa "report.dismissed"', async () => {
      repo.julgar.mockResolvedValue({ actionId: 'ac2', accountId: null, reporterId: 'u1', decision: 'dismissed' });
      expect(await uc.julgar('r1', 'a1', { decision: 'dismissed', removeContent: false, deactivateAccount: false, reason: null })).toEqual({ actionId: 'ac2' });
      expect(usuarios.definirAtivo).not.toHaveBeenCalled();
      expect(avisos.publicar).toHaveBeenCalledWith('u1', 'report.dismissed', {}, { reportId: 'r1' });
    });
  });

  it('as demais operações repassam os argumentos ao repositório e devolvem a resposta', async () => {
    const filtro = { q: 'a', from: null, to: null, status: null };
    await uc.denuncias('pending');
    await uc.assumir('r1');
    await uc.registrarRecurso('a1', 'ac1', 'e@x.com', 'motivo');
    await uc.lerRecurso('ap1');
    await uc.publicacoes(filtro);
    await uc.definirPublicacao('p1', true);
    await uc.definirComentario('c1', false);
    await uc.abrirEditorial('a1', 'i1');
    await uc.decidir('a1', 't1', 'approved', null);
    await uc.pedirRemocao('pub1', null, 'r');
    await uc.lerTarefa('t1');
    expect(repo.denuncias).toHaveBeenCalledWith('pending');
    expect(repo.assumir).toHaveBeenCalledWith('r1');
    expect(repo.registrarRecurso).toHaveBeenCalledWith('a1', 'ac1', 'e@x.com', 'motivo');
    expect(repo.lerRecurso).toHaveBeenCalledWith('ap1');
    expect(repo.publicacoes).toHaveBeenCalledWith(filtro);
    expect(repo.definirPublicacao).toHaveBeenCalledWith('p1', true);
    expect(repo.definirComentario).toHaveBeenCalledWith('c1', false);
    expect(repo.abrirEditorial).toHaveBeenCalledWith('a1', 'i1');
    expect(repo.decidir).toHaveBeenCalledWith('a1', 't1', 'approved', null);
    expect(repo.pedirRemocao).toHaveBeenCalledWith('pub1', null, 'r');
    expect(repo.lerTarefa).toHaveBeenCalledWith('t1');
  });
});
