import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashOpaco } from '../sessao-de-acesso';
import { EmitirHandoffUseCase, TrocarHandoffUseCase } from './handoff.use-case';

const AGORA = new Date('2026-12-01T12:00:00Z');

describe('handoff de sessão', () => {
  const repo = { ttlSegundos: vi.fn(), salvar: vi.fn(), buscarPorHash: vi.fn(), marcarUsado: vi.fn() };
  const relogio = { agora: () => AGORA };

  beforeEach(() => {
    for (const mock of Object.values(repo)) mock.mockReset();
    repo.salvar.mockResolvedValue(undefined);
    repo.marcarUsado.mockResolvedValue(undefined);
  });

  describe('EmitirHandoffUseCase', () => {
    const emitir = () => new EmitirHandoffUseCase(repo as never, relogio, { handoffTtlSegundos: 60 } as never);

    it('grava só o hash do código, com o TTL configurado no banco quando existe', async () => {
      repo.ttlSegundos.mockResolvedValue(120);
      const { codigo } = await emitir().executar('c1');
      expect(codigo).toMatch(/^[\w-]{43}$/);
      expect(repo.salvar).toHaveBeenCalledWith({
        id: expect.any(String),
        contaId: 'c1',
        hashCodigo: hashOpaco(codigo),
        expiraEm: new Date(AGORA.getTime() + 120_000),
        usadoEm: null,
      });
    });

    it('sem TTL no banco usa o da configuração e gera códigos diferentes', async () => {
      repo.ttlSegundos.mockResolvedValue(null);
      const a = await emitir().executar('c1');
      const b = await emitir().executar('c1');
      expect(a.codigo).not.toBe(b.codigo);
      expect(repo.salvar).toHaveBeenLastCalledWith(expect.objectContaining({ expiraEm: new Date(AGORA.getTime() + 60_000) }));
    });
  });

  describe('TrocarHandoffUseCase', () => {
    const sessao = { emitir: vi.fn() };
    const trocar = () => new TrocarHandoffUseCase(repo as never, relogio, sessao as never);
    const gravado = (extra: Record<string, unknown> = {}) => ({ id: 'h1', contaId: 'c1', hashCodigo: 'x', expiraEm: new Date(AGORA.getTime() + 1000), usadoEm: null, ...extra });

    beforeEach(() => sessao.emitir.mockReset().mockResolvedValue({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 900 }));

    it('código válido é marcado como usado e vira par de tokens com "manter conectado"', async () => {
      repo.buscarPorHash.mockResolvedValue(gravado());
      expect(await trocar().executar('abc')).toEqual({ tipo: 'ok', tokens: { accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 900 } });
      expect(repo.buscarPorHash).toHaveBeenCalledWith(hashOpaco('abc'));
      expect(repo.marcarUsado).toHaveBeenCalledWith('h1', AGORA);
      expect(sessao.emitir).toHaveBeenCalledWith('c1', true);
    });

    it.each([
      ['inexistente', null],
      ['já usado', gravado({ usadoEm: new Date(AGORA.getTime() - 1) })],
      ['expirado', gravado({ expiraEm: AGORA })],
    ])('código %s é recusado sem emitir sessão', async (_nome, linha) => {
      repo.buscarPorHash.mockResolvedValue(linha);
      expect(await trocar().executar('abc')).toEqual({ tipo: 'recusado' });
      expect(repo.marcarUsado).not.toHaveBeenCalled();
      expect(sessao.emitir).not.toHaveBeenCalled();
    });
  });
});
