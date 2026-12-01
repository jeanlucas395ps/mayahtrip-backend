import { describe, expect, it } from 'vitest';
import { Email } from '../value-objects/email.vo';
import { CodigoVerificacao } from '../value-objects/codigo-verificacao.vo';
import { Conta } from './conta.entity';

describe('Conta', () => {
  const email = new Email('pessoa@exemplo.com');
  const agora = new Date('2026-11-16T15:00:00.000Z');
  const codigo = CodigoVerificacao.gerar(agora, 10);

  it('nasce em estado pendente, nunca confirmada diretamente', () => {
    const conta = Conta.criarPendente({
      id: 'id-1',
      nome: 'Jean Lucas',
      email,
      username: 'jean.lucas',
      hashSenha: 'hash-opaco',
      codigoVerificacao: codigo,
      criadaEm: agora,
    });

    expect(conta.estado).toBe('pendente');
  });

  it('confirma na quinta tentativa certa e bloqueia sem olhar o código depois de cinco erros', () => {
    const agora = new Date('2026-11-16T15:00:00.000Z');
    const codigo = CodigoVerificacao.reconstituir('1234', agora, 10);
    const conta = Conta.criarPendente({
      id: 'id-1',
      nome: 'Jean Lucas',
      email,
      username: 'jean.lucas',
      hashSenha: 'hash-opaco',
      codigoVerificacao: codigo,
      criadaEm: agora,
    });

    expect(conta.tentarConfirmar('1234', new Date('2026-11-16T15:09:59.000Z'))).toBe('confirmada');

    const bloqueada = Conta.criarPendente({
      id: 'id-2',
      nome: 'Jean Lucas',
      email,
      username: 'jean.lucas',
      hashSenha: 'hash-opaco',
      codigoVerificacao: codigo,
      criadaEm: agora,
    });
    for (let i = 0; i < 5; i += 1) {
      expect(bloqueada.tentarConfirmar('0000', agora)).toBe('incorreto');
    }
    expect(bloqueada.tentarConfirmar('1234', agora)).toBe('bloqueada');
    expect(bloqueada.estado).toBe('pendente');
  });

  it('reenvio antes de 30 s é recusado e no instante dos 30 s gera outro código', () => {
    const agora = new Date('2026-11-16T15:00:00.000Z');
    const conta = Conta.criarPendente({
      id: 'id-1',
      nome: 'Jean Lucas',
      email,
      username: 'jean.lucas',
      hashSenha: 'hash-opaco',
      codigoVerificacao: CodigoVerificacao.reconstituir('1234', agora, 10),
      criadaEm: agora,
    });
    const cedo = new Date(agora.getTime() + 29_000);
    const noLimite = new Date(agora.getTime() + 30_000);
    const novo = CodigoVerificacao.reconstituir('9999', noLimite, 10);

    expect(conta.tentarReenviar(novo, cedo)).toBe('cedo');
    expect(conta.tentarReenviar(novo, noLimite)).toBe('reenviado');
    expect(conta.tentativasCodigo).toBe(0);
    expect(conta.codigoVerificacao?.valor).toBe('9999');
  });

  it('nunca expõe o hash da senha em string ou JSON', () => {
    const conta = Conta.criarPendente({
      id: 'id-1',
      nome: 'Jean Lucas',
      email,
      username: 'jean.lucas',
      hashSenha: 'hash-opaco-bem-secreto',
      codigoVerificacao: codigo,
      criadaEm: agora,
    });

    expect(JSON.stringify(conta)).not.toContain('hash-opaco-bem-secreto');
  });
});

describe('Conta — estados e vínculos', () => {
  const email = new Email('pessoa@exemplo.com');
  const t0 = new Date('2026-11-16T15:00:00.000Z');
  const pendente = () =>
    Conta.criarPendente({ id: 'c1', nome: 'Jean', email, username: 'jean', hashSenha: 'h', codigoVerificacao: CodigoVerificacao.reconstituir('1234', t0, 10), criadaEm: t0 });

  it('reenviar o cadastro de uma conta pendente atualiza nome, usuário e senha', () => {
    const conta = pendente();
    conta.atualizarCadastroPendente({ nome: 'Jean Lucas', username: 'jeanlucas', hashSenha: '$argon2id$novo' });
    expect(conta).toMatchObject({ nome: 'Jean Lucas', username: 'jeanlucas', temSenha: true });
  });

  it('conta já confirmada ignora a atualização de cadastro pendente', () => {
    const conta = pendente();
    conta.confirmarPorGoogle('g-1');
    conta.atualizarCadastroPendente({ nome: 'Outro', username: 'outro', hashSenha: 'x' });
    expect(conta).toMatchObject({ nome: 'Jean', username: 'jean' });
  });

  it('o primeiro Google ID vinculado permanece; confirmar por Google confirma a conta', () => {
    const conta = pendente();
    conta.vincularGoogle('g-1');
    conta.vincularGoogle('g-2');
    expect(conta.googleSub).toBe('g-1');
    conta.confirmarPorGoogle('g-3');
    expect(conta).toMatchObject({ estado: 'confirmada', googleSub: 'g-1' });
  });

  it('conta confirmada não aceita nova confirmação nem reenvio de código', () => {
    const conta = pendente();
    conta.confirmarPorGoogle('g-1');
    expect(conta.tentarConfirmar('1234', t0)).toBe('bloqueada');
    expect(conta.tentarReenviar(CodigoVerificacao.gerar(t0, 10), new Date(t0.getTime() + 3_600_000))).toBe('cedo');
  });

  it('conta Google nunca teve código, então o reenvio também é "cedo"', () => {
    const conta = Conta.criarPorGoogle({ id: 'g', nome: 'G', email, criadaEm: t0, googleSub: 'g-1' });
    expect(conta.tentarReenviar(CodigoVerificacao.gerar(t0, 10), new Date(t0.getTime() + 3_600_000))).toBe('cedo');
  });
});
