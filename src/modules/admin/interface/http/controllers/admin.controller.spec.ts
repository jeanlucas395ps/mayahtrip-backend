import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { AdministradorAusenteError, AdministradorUnicoError, AdministradoresUseCase, EmailDeAdministradorEmUsoError } from '../../../application/administradores.use-case';
import { PlanosUseCase } from '../../../application/planos.use-case';
import { SessaoAdminUseCase } from '../../../application/sessao-admin.use-case';
import { FiltroInvalidoError, UsuarioAusenteError, UsuarioExcluidoError, UsuariosUseCase } from '../../../application/usuarios.use-case';
import { AdminGuard } from '../guards/admin.guard';
import { AdminController } from './admin.controller';

const plano = (extra: Record<string, unknown> = {}) => ({
  id: 'pl1', code: 'pro', name: 'Pro', isFree: false, isActive: true,
  preco: { currency: 'BRL', amount: 29.9, billingPeriod: 'monthly' }, ...extra,
});
const corpoPlano = { code: '  PRO ', name: ' Pro ', description: '  ', isFree: false, currency: 'brl', billingPeriod: 'monthly', amount: 29.9, features: [{ key: ' maya ', value: 'ilimitada' }] };
const adm = (extra: Record<string, unknown> = {}) => ({ id: 'a1', name: 'Ana', email: 'ana@x.com', isActive: true, ...extra });

