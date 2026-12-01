import { describe, expect, it, vi } from 'vitest';
import { VerificarUsernameDisponivelUseCase } from './verificar-username-disponivel.use-case';

describe('VerificarUsernameDisponivelUseCase', () => {
  it('está disponível quando nenhum perfil usa o username (sem o @ inicial)', async () => {
    const perfis = { buscarPorUsername: vi.fn().mockResolvedValue(null) };
    expect(await new VerificarUsernameDisponivelUseCase(perfis as never).executar('@Maria_Silva')).toEqual({ disponivel: true });
    expect(perfis.buscarPorUsername).toHaveBeenCalledWith('Maria_Silva');
  });

  it('não está disponível quando já existe perfil', async () => {
    const perfis = { buscarPorUsername: vi.fn().mockResolvedValue({ id: 'p1' }) };
    expect(await new VerificarUsernameDisponivelUseCase(perfis as never).executar('maria')).toEqual({ disponivel: false });
  });

  it('username inválido nem consulta o repositório', async () => {
    const perfis = { buscarPorUsername: vi.fn() };
    await expect(new VerificarUsernameDisponivelUseCase(perfis as never).executar('com espaço')).rejects.toThrow();
    expect(perfis.buscarPorUsername).not.toHaveBeenCalled();
  });
});
