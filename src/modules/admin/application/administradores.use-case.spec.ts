import * as argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdministradorAusenteError, AdministradorUnicoError, AdministradoresUseCase, EmailDeAdministradorEmUsoError } from './administradores.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const adm = (extra: Record<string, unknown> = {}) => ({ id: ID, name: 'Ana', email: 'ana@x.com', isActive: true, ...extra });

describe('AdministradoresUseCase', () => {
  const repo = { listar: vi.fn(), porId: vi.fn(), contarAtivos: vi.fn(), criar: vi.fn(), editar: vi.fn(), definirAtivo: vi.fn(), excluir: vi.fn() };
  const sessoes = { revogarDoAdministrador: vi.fn() };
  let uc: AdministradoresUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), sessoes.revogarDoAdministrador]) mock.mockReset();
    sessoes.revogarDoAdministrador.mockResolvedValue(undefined);
    uc = new AdministradoresUseCase(repo as never, sessoes as never);
  });

  it('lista direto do repositório', async () => {
    repo.listar.mockResolvedValue([adm()]);
    expect(await uc.listar()).toEqual([adm()]);
  });

  describe('criar', () => {
    it('grava nome aparado, e-mail minúsculo e a senha como hash argon2id verificável (nunca em claro)', async () => {
      repo.criar.mockImplementation(async (dados) => ({ id: ID, name: dados.name, email: dados.email, isActive: true }));
      const r = await uc.criar({ nome: '  Ana  ', email: '  ANA@X.com ', senha: 'senha-segura' });
      expect(r).toMatchObject({ name: 'Ana', email: 'ana@x.com' });
      const { passwordHash } = repo.criar.mock.calls[0][0];
      expect(passwordHash).toMatch(/^\$argon2id\$/);
      expect(passwordHash).not.toContain('senha-segura');
      expect(await argon2.verify(passwordHash, 'senha-segura')).toBe(true);
    });

    it('e-mail repetido (23505, direto ou no driverError) vira EmailDeAdministradorEmUsoError', async () => {
      repo.criar.mockRejectedValueOnce({ code: '23505' });
      await expect(uc.criar({ nome: 'A', email: 'a@x.com', senha: 'senha-segura' })).rejects.toBeInstanceOf(EmailDeAdministradorEmUsoError);
      repo.criar.mockRejectedValueOnce({ driverError: { code: '23505' } });
      await expect(uc.criar({ nome: 'A', email: 'a@x.com', senha: 'senha-segura' })).rejects.toBeInstanceOf(EmailDeAdministradorEmUsoError);
    });

    it.each([[new Error('banco')], ['texto'], [null], [{ code: '42' }]])('outro erro %o é propagado', async (erro) => {
      repo.criar.mockRejectedValueOnce(erro);
      await expect(uc.criar({ nome: 'A', email: 'a@x.com', senha: 'senha-segura' })).rejects.toBe(erro);
    });
  });

  describe('editar', () => {
    const entrada = { nome: ' Ana B ', email: ' ANA@X.com ' };

    it('id que não é UUID ou administrador inexistente é ausente', async () => {
      await expect(uc.editar('x', entrada)).rejects.toBeInstanceOf(AdministradorAusenteError);
      repo.porId.mockResolvedValue(null);
      await expect(uc.editar(ID, entrada)).rejects.toBeInstanceOf(AdministradorAusenteError);
      expect(repo.editar).not.toHaveBeenCalled();
    });

    it('sem senha nova mantém o hash e não derruba sessões', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.editar.mockResolvedValue(adm({ name: 'Ana B' }));
      const r = await uc.editar(ID, { ...entrada, senha: '   ' });
      expect(r).toMatchObject({ administrador: { name: 'Ana B' }, anterior: { name: 'Ana' }, senhaTrocada: false });
      expect(repo.editar).toHaveBeenCalledWith(ID, { name: 'Ana B', email: 'ana@x.com', passwordHash: null });
      expect(sessoes.revogarDoAdministrador).not.toHaveBeenCalled();
    });

    it('com senha nova grava o hash e revoga as sessões abertas', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.editar.mockResolvedValue(adm());
      const r = await uc.editar(ID, { ...entrada, senha: 'outra-senha-1' });
      expect(r.senhaTrocada).toBe(true);
      expect(await argon2.verify(repo.editar.mock.calls[0][1].passwordHash, 'outra-senha-1')).toBe(true);
      expect(sessoes.revogarDoAdministrador).toHaveBeenCalledWith(ID);
    });

    it('removido durante a edição é ausente; e-mail repetido vira erro de domínio', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.editar.mockResolvedValueOnce(null);
      await expect(uc.editar(ID, entrada)).rejects.toBeInstanceOf(AdministradorAusenteError);
      repo.editar.mockRejectedValueOnce({ code: '23505' });
      await expect(uc.editar(ID, entrada)).rejects.toBeInstanceOf(EmailDeAdministradorEmUsoError);
    });
  });

  describe('definirAtivo', () => {
    it('id inválido ou inexistente é ausente', async () => {
      await expect(uc.definirAtivo('x', true)).rejects.toBeInstanceOf(AdministradorAusenteError);
      repo.porId.mockResolvedValue(null);
      await expect(uc.definirAtivo(ID, true)).rejects.toBeInstanceOf(AdministradorAusenteError);
    });

    it('não desativa o último administrador ativo', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.contarAtivos.mockResolvedValue(1);
      await expect(uc.definirAtivo(ID, false)).rejects.toBeInstanceOf(AdministradorUnicoError);
      expect(repo.definirAtivo).not.toHaveBeenCalled();
    });

    it('desativar revoga as sessões e devolve o estado anterior; ativar não revoga nem conta ativos', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.contarAtivos.mockResolvedValue(2);
      repo.definirAtivo.mockResolvedValue(true);
      expect(await uc.definirAtivo(ID, false)).toEqual({ administrador: adm({ isActive: false }), anterior: true });
      expect(sessoes.revogarDoAdministrador).toHaveBeenCalledWith(ID);
      sessoes.revogarDoAdministrador.mockClear();
      repo.contarAtivos.mockClear();
      repo.porId.mockResolvedValue(adm({ isActive: false }));
      expect(await uc.definirAtivo(ID, true)).toEqual({ administrador: adm({ isActive: true }), anterior: false });
      expect(repo.contarAtivos).not.toHaveBeenCalled();
      expect(sessoes.revogarDoAdministrador).not.toHaveBeenCalled();
    });

    it('administrador já inativo pode ser desativado de novo mesmo sendo o único ativo', async () => {
      repo.porId.mockResolvedValue(adm({ isActive: false }));
      repo.contarAtivos.mockResolvedValue(1);
      repo.definirAtivo.mockResolvedValue(true);
      await expect(uc.definirAtivo(ID, false)).resolves.toMatchObject({ anterior: false });
    });

    it('sumiu entre a leitura e a gravação', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.contarAtivos.mockResolvedValue(3);
      repo.definirAtivo.mockResolvedValue(false);
      await expect(uc.definirAtivo(ID, false)).rejects.toBeInstanceOf(AdministradorAusenteError);
    });
  });

  describe('excluir', () => {
    it('id inválido ou inexistente é ausente', async () => {
      await expect(uc.excluir('x', ID)).rejects.toBeInstanceOf(AdministradorAusenteError);
      repo.porId.mockResolvedValue(null);
      await expect(uc.excluir(ID, 'outro')).rejects.toBeInstanceOf(AdministradorAusenteError);
    });

    it('ninguém exclui a si mesmo sendo o único ativo', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.contarAtivos.mockResolvedValue(1);
      await expect(uc.excluir(ID, ID)).rejects.toBeInstanceOf(AdministradorUnicoError);
      expect(repo.excluir).not.toHaveBeenCalled();
    });

    it('exclui, revoga sessões e devolve a ficha apagada; excluir a si mesmo é permitido havendo outro ativo', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.contarAtivos.mockResolvedValue(2);
      repo.excluir.mockResolvedValue(true);
      expect(await uc.excluir(ID, ID)).toEqual(adm());
      expect(sessoes.revogarDoAdministrador).toHaveBeenCalledWith(ID);
    });

    it('sumiu entre a leitura e a exclusão', async () => {
      repo.porId.mockResolvedValue(adm());
      repo.contarAtivos.mockResolvedValue(2);
      repo.excluir.mockResolvedValue(false);
      await expect(uc.excluir(ID, 'outro')).rejects.toBeInstanceOf(AdministradorAusenteError);
      expect(sessoes.revogarDoAdministrador).not.toHaveBeenCalled();
    });
  });
});
