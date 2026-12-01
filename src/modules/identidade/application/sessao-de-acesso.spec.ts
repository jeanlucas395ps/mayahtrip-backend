import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SessaoDeAcesso, hashOpaco } from './sessao-de-acesso';

const AGORA = new Date('2026-11-16T15:00:00.000Z');
const config = { jwtAccessTtlSeconds: 900, refreshTtlComManterConectadoSegundos: 1000, refreshTtlSemManterConectadoSegundos: 100 };
const sessaoGravada = (extra: Record<string, unknown> = {}) => ({
  id: 's1', contaId: 'c1', familiaId: 'f1', hashRefresh: 'h', accessJti: 'j', manterConectado: true,
  expiraEm: new Date(AGORA.getTime() + 60_000), consumidaEm: null, revogada: false, ...extra,
});

describe('SessaoDeAcesso', () => {
  const sessoes = { diasDeSessao: vi.fn(), salvar: vi.fn(), buscarPorHashRefresh: vi.fn(), revogarFamilia: vi.fn(), revogarDoUsuario: vi.fn(), marcarConsumida: vi.fn() };
  const revogacao = { lembrarJti: vi.fn(), jtisDaFamilia: vi.fn(), revogar: vi.fn() };
  const jwt = new JwtService({ secret: 'segredo-de-teste' });
  let sessao: SessaoDeAcesso;

  beforeEach(() => {
    for (const m of [...Object.values(sessoes), ...Object.values(revogacao)]) m.mockReset();
    sessoes.diasDeSessao.mockResolvedValue(null);
    revogacao.lembrarJti.mockResolvedValue(undefined);
    revogacao.jtisDaFamilia.mockResolvedValue([]);
    revogacao.revogar.mockResolvedValue(undefined);
    sessao = new SessaoDeAcesso(sessoes as never, revogacao as never, { agora: () => AGORA }, jwt, config as never);
  });

  it('hash opaco é sha256 hex', () => {
    expect(hashOpaco('a')).toMatch(/^[0-9a-f]{64}$/);
  });

  describe('emitir', () => {
    it('usa o TTL de config conforme manter conectado', async () => {
      const r = await sessao.emitir('c1', true);
      expect(r.expiraEmSegundos).toBe(900);
      expect(sessoes.salvar).toHaveBeenLastCalledWith(expect.objectContaining({ expiraEm: new Date(AGORA.getTime() + 1_000_000), hashRefresh: hashOpaco(r.refreshToken) }));
      await sessao.emitir('c1', false, 'fam');
      expect(sessoes.salvar).toHaveBeenLastCalledWith(expect.objectContaining({ familiaId: 'fam', expiraEm: new Date(AGORA.getTime() + 100_000) }));
      expect((await jwt.verifyAsync(r.accessToken)).sub).toBe('c1');
    });

    it('usa os dias configurados no banco e ignora falha da lista de revogação', async () => {
      sessoes.diasDeSessao.mockResolvedValue(2);
      revogacao.lembrarJti.mockRejectedValue(new Error('redis'));
      await sessao.emitir('c1', false);
      expect(sessoes.salvar).toHaveBeenCalledWith(expect.objectContaining({ expiraEm: new Date(AGORA.getTime() + 2 * 86_400_000) }));
    });
  });

  describe('encerrarLocal', () => {
    it('recusa sessão ausente, de outra conta, revogada ou consumida', async () => {
      sessoes.buscarPorHashRefresh.mockResolvedValueOnce(null);
      expect(await sessao.encerrarLocal('c1', 'r', 'j')).toBe(false);
      for (const extra of [{ contaId: 'outro' }, { revogada: true }, { consumidaEm: AGORA }]) {
        sessoes.buscarPorHashRefresh.mockResolvedValueOnce(sessaoGravada(extra));
        expect(await sessao.encerrarLocal('c1', 'r', 'j')).toBe(false);
      }
    });

    it('recusa jti fora da família e aceita quando está nela ou o índice falha', async () => {
      sessoes.buscarPorHashRefresh.mockResolvedValue(sessaoGravada());
      revogacao.jtisDaFamilia.mockResolvedValueOnce(['outro']);
      expect(await sessao.encerrarLocal('c1', 'r', 'j')).toBe(false);
      revogacao.jtisDaFamilia.mockResolvedValueOnce(['j']);
      expect(await sessao.encerrarLocal('c1', 'r', 'j')).toBe(true);
      expect(sessoes.revogarFamilia).toHaveBeenCalledWith('f1');
      expect(revogacao.revogar).toHaveBeenCalledWith('j', 900);
      revogacao.jtisDaFamilia.mockRejectedValue(new Error('redis'));
      expect(await sessao.encerrarLocal('c1', 'r', 'j')).toBe(true);
    });
  });

  it('encerrarTodas revoga todos os jtis das famílias', async () => {
    sessoes.revogarDoUsuario.mockResolvedValue(['f1', 'f2']);
    revogacao.jtisDaFamilia.mockResolvedValueOnce(['a', 'b']).mockRejectedValueOnce(new Error('x'));
    await sessao.encerrarTodas('c1');
    expect(revogacao.revogar).toHaveBeenCalledTimes(2);
  });

  describe('renovar', () => {
    it('recusa refresh desconhecido', async () => {
      sessoes.buscarPorHashRefresh.mockResolvedValue(null);
      expect(await sessao.renovar('r')).toEqual({ tipo: 'recusado' });
    });

    it('reuso de refresh consumido ou revogado derruba a família; expirado só recusa', async () => {
      revogacao.jtisDaFamilia.mockResolvedValue(['j1']);
      sessoes.buscarPorHashRefresh.mockResolvedValueOnce(sessaoGravada({ consumidaEm: AGORA }));
      expect(await sessao.renovar('r')).toEqual({ tipo: 'recusado' });
      expect(sessoes.revogarFamilia).toHaveBeenCalledWith('f1');
      expect(revogacao.revogar).toHaveBeenCalledWith('j1', 900);
      sessoes.buscarPorHashRefresh.mockResolvedValueOnce(sessaoGravada({ revogada: true }));
      expect(await sessao.renovar('r')).toEqual({ tipo: 'recusado' });
      sessoes.revogarFamilia.mockClear();
      sessoes.buscarPorHashRefresh.mockResolvedValueOnce(sessaoGravada({ expiraEm: AGORA }));
      expect(await sessao.renovar('r')).toEqual({ tipo: 'recusado' });
      expect(sessoes.revogarFamilia).not.toHaveBeenCalled();
    });

    it('rotaciona o refresh na mesma família', async () => {
      sessoes.buscarPorHashRefresh.mockResolvedValue(sessaoGravada());
      const r = await sessao.renovar('r');
      expect(r.tipo).toBe('renovado');
      expect(sessoes.marcarConsumida).toHaveBeenCalledWith('s1', AGORA);
      expect(sessoes.salvar).toHaveBeenCalledWith(expect.objectContaining({ familiaId: 'f1', contaId: 'c1' }));
    });
  });
});
