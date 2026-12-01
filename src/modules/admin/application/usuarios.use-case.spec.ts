import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FiltroInvalidoError, UsuarioAusenteError, UsuarioExcluidoError, UsuariosUseCase } from './usuarios.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const PAIS = '22222222-2222-4222-8222-222222222222';
const usuario = (extra: Record<string, unknown> = {}) => ({ id: ID, email: 'u@x.com', status: 'active', ...extra });
const filtroVazio = { q: null, ativo: null, verificado: null, entrada: null, pais: null, cadastroDe: null, cadastroAte: null };

describe('UsuariosUseCase', () => {
  const repo = { listar: vi.fn(), porId: vi.fn(), definirStatus: vi.fn(), excluir: vi.fn(), restaurar: vi.fn() };
  const sessoes = { encerrarTodas: vi.fn() };
  let uc: UsuariosUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), sessoes.encerrarTodas]) mock.mockReset();
    sessoes.encerrarTodas.mockResolvedValue(undefined);
    repo.listar.mockResolvedValue([]);
    uc = new UsuariosUseCase(repo as never, sessoes as never);
  });

  describe('listar: filtros', () => {
    it('sem filtros manda tudo nulo', async () => {
      await uc.listar({});
      expect(repo.listar).toHaveBeenCalledWith(filtroVazio);
    });

    it('apara textos, converte booleanos e aceita o país por UUID e as datas por dia', async () => {
      await uc.listar({ q: '  ana ', ativo: 'true', verificado: 'false', entrada: ' google ', pais: ` ${PAIS} `, cadastroDe: '2026-01-01', cadastroAte: ' 2026-02-01 ' });
      expect(repo.listar).toHaveBeenCalledWith({ q: 'ana', ativo: true, verificado: false, entrada: 'google', pais: PAIS, cadastroDe: '2026-01-01', cadastroAte: '2026-02-01' });
      await uc.listar({ entrada: 'senha', ativo: '', q: '   ' });
      expect(repo.listar).toHaveBeenLastCalledWith({ ...filtroVazio, entrada: 'senha' });
    });

    it.each([
      ['ativo fora de true/false', { ativo: 'sim' }],
      ['verificado inválido', { verificado: '1' }],
      ['entrada desconhecida', { entrada: 'facebook' }],
      ['país que não é UUID', { pais: 'br' }],
      ['data inicial mal formada', { cadastroDe: '01/01/2026' }],
      ['data final mal formada', { cadastroAte: '2026-1-1' }],
    ])('%s é FiltroInvalidoError e não consulta o banco', async (_nome, bruto) => {
      expect(() => uc.listar(bruto)).toThrow(FiltroInvalidoError);
      expect(repo.listar).not.toHaveBeenCalled();
    });
  });

  describe('porId', () => {
    it('id mal formado ou inexistente é ausente', async () => {
      await expect(uc.porId('x')).rejects.toBeInstanceOf(UsuarioAusenteError);
      expect(repo.porId).not.toHaveBeenCalled();
      repo.porId.mockResolvedValue(null);
      await expect(uc.porId(ID)).rejects.toBeInstanceOf(UsuarioAusenteError);
      repo.porId.mockResolvedValue(usuario());
      expect(await uc.porId(ID)).toEqual(usuario());
    });
  });

  describe('definirAtivo', () => {
    it('id mal formado, conta excluída ou inexistente', async () => {
      await expect(uc.definirAtivo('x', true)).rejects.toBeInstanceOf(UsuarioAusenteError);
      repo.definirStatus.mockResolvedValueOnce('excluido');
      await expect(uc.definirAtivo(ID, true)).rejects.toBeInstanceOf(UsuarioExcluidoError);
      repo.definirStatus.mockResolvedValueOnce('ausente');
      await expect(uc.definirAtivo(ID, true)).rejects.toBeInstanceOf(UsuarioAusenteError);
    });

    it('desativar encerra todas as sessões; ativar não', async () => {
      repo.definirStatus.mockResolvedValue('ok');
      repo.porId.mockResolvedValue(usuario({ status: 'inactive' }));
      expect(await uc.definirAtivo(ID, false)).toEqual(usuario({ status: 'inactive' }));
      expect(repo.definirStatus).toHaveBeenCalledWith(ID, 'inactive');
      expect(sessoes.encerrarTodas).toHaveBeenCalledWith(ID);
      sessoes.encerrarTodas.mockClear();
      await uc.definirAtivo(ID, true);
      expect(repo.definirStatus).toHaveBeenLastCalledWith(ID, 'active');
      expect(sessoes.encerrarTodas).not.toHaveBeenCalled();
    });

    it('sumiu depois de gravar o status', async () => {
      repo.definirStatus.mockResolvedValue('ok');
      repo.porId.mockResolvedValue(null);
      await expect(uc.definirAtivo(ID, true)).rejects.toBeInstanceOf(UsuarioAusenteError);
    });
  });

  describe('excluir', () => {
    it('exclui e encerra as sessões; inexistente ou id inválido é ausente e não mexe em sessão', async () => {
      repo.excluir.mockResolvedValueOnce(usuario());
      expect(await uc.excluir(ID)).toEqual(usuario());
      expect(sessoes.encerrarTodas).toHaveBeenCalledWith(ID);
      sessoes.encerrarTodas.mockClear();
      repo.excluir.mockResolvedValueOnce(null);
      await expect(uc.excluir(ID)).rejects.toBeInstanceOf(UsuarioAusenteError);
      await expect(uc.excluir('x')).rejects.toBeInstanceOf(UsuarioAusenteError);
      expect(sessoes.encerrarTodas).not.toHaveBeenCalled();
    });
  });

  describe('restaurar', () => {
    it('restaura ou é ausente', async () => {
      repo.restaurar.mockResolvedValueOnce(usuario());
      expect(await uc.restaurar(ID)).toEqual(usuario());
      repo.restaurar.mockResolvedValueOnce(null);
      await expect(uc.restaurar(ID)).rejects.toBeInstanceOf(UsuarioAusenteError);
      await expect(uc.restaurar('x')).rejects.toBeInstanceOf(UsuarioAusenteError);
    });
  });
});