describe('AdminController (HTTP)', () => {
  const planos = { listar: vi.fn(), criar: vi.fn(), editar: vi.fn(), ativar: vi.fn(), desativar: vi.fn() };
  const sessoes = { entrar: vi.fn(), sair: vi.fn(), auditar: vi.fn() };
  const administradores = { listar: vi.fn(), criar: vi.fn(), editar: vi.fn(), definirAtivo: vi.fn(), excluir: vi.fn() };
  const usuarios = { listar: vi.fn(), porId: vi.fn(), definirAtivo: vi.fn(), excluir: vi.fn(), restaurar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(planos), ...Object.values(sessoes), ...Object.values(administradores), ...Object.values(usuarios)]) mock.mockReset();
    sessoes.auditar.mockResolvedValue(undefined);
    app = await montarApp({
      controllers: [AdminController],
      providers: [
        { provide: PlanosUseCase, useValue: planos },
        { provide: SessaoAdminUseCase, useValue: sessoes },
        { provide: AdministradoresUseCase, useValue: administradores },
        { provide: UsuariosUseCase, useValue: usuarios },
      ],
      guards: [AdminGuard],
    });
  });
  afterEach(() => app.close());

  const auditoria = (parcial: Record<string, unknown>) =>
    expect(sessoes.auditar).toHaveBeenCalledWith(expect.objectContaining({ adminId: ADMIN_DE_TESTE, ...parcial }));

  describe('sessão', () => {
    it('entra devolvendo o token e repassando o IP sem o prefixo IPv4-mapeado', async () => {
      sessoes.entrar.mockResolvedValue('tok');
      const res = await http().post('/v1/admin/sign-in').send({ email: 'a@x.com', senha: 'senha-longa' });
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ accessToken: 'tok' });
      expect(sessoes.entrar).toHaveBeenCalledWith('a@x.com', 'senha-longa', expect.stringMatching(/^(127\.0\.0\.1|::1)$/));
    });

    it('credencial recusada é 401 genérico e senha curta nem chega ao use case', async () => {
      sessoes.entrar.mockResolvedValue(null);
      const res = await http().post('/v1/admin/sign-in').send({ email: 'a@x.com', senha: 'senha-longa' });
      expect([res.status, res.body.message]).toEqual([401, 'Não foi possível entrar.']);
      sessoes.entrar.mockClear();
      expect((await http().post('/v1/admin/sign-in').send({ email: 'a@x.com', senha: '123' })).status).toBe(400);
      expect(sessoes.entrar).not.toHaveBeenCalled();
    });

    it('sai com 204 usando o token do cabeçalho; sessão que não existe mais é 401', async () => {
      sessoes.sair.mockResolvedValueOnce(true);
      expect((await http().post('/v1/admin/logout').set('Authorization', 'Bearer abc')).status).toBe(204);
      expect(sessoes.sair).toHaveBeenCalledWith('abc', expect.any(String), ADMIN_DE_TESTE);
      sessoes.sair.mockResolvedValueOnce(false);
      expect((await http().post('/v1/admin/logout').set('Authorization', 'Bearer abc')).status).toBe(401);
    });
  });

  describe('planos', () => {
    it('lista', async () => {
      planos.listar.mockResolvedValue([plano()]);
      expect((await http().get('/v1/admin/plans')).body).toEqual([plano()]);
    });

    it('cria normalizando código, nome, moeda e descrição; audita sem dados antigos', async () => {
      planos.criar.mockResolvedValue({ tipo: 'criado', plano: plano() });
      const res = await http().post('/v1/admin/plans').send(corpoPlano);
      expect(res.status).toBe(201);
      expect(planos.criar).toHaveBeenCalledWith({
        code: 'pro', name: 'Pro', description: null, isFree: false, currency: 'BRL', billingPeriod: 'monthly', amount: 29.9, durationDays: null,
        features: [{ key: 'maya', value: 'ilimitada' }],
      });
      auditoria({ action: 'plan.create', entityType: 'plan', entityId: 'pl1', oldValues: null, newValues: { code: 'pro', name: 'Pro', isFree: false, isActive: true, preco: { currency: 'BRL', amount: 29.9, billingPeriod: 'monthly' } } });
    });

    it('plano grátis sem preço entra com campos de preço nulos', async () => {
      planos.criar.mockResolvedValue({ tipo: 'criado', plano: plano({ isFree: true, preco: null }) });
      await http().post('/v1/admin/plans').send({ code: 'free', name: 'Free', isFree: true, features: [] });
      expect(planos.criar).toHaveBeenCalledWith(expect.objectContaining({ currency: null, billingPeriod: null, amount: null, durationDays: null }));
      auditoria({ newValues: expect.objectContaining({ preco: null }) });
    });

    it('código repetido é 409 e não audita', async () => {
      planos.criar.mockResolvedValue({ tipo: 'codigo_repetido' });
      const res = await http().post('/v1/admin/plans').send(corpoPlano);
      expect([res.status, res.body.message]).toEqual([409, 'Já existe um plano com esse código.']);
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });

    it.each([
      ['sem features', { ...corpoPlano, features: undefined }],
      ['moeda com mais de 3 letras', { ...corpoPlano, currency: 'BRLL' }],
      ['ciclo desconhecido', { ...corpoPlano, billingPeriod: 'weekly' }],
      ['valor negativo', { ...corpoPlano, amount: -1 }],
      ['campo desconhecido', { ...corpoPlano, extra: 1 }],
    ])('recusa plano %s', async (_nome, corpo) => {
      expect((await http().post('/v1/admin/plans').send(corpo)).status).toBe(400);
      expect(planos.criar).not.toHaveBeenCalled();
    });

    it('edita auditando antes e depois', async () => {
      planos.editar.mockResolvedValue({ tipo: 'editado', plano: plano({ name: 'Pro+' }), anterior: plano() });
      const res = await http().patch('/v1/admin/plans/pl1').send(corpoPlano);
      expect(res.body.name).toBe('Pro+');
      auditoria({ action: 'plan.update', oldValues: expect.objectContaining({ name: 'Pro' }), newValues: expect.objectContaining({ name: 'Pro+' }) });
    });

    it.each([
      ['editar', (h: () => request.Agent) => h().patch('/v1/admin/plans/x').send(corpoPlano), 'editar'],
      ['ativar', (h: () => request.Agent) => h().post('/v1/admin/plans/x/activate'), 'ativar'],
      ['desativar', (h: () => request.Agent) => h().post('/v1/admin/plans/x/deactivate'), 'desativar'],
    ])('%s: plano inexistente é 404 e plano recusado é 409 com o motivo, sem auditar', async (_nome, chamar, metodo) => {
      const mock = (planos as Record<string, ReturnType<typeof vi.fn>>)[metodo];
      mock.mockResolvedValueOnce({ tipo: 'nao_encontrado' });
      const ausente = await chamar(() => request.agent(app.getHttpServer()));
      expect([ausente.status, ausente.body.message]).toEqual([404, 'Plano não encontrado.']);
      mock.mockResolvedValueOnce({ tipo: 'recusado', motivo: 'free_imutavel' });
      const free = await chamar(() => request.agent(app.getHttpServer()));
      expect([free.status, free.body.message]).toEqual([409, 'O plano Free não pode ser desativado nem deixar de ser gratuito.']);
      mock.mockResolvedValueOnce({ tipo: 'recusado', motivo: 'sem_preco' });
      expect((await chamar(() => request.agent(app.getHttpServer()))).body.message).toBe('Plano sem preço não pode ser ativado.');
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });

    it('ativa e desativa auditando o estado anterior', async () => {
      planos.ativar.mockResolvedValue({ tipo: 'ok', isActiveAntes: false });
      expect((await http().post('/v1/admin/plans/pl1/activate')).body).toEqual({ mensagem: 'Plano ativado.' });
      auditoria({ action: 'plan.activate', entityId: 'pl1', oldValues: { isActive: false }, newValues: { isActive: true } });
      planos.desativar.mockResolvedValue({ tipo: 'ok', isActiveAntes: true });
      const res = await http().post('/v1/admin/plans/pl1/deactivate');
      expect(res.body.mensagem).toContain('Quem já assinou permanece até o fim do ciclo.');
      auditoria({ action: 'plan.deactivate', oldValues: { isActive: true }, newValues: { isActive: false } });
    });
  });

  describe('administradores', () => {
    it('lista, cria e audita sem expor senha', async () => {
      administradores.listar.mockResolvedValue([adm()]);
      expect((await http().get('/v1/admin/administrators')).body).toEqual([adm()]);
      administradores.criar.mockResolvedValue(adm());
      const res = await http().post('/v1/admin/administrators').send({ nome: 'Ana', email: 'ana@x.com', senha: 'senha-segura' });
      expect(res.status).toBe(201);
      auditoria({ action: 'admin.create', entityType: 'admin_user', newValues: { name: 'Ana', email: 'ana@x.com', isActive: true } });
      expect(JSON.stringify(sessoes.auditar.mock.calls)).not.toContain('senha-segura');
    });

    it.each([
      ['e-mail inválido', { nome: 'Ana', email: 'x', senha: 'senha-segura' }],
      ['senha curta', { nome: 'Ana', email: 'a@x.com', senha: '1234567' }],
      ['nome vazio', { nome: '', email: 'a@x.com', senha: 'senha-segura' }],
    ])('recusa administrador com %s', async (_nome, corpo) => {
      expect((await http().post('/v1/admin/administrators').send(corpo)).status).toBe(400);
      expect(administradores.criar).not.toHaveBeenCalled();
    });

    it('edita indicando se a senha foi trocada, sem registrar a senha', async () => {
      administradores.editar.mockResolvedValue({ administrador: adm({ name: 'Ana B' }), anterior: adm(), senhaTrocada: true });
      const res = await http().patch('/v1/admin/administrators/a1').send({ nome: 'Ana B', email: 'ana@x.com', senha: 'outra-senha-1' });
      expect(res.body.name).toBe('Ana B');
      auditoria({ action: 'admin.update', oldValues: { name: 'Ana', email: 'ana@x.com', isActive: true }, newValues: { name: 'Ana B', email: 'ana@x.com', isActive: true, senhaTrocada: true } });
    });

    it('ativa, desativa e exclui auditando', async () => {
      administradores.definirAtivo.mockResolvedValue({ administrador: adm(), anterior: false });
      expect((await http().post('/v1/admin/administrators/a1/activate')).status).toBe(200);
      expect(administradores.definirAtivo).toHaveBeenLastCalledWith('a1', true);
      auditoria({ action: 'admin.activate', oldValues: { isActive: false }, newValues: { isActive: true } });
      await http().post('/v1/admin/administrators/a1/deactivate');
      expect(administradores.definirAtivo).toHaveBeenLastCalledWith('a1', false);
      auditoria({ action: 'admin.deactivate', newValues: { isActive: false } });
      administradores.excluir.mockResolvedValue(adm());
      expect((await http().delete('/v1/admin/administrators/a1')).status).toBe(204);
      expect(administradores.excluir).toHaveBeenCalledWith('a1', ADMIN_DE_TESTE);
      auditoria({ action: 'admin.delete', newValues: { deleted: true } });
    });

    it.each([
      [new EmailDeAdministradorEmUsoError(), 409, 'Já existe um administrador com esse e-mail.'],
      [new AdministradorUnicoError(), 409, 'Você é o único administrador ativo.'],
      [new AdministradorAusenteError(), 404, 'Administrador não encontrado.'],
    ])('erro de domínio %o vira HTTP %i', async (erro, status, mensagem) => {
      administradores.excluir.mockRejectedValue(erro);
      const res = await http().delete('/v1/admin/administrators/a1');
      expect([res.status, res.body.message]).toEqual([status, mensagem]);
      expect(sessoes.auditar).not.toHaveBeenCalled();
    });

    it('erro inesperado não é disfarçado', async () => {
      administradores.excluir.mockRejectedValue(new Error('banco'));
      expect((await http().delete('/v1/admin/administrators/a1')).status).toBe(500);
    });
  });

  describe('usuários do app', () => {
    const usuario = (extra: Record<string, unknown> = {}) => ({ id: 'u1', email: 'u@x.com', status: 'active', deleted: false, ...extra });

    it('lista repassando os filtros da query e abre um usuário', async () => {
      usuarios.listar.mockResolvedValue([usuario()]);
      usuarios.porId.mockResolvedValue(usuario());
      expect((await http().get('/v1/admin/users?status=active&q=ana')).body).toEqual([usuario()]);
      expect(usuarios.listar).toHaveBeenCalledWith({ status: 'active', q: 'ana' });
      expect((await http().get('/v1/admin/users/u1')).body).toEqual(usuario());
    });

    it('ativa, desativa e restaura auditando o resultado', async () => {
      usuarios.definirAtivo.mockResolvedValue(usuario({ status: 'inactive' }));
      await http().post('/v1/admin/users/u1/deactivate');
      expect(usuarios.definirAtivo).toHaveBeenLastCalledWith('u1', false);
      auditoria({ action: 'user.deactivate', entityType: 'user', newValues: { status: 'inactive', deleted: false } });
      await http().post('/v1/admin/users/u1/activate');
      expect(usuarios.definirAtivo).toHaveBeenLastCalledWith('u1', true);
      auditoria({ action: 'user.activate' });
      usuarios.restaurar.mockResolvedValue(usuario());
      expect((await http().post('/v1/admin/users/u1/restore')).status).toBe(200);
      auditoria({ action: 'user.restore', newValues: { email: 'u@x.com', deleted: false, status: 'active' } });
    });

    it('exclui com 204 registrando o e-mail', async () => {
      usuarios.excluir.mockResolvedValue(usuario());
      expect((await http().delete('/v1/admin/users/u1')).status).toBe(204);
      auditoria({ action: 'user.delete', newValues: { email: 'u@x.com', deleted: true } });
    });

    it.each([
      [new UsuarioExcluidoError(), 409, 'Restaure a conta antes de ativar ou desativar.'],
      [new UsuarioAusenteError(), 404, 'Usuário não encontrado.'],
      [new FiltroInvalidoError(), 400, 'Filtro inválido.'],
    ])('erro %o vira HTTP %i', async (erro, status, mensagem) => {
      usuarios.listar.mockRejectedValue(erro);
      const res = await http().get('/v1/admin/users');
      expect([res.status, res.body.message]).toEqual([status, mensagem]);
    });

    it('erro inesperado vira 500', async () => {
      usuarios.porId.mockRejectedValue(new Error('banco'));
      expect((await http().get('/v1/admin/users/u1')).status).toBe(500);
    });
  });
});
