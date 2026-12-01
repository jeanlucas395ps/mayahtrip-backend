import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Conta } from '../../domain/entities/conta.entity';
import { CodigoVerificacao } from '../../domain/value-objects/codigo-verificacao.vo';
import { Email } from '../../domain/value-objects/email.vo';
import { ConfirmarContaUseCase, ReenviarCodigoUseCase, contaPendente } from './confirmar-conta.use-case';

const AGORA = new Date('2026-11-16T15:00:00.000Z');
const pendente = (geradoEm = AGORA, tentativas = 0, estado: 'pendente' | 'confirmada' = 'pendente') =>
  Conta.reconstituir({
    id: 'c1', nome: 'Ana', email: new Email('ana@exemplo.com'), username: 'ana', hashSenha: 'h',
    codigoVerificacao: CodigoVerificacao.reconstituir('1234', geradoEm, 10), estado, criadaEm: AGORA, tentativasCodigo: tentativas, googleSub: null, origem: 'senha',
  });

describe('confirmar conta', () => {
  const repositorio = { buscarPorEmail: vi.fn(), salvar: vi.fn() };
  const remetente = { enviarCodigoDeVerificacao: vi.fn() };
  const relogio = { agora: () => AGORA };

  beforeEach(() => {
    for (const m of [...Object.values(repositorio), remetente.enviarCodigoDeVerificacao]) m.mockReset();
    remetente.enviarCodigoDeVerificacao.mockResolvedValue({ entregue: true, codigoDev: '9999' });
  });

  describe('ConfirmarContaUseCase', () => {
    const uc = () => new ConfirmarContaUseCase(repositorio as never, relogio);

    it('trata conta inexistente ou já confirmada como código incorreto', async () => {
      repositorio.buscarPorEmail.mockResolvedValueOnce(null);
      expect(await uc().executar('a@b.co', '1')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
      repositorio.buscarPorEmail.mockResolvedValueOnce(pendente(AGORA, 0, 'confirmada'));
      expect(await uc().executar('a@b.co', '1')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
    });

    it('confirma com o código certo, conta erros e bloqueia no limite', async () => {
      repositorio.buscarPorEmail.mockResolvedValueOnce(pendente());
      expect(await uc().executar('a@b.co', '1234')).toEqual({ tipo: 'confirmada', userId: 'c1', email: 'ana@exemplo.com' });
      repositorio.buscarPorEmail.mockResolvedValueOnce(pendente(AGORA, 2));
      expect(await uc().executar('a@b.co', '0000')).toEqual({ tipo: 'incorreto', tentativasRestantes: 2 });
      expect(repositorio.salvar).toHaveBeenCalledTimes(2);
      repositorio.buscarPorEmail.mockResolvedValueOnce(pendente(AGORA, 5));
      expect(await uc().executar('a@b.co', '1234')).toEqual({ tipo: 'bloqueada' });
      expect(repositorio.salvar).toHaveBeenCalledTimes(2);
    });
  });

  describe('ReenviarCodigoUseCase', () => {
    const uc = () => new ReenviarCodigoUseCase(repositorio as never, remetente as never, relogio, 10);
    const antigo = new Date(AGORA.getTime() - 60_000);

    it('responde "enviado" sem revelar se a conta existe', async () => {
      repositorio.buscarPorEmail.mockResolvedValueOnce(null);
      expect(await uc().executar('a@b.co', 'pt-BR')).toEqual({ tipo: 'enviado' });
      repositorio.buscarPorEmail.mockResolvedValueOnce(pendente(antigo, 0, 'confirmada'));
      expect(await uc().executar('a@b.co', 'pt-BR')).toEqual({ tipo: 'enviado' });
      expect(remetente.enviarCodigoDeVerificacao).not.toHaveBeenCalled();
    });

    it('recusa reenvio cedo demais', async () => {
      repositorio.buscarPorEmail.mockResolvedValue(pendente(new Date(AGORA.getTime() - 5_000)));
      expect(await uc().executar('a@b.co', 'pt-BR')).toEqual({ tipo: 'cedo' });
      expect(repositorio.salvar).not.toHaveBeenCalled();
    });

    it('gera novo código, salva e envia', async () => {
      repositorio.buscarPorEmail.mockResolvedValue(pendente(antigo, 3));
      expect(await uc().executar('a@b.co', 'en')).toEqual({ tipo: 'enviado', codigoDev: '9999' });
      expect(repositorio.salvar).toHaveBeenCalledOnce();
      expect(remetente.enviarCodigoDeVerificacao).toHaveBeenCalledWith(expect.objectContaining({ paraEmail: 'ana@exemplo.com', nome: 'Ana' }));
    });
  });

  it('contaPendente identifica só contas pendentes', () => {
    expect(contaPendente(null)).toBe(false);
    expect(contaPendente(pendente())).toBe(true);
    expect(contaPendente(pendente(AGORA, 0, 'confirmada'))).toBe(false);
  });
});
