import { HttpException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashDeTokenAdmin } from '../../../domain/token-admin';
import { AdminGuard, tokenDe } from './admin.guard';

const contexto = (authorization?: string) => {
  const request: Record<string, unknown> = { header: (n: string) => (n === 'authorization' ? authorization : undefined) };
  return { request, ctx: { switchToHttp: () => ({ getRequest: () => request }) } as never };
};

describe('AdminGuard', () => {
  const jwt = { verifyAsync: vi.fn() };
  const sessoes = { sessaoAtiva: vi.fn() };
  let guard: AdminGuard;
  beforeEach(() => {
    jwt.verifyAsync.mockReset();
    sessoes.sessaoAtiva.mockReset();
    guard = new AdminGuard(jwt as never, sessoes as never);
  });

  it('extrai o bearer do cabeçalho', () => {
    expect(tokenDe(contexto('Bearer  abc ').request as never)).toBe('abc');
    expect(tokenDe(contexto('Basic x').request as never)).toBe('');
    expect(tokenDe(contexto().request as never)).toBe('');
  });

  it('recusa sem token, token inválido, tipo errado, sem sub e sessão divergente', async () => {
    await expect(guard.canActivate(contexto().ctx)).rejects.toMatchObject({ status: 401 });
    jwt.verifyAsync.mockRejectedValueOnce(new Error('expirado'));
    await expect(guard.canActivate(contexto('Bearer t').ctx)).rejects.toBeInstanceOf(HttpException);
    jwt.verifyAsync.mockResolvedValueOnce({ sub: 'a', tipo: 'viajante' });
    await expect(guard.canActivate(contexto('Bearer t').ctx)).rejects.toMatchObject({ status: 401 });
    jwt.verifyAsync.mockResolvedValueOnce({ tipo: 'admin' });
    await expect(guard.canActivate(contexto('Bearer t').ctx)).rejects.toMatchObject({ status: 401 });
    jwt.verifyAsync.mockResolvedValueOnce({ sub: 'a', tipo: 'admin' });
    sessoes.sessaoAtiva.mockResolvedValueOnce('outro');
    await expect(guard.canActivate(contexto('Bearer t').ctx)).rejects.toMatchObject({ status: 401 });
  });

  it('libera e grava o adminId quando a sessão está ativa', async () => {
    const { ctx, request } = contexto('Bearer tok');
    jwt.verifyAsync.mockResolvedValue({ sub: 'adm1', tipo: 'admin' });
    sessoes.sessaoAtiva.mockResolvedValue('adm1');
    expect(await guard.canActivate(ctx)).toBe(true);
    expect(request.adminId).toBe('adm1');
    expect(sessoes.sessaoAtiva).toHaveBeenCalledWith(hashDeTokenAdmin('tok'));
  });
});
