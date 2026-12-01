import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashDeTokenAdmin } from '../domain/token-admin';
import { SessaoAdminUseCase } from './sessao-admin.use-case';

/** Hash argon2 e JWT são os reais; só o repositório (Postgres) é falso. */
describe('SessaoAdminUseCase', () => {
  const repo = {
    buscarAtivo: vi.fn(), registrarTentativa: vi.fn(), abrirSessao: vi.fn(), marcarEntrada: vi.fn(), revogar: vi.fn(), auditar: vi.fn(),
  };
  const jwt = new JwtService({ secret: 'segredo-de-teste' });
  let uc: SessaoAdminUseCase;
  let hash: string;

  beforeEach(async () => {
    for (const mock of Object.values(repo)) mock.mockReset().mockResolvedValue(undefined);
    hash ??= await argon2.hash('senha-correta', { type: argon2.argon2id });
    uc = new SessaoAdminUseCase(repo as never, jwt, { jwtAccessTtlSeconds: 900 } as never);
  });

  describe('entrar', () => {
    it('com senha correta emite JWT de admin, guarda só o hash do token, marca a entrada e audita', async () => {
      repo.buscarAtivo.mockResolvedValue({ id: 'a1', passwordHash: hash });
      const antes = Date.now();
      const token = await uc.entrar('  ADMIN@X.com ', 'senha-correta', '10.0.0.1');
      expect(token).toBeTruthy();
      expect(jwt.decode(token!)).toMatchObject({ sub: 'a1', tipo: 'admin' });
      expect(repo.buscarAtivo).toHaveBeenCalledWith('admin@x.com');
      expect(repo.registrarTentativa).toHaveBeenCalledWith('admin@x.com', '10.0.0.1', true);
      const [adminId, tokenHash, ip, expira] = repo.abrirSessao.mock.calls[0];
      expect([adminId, tokenHash, ip]).toEqual(['a1', hashDeTokenAdmin(token!), '10.0.0.1']);
      expect(tokenHash).not.toBe(token);
      expect((expira as Date).getTime() - antes).toBeGreaterThanOrEqual(899_000);
      expect((expira as Date).getTime() - antes).toBeLessThan(902_000);
      expect(repo.marcarEntrada).toHaveBeenCalledWith('a1');
      expect(repo.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: 'a1', action: 'admin.sign_in', entityId: 'a1', ip: '10.0.0.1' }));
    });

    it('senha errada registra a tentativa falha e não abre sessão', async () => {
      repo.buscarAtivo.mockResolvedValue({ id: 'a1', passwordHash: hash });
      expect(await uc.entrar('a@x.com', 'errada', null)).toBeNull();
      expect(repo.registrarTentativa).toHaveBeenCalledWith('a@x.com', null, false);
      expect(repo.abrirSessao).not.toHaveBeenCalled();
      expect(repo.auditar).not.toHaveBeenCalled();
    });

    it('administrador inexistente ou inativo também registra a tentativa e responde igual', async () => {
      repo.buscarAtivo.mockResolvedValue(null);
      expect(await uc.entrar('x@x.com', 'qualquer', '1.1.1.1')).toBeNull();
      expect(repo.registrarTentativa).toHaveBeenCalledWith('x@x.com', '1.1.1.1', false);
    });

    it('hash corrompido no banco é tratado como senha errada, não como erro', async () => {
      repo.buscarAtivo.mockResolvedValue({ id: 'a1', passwordHash: 'isso-nao-e-argon2' });
      expect(await uc.entrar('a@x.com', 'senha-correta', null)).toBeNull();
      expect(repo.registrarTentativa).toHaveBeenCalledWith('a@x.com', null, false);
    });
  });

  describe('sair', () => {
    it('revoga pelo hash do token e audita a saída', async () => {
      repo.revogar.mockResolvedValue(true);
      expect(await uc.sair('tok', '10.0.0.1', 'a1')).toBe(true);
      expect(repo.revogar).toHaveBeenCalledWith(hashDeTokenAdmin('tok'));
      expect(repo.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: 'a1', action: 'admin.sign_out', ip: '10.0.0.1' }));
    });

    it('sessão que não existe mais não audita', async () => {
      repo.revogar.mockResolvedValue(false);
      expect(await uc.sair('tok', null, 'a1')).toBe(false);
      expect(repo.auditar).not.toHaveBeenCalled();
    });
  });

  it('auditar repassa o registro ao repositório', async () => {
    const registro = { adminId: 'a1', action: 'x', entityType: null, entityId: null, oldValues: null, newValues: null, ip: null };
    await uc.auditar(registro);
    expect(repo.auditar).toHaveBeenCalledWith(registro);
  });
});
