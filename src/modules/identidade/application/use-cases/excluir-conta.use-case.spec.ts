import { Logger } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ExcluirContaUseCase } from './excluir-conta.use-case';

const CONTA = {
  id: 'u1',
  email: 'a@x.com',
  hashSenha: 'hash',
  googleSub: 'gsub',
  appleSub: 'asub',
  refreshApple: 'refresh-claro',
  admin: false,
  deleted: false,
};

describe('ExcluirContaUseCase', () => {
  const exclusao = {
    carregar: vi.fn(),
    tentativasNaUltimaHora: vi.fn(),
    registrarTentativa: vi.fn(),
    apagar: vi.fn(),
  };
  const hash = { conferir: vi.fn(), gerar: vi.fn() };
  const google = { validar: vi.fn() };
  const apple = { validar: vi.fn() };
  const troca = { trocar: vi.fn(), identificar: vi.fn(), revogar: vi.fn() };
  const sessao = { encerrarTodas: vi.fn() };
  const armazenamento = { apagar: vi.fn(), guardar: vi.fn(), ler: vi.fn() };

  const uc = new ExcluirContaUseCase(exclusao, hash, google, apple, troca, sessao as never, armazenamento);

  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    for (const mock of [
      exclusao.carregar,
      exclusao.tentativasNaUltimaHora,
      exclusao.registrarTentativa,
      exclusao.apagar,
      hash.conferir,
      google.validar,
      apple.validar,
      troca.identificar,
      troca.revogar,
      sessao.encerrarTodas,
      armazenamento.apagar,
    ]) {
      mock.mockReset();
    }
    exclusao.carregar.mockResolvedValue({ ...CONTA });
    exclusao.tentativasNaUltimaHora.mockResolvedValue(0);
    exclusao.apagar.mockResolvedValue(['docs/1']);
    troca.revogar.mockResolvedValue(true);
    sessao.encerrarTodas.mockResolvedValue(undefined);
    armazenamento.apagar.mockResolvedValue(undefined);
  });

  it('senha errada não apaga nada', async () => {
    hash.conferir.mockResolvedValue(false);
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', password: 'errada' });
    expect(resultado).toEqual({ tipo: 'nao_autorizado' });
    expect(exclusao.apagar).not.toHaveBeenCalled();
    expect(exclusao.registrarTentativa).toHaveBeenCalledWith('u1');
  });

  it('senha certa apaga, revoga sessão, arquivo e o refresh da Apple', async () => {
    hash.conferir.mockResolvedValue(true);
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', password: 'certa' });
    expect(resultado).toEqual({ tipo: 'ok' });
    expect(sessao.encerrarTodas).toHaveBeenCalledWith('u1');
    expect(troca.revogar).toHaveBeenCalledWith('refresh-claro');
    expect(exclusao.apagar).toHaveBeenCalledWith('u1');
    expect(armazenamento.apagar).toHaveBeenCalledWith('docs/1');
  });

  it('conta já excluída responde como credencial inválida e não apaga de novo', async () => {
    exclusao.carregar.mockResolvedValue({ ...CONTA, deleted: true });
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', password: 'certa' });
    expect(resultado).toEqual({ tipo: 'nao_autorizado' });
    expect(exclusao.apagar).not.toHaveBeenCalled();
    expect(exclusao.registrarTentativa).not.toHaveBeenCalled();
  });

  it('conta administrativa não se exclui', async () => {
    exclusao.carregar.mockResolvedValue({ ...CONTA, admin: true });
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', password: 'certa' });
    expect(resultado).toEqual({ tipo: 'proibido' });
    expect(exclusao.apagar).not.toHaveBeenCalled();
  });

  it('a sexta tentativa na hora é recusada sem apagar', async () => {
    exclusao.tentativasNaUltimaHora.mockResolvedValue(5);
    hash.conferir.mockResolvedValue(true);
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', password: 'certa' });
    expect(resultado).toEqual({ tipo: 'limite' });
    expect(exclusao.apagar).not.toHaveBeenCalled();
    expect(exclusao.registrarTentativa).not.toHaveBeenCalled();
  });

  it('Google com o mesmo sub exclui a conta sem senha', async () => {
    exclusao.carregar.mockResolvedValue({ ...CONTA, hashSenha: null });
    google.validar.mockResolvedValue({ sub: 'gsub', email: 'a@x.com', nome: 'A' });
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', googleIdToken: 'tok' });
    expect(resultado).toEqual({ tipo: 'ok' });
  });

  it('Google de outra conta não exclui', async () => {
    google.validar.mockResolvedValue({ sub: 'outra', email: 'b@x.com', nome: 'B' });
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', googleIdToken: 'tok' });
    expect(resultado).toEqual({ tipo: 'nao_autorizado' });
    expect(exclusao.apagar).not.toHaveBeenCalled();
  });

  it('authorization code da Apple com o mesmo sub exclui e a falha da revogação não impede', async () => {
    troca.identificar.mockResolvedValue({ sub: 'asub', refresh: 'novo' });
    troca.revogar.mockRejectedValue(new Error('apple fora'));
    const resultado = await uc.executar('u1', { confirm: 'EXCLUIR', appleAuthorizationCode: 'code' });
    expect(resultado).toEqual({ tipo: 'ok' });
    expect(exclusao.apagar).toHaveBeenCalledWith('u1');
  });

  it('confirmação diferente de EXCLUIR não apaga', async () => {
    const resultado = await uc.executar('u1', { confirm: 'APAGAR', password: 'certa' });
    expect(resultado).toEqual({ tipo: 'nao_autorizado' });
    expect(exclusao.carregar).not.toHaveBeenCalled();
  });
});
