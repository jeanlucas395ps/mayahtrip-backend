import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MetricsService } from '../../../../../common/logging/metrics.service';
import { AccessTokenGuard, AccessTokenOpcionalGuard } from './access-token.guard';

const contexto = (authorization?: string) => {
  const request: Record<string, unknown> = { header: (nome: string) => (nome === 'authorization' ? authorization : undefined) };
  return { request, ctx: { switchToHttp: () => ({ getRequest: () => request }) } as never };
};

/** JWT e métricas são os reais; só o Redis (lista de revogação) é falso. */
describe('guards de access token', () => {
  const jwt = new JwtService({ secret: 'segredo-de-teste' });
  const revogacao = { estaRevogado: vi.fn() };
  let metrics: MetricsService;
  let guard: AccessTokenGuard;
  let opcional: AccessTokenOpcionalGuard;

  const token = (payload: Record<string, unknown>, opcoes: { expiresIn?: number } = { expiresIn: 60 }) => jwt.signAsync(payload, opcoes);

  beforeEach(() => {
    revogacao.estaRevogado.mockReset().mockResolvedValue(false);
    metrics = new MetricsService();
    guard = new AccessTokenGuard(jwt, revogacao as never, metrics);
    opcional = new AccessTokenOpcionalGuard(jwt, revogacao as never, metrics);
  });

  describe('AccessTokenGuard', () => {
    it('token válido e não revogado grava conta e jti na requisição', async () => {
      const { request, ctx } = contexto(`Bearer ${await token({ sub: 'u1', jti: 'j1' })}`);
      expect(await guard.canActivate(ctx)).toBe(true);
      expect(request).toMatchObject({ contaId: 'u1', accessJti: 'j1' });
      expect(revogacao.estaRevogado).toHaveBeenCalledWith('j1');
    });

    it.each([
      ['sem cabeçalho', undefined],
      ['esquema diferente de Bearer', 'Basic abc'],
      ['Bearer vazio', 'Bearer '],
      ['assinatura inválida', 'Bearer abc.def.ghi'],
    ])('%s é 401 genérico', async (_nome, cabecalho) => {
      await expect(guard.canActivate(contexto(cabecalho).ctx)).rejects.toMatchObject({ status: 401, response: { message: 'Não foi possível entrar.' } });
    });

    it('token expirado é 401', async () => {
      const expirado = await token({ sub: 'u1', jti: 'j1', exp: Math.floor(Date.now() / 1000) - 10 }, {});
      await expect(guard.canActivate(contexto(`Bearer ${expirado}`).ctx)).rejects.toMatchObject({ status: 401 });
    });

    it.each([
      ['sem sub', { jti: 'j1' }],
      ['sem jti', { sub: 'u1' }],
    ])('token %s é 401 e não consulta a revogação', async (_nome, payload) => {
      await expect(guard.canActivate(contexto(`Bearer ${await token(payload)}`).ctx)).rejects.toMatchObject({ status: 401 });
      expect(revogacao.estaRevogado).not.toHaveBeenCalled();
    });

    it('jti revogado é 401 e conta a rejeição na métrica', async () => {
      revogacao.estaRevogado.mockResolvedValue(true);
      await expect(guard.canActivate(contexto(`Bearer ${await token({ sub: 'u1', jti: 'j1' })}`).ctx)).rejects.toMatchObject({ status: 401 });
      expect(await metrics.metricsText()).toContain('auth_revogacao_rejeicoes_total 1');
    });

    it('Redis fora do ar recusa o token (falha fechada)', async () => {
      revogacao.estaRevogado.mockRejectedValue(new Error('redis'));
      await expect(guard.canActivate(contexto(`Bearer ${await token({ sub: 'u1', jti: 'j1' })}`).ctx)).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('AccessTokenOpcionalGuard', () => {
    it.each([['sem cabeçalho', undefined], ['Bearer vazio', 'Bearer '], ['esquema Basic', 'Basic x']])('%s segue anônimo', async (_nome, cabecalho) => {
      const { request, ctx } = contexto(cabecalho);
      expect(await opcional.canActivate(ctx)).toBe(true);
      expect(request.contaId).toBeNull();
    });

    it('com token válido identifica a conta', async () => {
      const { request, ctx } = contexto(`Bearer ${await token({ sub: 'u1', jti: 'j1' })}`);
      await opcional.canActivate(ctx);
      expect(request.contaId).toBe('u1');
    });

    it('token inválido continua sendo 401 (não vira anônimo)', async () => {
      await expect(opcional.canActivate(contexto('Bearer lixo').ctx)).rejects.toMatchObject({ status: 401 });
    });
  });
});
