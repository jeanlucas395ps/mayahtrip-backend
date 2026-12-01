import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Conta } from '../../domain/entities/conta.entity';
import { RecuperacaoDeSenha } from '../../domain/entities/recuperacao-de-senha';
import { CodigoVerificacao } from '../../domain/value-objects/codigo-verificacao.vo';
import { Email } from '../../domain/value-objects/email.vo';
import {
  ConferirCodigoDeSenhaUseCase,
  PedirCodigoDeSenhaUseCase,
  RedefinirSenhaUseCase,
} from './recuperar-senha.use-case';

const AGORA = new Date('2026-11-16T15:00:00.000Z');

function conta(estado: 'pendente' | 'confirmada' = 'confirmada') {
  return Conta.reconstituir({
    id: 'c1', nome: 'Ana', email: new Email('ana@exemplo.com'), username: 'ana', hashSenha: 'x',
    codigoVerificacao: null, estado, criadaEm: AGORA, tentativasCodigo: 0, googleSub: null, origem: 'senha',
  });
}

function recuperacao(codigo: string, geradoEm: Date, tentativas = 0) {
  return RecuperacaoDeSenha.reconstituir('r1', CodigoVerificacao.reconstituir(codigo, geradoEm, 10), tentativas);
}

describe('recuperação de senha', () => {
  const contas = { buscarPorEmail: vi.fn() };
  const codigos = { buscarAberta: vi.fn(), abrir: vi.fn(), gravarTentativa: vi.fn(), concluir: vi.fn() };
  const remetente = { enviarCodigoDeVerificacao: vi.fn() };
  const relogio = { agora: vi.fn() };
  const hash = { gerar: vi.fn() };
  const sessao = { encerrarTodas: vi.fn() };

  beforeEach(() => {
    for (const m of [...Object.values(contas), ...Object.values(codigos), ...Object.values(remetente), ...Object.values(hash), ...Object.values(sessao)]) m.mockReset();
    relogio.agora.mockReturnValue(AGORA);
    codigos.buscarAberta.mockResolvedValue(null);
    remetente.enviarCodigoDeVerificacao.mockResolvedValue({ entregue: true, codigoDev: '1234' });
    hash.gerar.mockResolvedValue('$argon2-novo');
  });

  describe('PedirCodigoDeSenhaUseCase', () => {
    const uc = () => new PedirCodigoDeSenhaUseCase(contas as never, codigos as never, remetente as never, relogio, 10);

    it('responde "enviado" sem revelar se a conta existe', async () => {
      contas.buscarPorEmail.mockResolvedValueOnce(null);
      expect(await uc().executar('x@exemplo.com', 'pt-BR')).toEqual({ tipo: 'enviado' });
      contas.buscarPorEmail.mockResolvedValueOnce(conta('pendente'));
      expect(await uc().executar('x@exemplo.com', 'pt-BR')).toEqual({ tipo: 'enviado' });
      expect(remetente.enviarCodigoDeVerificacao).not.toHaveBeenCalled();
    });

    it('abre o código e envia por e-mail', async () => {
      contas.buscarPorEmail.mockResolvedValue(conta());
      expect(await uc().executar('ana@exemplo.com', 'en')).toEqual({ tipo: 'enviado', codigoDev: '1234' });
      expect(codigos.abrir).toHaveBeenCalledWith('c1', expect.any(RecuperacaoDeSenha));
      expect(remetente.enviarCodigoDeVerificacao).toHaveBeenCalledWith(expect.objectContaining({ paraEmail: 'ana@exemplo.com', proposito: 'recuperacao' }));
    });

    it('respeita o intervalo de reenvio: silencioso no pedido, "cedo" no reenvio', async () => {
      contas.buscarPorEmail.mockResolvedValue(conta());
      codigos.buscarAberta.mockResolvedValue(recuperacao('1111', new Date(AGORA.getTime() - 5_000)));
      expect(await uc().executar('ana@exemplo.com', 'pt-BR')).toEqual({ tipo: 'enviado' });
      expect(await uc().reenviar('ana@exemplo.com', 'pt-BR')).toEqual({ tipo: 'cedo' });
      expect(codigos.abrir).not.toHaveBeenCalled();
      codigos.buscarAberta.mockResolvedValue(recuperacao('1111', new Date(AGORA.getTime() - 60_000)));
      expect(await uc().reenviar('ana@exemplo.com', 'pt-BR')).toMatchObject({ tipo: 'enviado' });
    });
  });

  describe('ConferirCodigoDeSenhaUseCase', () => {
    const uc = () => new ConferirCodigoDeSenhaUseCase(contas as never, codigos as never, relogio);

    it('trata conta ou código inexistentes como incorreto', async () => {
      contas.buscarPorEmail.mockResolvedValueOnce(null);
      expect(await uc().executar('x@exemplo.com', '1')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
      contas.buscarPorEmail.mockResolvedValueOnce(conta('pendente'));
      expect(await uc().executar('x@exemplo.com', '1')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
      contas.buscarPorEmail.mockResolvedValue(conta());
      expect(await uc().executar('x@exemplo.com', '1')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
    });

    it('aceita o código certo, conta erro e bloqueia no limite', async () => {
      contas.buscarPorEmail.mockResolvedValue(conta());
      codigos.buscarAberta.mockResolvedValueOnce(recuperacao('1234', AGORA));
      expect(await uc().executar('ana@exemplo.com', '1234')).toEqual({ tipo: 'aceito' });
      codigos.buscarAberta.mockResolvedValueOnce(recuperacao('1234', AGORA, 1));
      expect(await uc().executar('ana@exemplo.com', '0000')).toEqual({ tipo: 'incorreto', tentativasRestantes: 3 });
      expect(codigos.gravarTentativa).toHaveBeenCalledOnce();
      codigos.buscarAberta.mockResolvedValueOnce(recuperacao('1234', AGORA, 4));
      expect(await uc().executar('ana@exemplo.com', '0000')).toEqual({ tipo: 'bloqueada' });
      codigos.buscarAberta.mockResolvedValueOnce(recuperacao('1234', AGORA, 5));
      expect(await uc().executar('ana@exemplo.com', '1234')).toEqual({ tipo: 'bloqueada' });
    });
  });

  describe('RedefinirSenhaUseCase', () => {
    const uc = () => new RedefinirSenhaUseCase(contas as never, codigos as never, hash as never, relogio, sessao as never);

    it('recusa senha curta antes de olhar o código', async () => {
      expect(await uc().executar('ana@exemplo.com', '1234', 'curta')).toEqual({ tipo: 'senha_curta' });
      expect(contas.buscarPorEmail).not.toHaveBeenCalled();
    });

    it('repassa código incorreto ou bloqueado', async () => {
      contas.buscarPorEmail.mockResolvedValue(conta());
      codigos.buscarAberta.mockResolvedValue(recuperacao('1234', AGORA));
      expect(await uc().executar('ana@exemplo.com', '9999', 'umaSenhaForte123')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
      expect(hash.gerar).not.toHaveBeenCalled();
    });

    it('troca a senha e encerra todas as sessões', async () => {
      contas.buscarPorEmail.mockResolvedValue(conta());
      codigos.buscarAberta.mockResolvedValue(recuperacao('1234', AGORA));
      codigos.concluir.mockResolvedValue(true);
      expect(await uc().executar('ana@exemplo.com', '1234', 'umaSenhaForte123')).toEqual({ tipo: 'alterada' });
      expect(sessao.encerrarTodas).toHaveBeenCalledWith('c1');
    });

    it('trata perda de corrida na gravação como código incorreto', async () => {
      contas.buscarPorEmail.mockResolvedValue(conta());
      codigos.buscarAberta.mockResolvedValue(recuperacao('1234', AGORA));
      codigos.concluir.mockResolvedValue(false);
      expect(await uc().executar('ana@exemplo.com', '1234', 'umaSenhaForte123')).toEqual({ tipo: 'incorreto', tentativasRestantes: 4 });
      expect(sessao.encerrarTodas).not.toHaveBeenCalled();
    });
  });
});
