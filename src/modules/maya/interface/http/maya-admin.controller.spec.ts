import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { SessaoAdminUseCase } from '../../../admin/application/sessao-admin.use-case';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { MayaUseCase } from '../../application/maya.use-case';
import { MayaAdminController } from './maya-admin.controller';

const corpo = {
  provider: 'openai',
  modelName: 'gpt-4o',
  name: 'Maya',
  family: 'GPT-4',
  conversationType: 'duvida',
  maxTokens: 800,
  temperature: 0.4,
  prompts: '  Seja gentil.  ',
  sortOrder: 2,
};

describe('MayaAdminController (HTTP)', () => {
  const maya = {
    listarAgentes: vi.fn(), criarAgente: vi.fn(), criarPadrao: vi.fn(), editarAgente: vi.fn(),
    definirAtivo: vi.fn(), excluirAgente: vi.fn(), sandbox: vi.fn(),
  };
  const sessoes = { auditar: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of [...Object.values(maya), sessoes.auditar]) mock.mockReset();
    sessoes.auditar.mockResolvedValue(undefined);
    app = await montarApp({
      controllers: [MayaAdminController],
      providers: [{ provide: MayaUseCase, useValue: maya }, { provide: SessaoAdminUseCase, useValue: sessoes }],
      guards: [AdminGuard],
    });
  });
  afterEach(() => app.close());

  const auditoria = (action: string, entityId: string) =>
    expect(sessoes.auditar).toHaveBeenCalledWith({
      adminId: ADMIN_DE_TESTE, action, entityType: 'maya_model_config', entityId, oldValues: null, newValues: { action }, ip: null,
    });

  it('lista os agentes sem auditar (é leitura)', async () => {
    maya.listarAgentes.mockResolvedValue([{ id: 'a1' }]);
    expect((await http().get('/v1/admin/maya/models')).body).toEqual([{ id: 'a1' }]);
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });

  it('cria o agente com o prompt aparado e audita', async () => {
    maya.criarAgente.mockResolvedValue({ id: 'a1' });
    const res = await http().post('/v1/admin/maya/models').send(corpo);
    expect(res.status).toBe(201);
    expect(maya.criarAgente).toHaveBeenCalledWith({ ...corpo, prompts: 'Seja gentil.' });
    auditoria('maya.model.create', 'a1');
  });

  it.each([
    ['família fora de GPT-4/GPT-5', { family: 'GPT-3' }],
    ['maxTokens fracionado', { maxTokens: 10.5 }],
    ['temperatura acima de 2', { temperature: 2.1 }],
    ['sortOrder negativo', { sortOrder: -1 }],
    ['provider curto', { provider: 'a' }],
    ['campo desconhecido', { segredo: 1 }],
  ])('recusa %s com 400, sem criar nem auditar', async (_nome, extra) => {
    expect((await http().post('/v1/admin/maya/models').send({ ...corpo, ...extra })).status).toBe(400);
    expect(maya.criarAgente).not.toHaveBeenCalled();
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });

  it('cria os padrões e audita pelo primeiro agente, ou pelo admin se a lista vier vazia', async () => {
    maya.criarPadrao.mockResolvedValueOnce([{ id: 'a1' }, { id: 'a2' }]);
    expect((await http().post('/v1/admin/maya/models/defaults')).body).toEqual([{ id: 'a1' }, { id: 'a2' }]);
    auditoria('maya.model.defaults', 'a1');
    maya.criarPadrao.mockResolvedValueOnce([]);
    await http().post('/v1/admin/maya/models/defaults');
    auditoria('maya.model.defaults', ADMIN_DE_TESTE);
  });

  it('edita e audita; agente inexistente é 404 e não audita', async () => {
    maya.editarAgente.mockResolvedValueOnce({ id: 'a1' });
    expect((await http().patch('/v1/admin/maya/models/a1').send(corpo)).body).toEqual({ id: 'a1' });
    expect(maya.editarAgente).toHaveBeenCalledWith('a1', { ...corpo, prompts: 'Seja gentil.' });
    auditoria('maya.model.update', 'a1');
    sessoes.auditar.mockClear();
    maya.editarAgente.mockResolvedValueOnce('ausente');
    const res = await http().patch('/v1/admin/maya/models/x').send(corpo);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Agente não encontrado.');
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });

  it('ativa e desativa auditando a ação certa; 404 quando o agente não existe', async () => {
    maya.definirAtivo.mockResolvedValue({ id: 'a1' });
    await http().post('/v1/admin/maya/models/a1/activate');
    expect(maya.definirAtivo).toHaveBeenLastCalledWith('a1', true);
    auditoria('maya.model.activate', 'a1');
    await http().post('/v1/admin/maya/models/a1/deactivate');
    expect(maya.definirAtivo).toHaveBeenLastCalledWith('a1', false);
    auditoria('maya.model.deactivate', 'a1');
    sessoes.auditar.mockClear();
    maya.definirAtivo.mockResolvedValue('ausente');
    expect((await http().post('/v1/admin/maya/models/x/activate')).status).toBe(404);
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });

  it('exclui com 204 e audita; inexistente é 404', async () => {
    maya.excluirAgente.mockResolvedValueOnce('ok');
    expect((await http().delete('/v1/admin/maya/models/a1')).status).toBe(204);
    auditoria('maya.model.delete', 'a1');
    sessoes.auditar.mockClear();
    maya.excluirAgente.mockResolvedValueOnce('ausente');
    expect((await http().delete('/v1/admin/maya/models/x')).status).toBe(404);
    expect(sessoes.auditar).not.toHaveBeenCalled();
  });

  it('sandbox apara a pergunta, valida o tamanho e devolve 404 se o agente não existe', async () => {
    maya.sandbox.mockResolvedValueOnce({ answer: 'oi' });
    const res = await http().post('/v1/admin/maya/models/a1/sandbox').send({ question: '  e aí?  ' });
    expect(res.body).toEqual({ answer: 'oi' });
    expect(maya.sandbox).toHaveBeenCalledWith('a1', 'e aí?');
    expect((await http().post('/v1/admin/maya/models/a1/sandbox').send({ question: '' })).status).toBe(400);
    expect((await http().post('/v1/admin/maya/models/a1/sandbox').send({ question: 'a'.repeat(2001) })).status).toBe(400);
    maya.sandbox.mockResolvedValueOnce('ausente');
    expect((await http().post('/v1/admin/maya/models/x/sandbox').send({ question: 'oi' })).status).toBe(404);
    maya.sandbox.mockResolvedValueOnce({ erro: 'maya_unavailable', message: 'Desculpe…', conversationId: null });
    const indisponivel = await http().post('/v1/admin/maya/models/a1/sandbox').send({ question: 'oi' });
    expect(indisponivel.status).toBe(503);
    expect(indisponivel.body).toMatchObject({ code: 'maya_unavailable', message: 'Desculpe…' });
  });
});
