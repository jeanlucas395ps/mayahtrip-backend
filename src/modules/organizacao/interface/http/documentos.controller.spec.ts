import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { DocumentosUseCase } from '../../application/documentos.use-case';
import { DocumentosController } from './documentos.controller';

const lidos = { documents: [], links: [] };

describe('DocumentosController (HTTP)', () => {
  const docs = { listar: vi.fn(), guardar: vi.fn(), ler: vi.fn(), excluir: vi.fn(), criarLink: vi.fn(), editarLink: vi.fn(), excluirLink: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(docs)) mock.mockReset().mockResolvedValue(lidos);
    app = await montarApp({ controllers: [DocumentosController], providers: [{ provide: DocumentosUseCase, useValue: docs }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lista documentos e links da viagem', async () => {
    expect((await http().get('/v1/trips/t1/documents')).body).toEqual(lidos);
    expect(docs.listar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
  });

  describe('upload', () => {
    it('recebe o multipart e entrega bytes, mime, nome, tipo e flag de compartilhamento', async () => {
      const res = await http()
        .post('/v1/trips/t1/documents')
        .field('name', 'Passaporte')
        .field('documentType', 'identidade')
        .field('isShared', 'true')
        .attach('arquivo', Buffer.from('%PDF-1.4 pdf-bytes'), { filename: 'p.pdf', contentType: 'application/pdf' });
      expect(res.status).toBe(201);
      expect(docs.guardar).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'Passaporte', 'identidade', Buffer.from('%PDF-1.4 pdf-bytes'), 'application/pdf', true);
    });

    it('KAN-323: JPG em octet-stream entra como image/jpeg', async () => {
      const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
      const res = await http()
        .post('/v1/trips/t1/documents')
        .field('name', 'Foto')
        .attach('arquivo', jpeg, { filename: 'qa_foto_2.jpg', contentType: 'application/octet-stream' });
      expect(res.status).toBe(201);
      expect(docs.guardar.mock.calls[0][5]).toBe('image/jpeg');
    });

    it.each([
      ['"1"', '1', true],
      ['"false"', 'false', false],
      ['ausente', undefined, false],
    ])('isShared %s', async (_nome, valor, esperado) => {
      let pedido = http().post('/v1/trips/t1/documents').field('name', 'Doc');
      if (valor !== undefined) pedido = pedido.field('isShared', valor);
      await pedido.attach('arquivo', Buffer.from('x'), { filename: 'a.png', contentType: 'image/png' });
      expect(docs.guardar.mock.calls[0][6]).toBe(esperado);
    });

    it('sem arquivo ou sem nome é 400 e nada é guardado', async () => {
      const semArquivo = await http().post('/v1/trips/t1/documents').field('name', 'Doc');
      expect(semArquivo.status).toBe(400);
      expect(semArquivo.body.message).toBe('Envie uma foto JPG, PNG, WebP ou um PDF.');
      const semNome = await http().post('/v1/trips/t1/documents').attach('arquivo', Buffer.from('x'), { filename: 'a.png', contentType: 'image/png' });
      expect(semNome.status).toBe(400);
      expect(docs.guardar).not.toHaveBeenCalled();
    });

    it('arquivo acima de 10 MB é recusado pelo multer', async () => {
      const res = await http()
        .post('/v1/trips/t1/documents')
        .field('name', 'Grande')
        .attach('arquivo', Buffer.alloc(10 * 1024 * 1024 + 1), { filename: 'g.pdf', contentType: 'application/pdf' });
      expect(res.status).toBe(413);
      expect(docs.guardar).not.toHaveBeenCalled();
    });
  });

  describe('abrir', () => {
    it('serve o arquivo com o mime guardado', async () => {
      docs.ler.mockResolvedValue({ bytes: Buffer.from('%PDF'), mime: 'application/pdf' });
      const res = await http().get('/v1/trips/t1/documents/d1');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('application/pdf');
      expect(res.body.toString()).toBe('%PDF');
    });

    it.each([
      ['ausente', 404, 'Viagem não encontrada.'],
      ['proibido', 403, 'Você não vê os documentos desta viagem.'],
      ['sumido', 404, 'Documento não encontrado.'],
      ['arquivo', 404, 'Documento não encontrado.'],
    ])('falha "%s" vira HTTP %i', async (falha, status, mensagem) => {
      docs.ler.mockResolvedValue(falha);
      const res = await http().get('/v1/trips/t1/documents/d1');
      expect(res.status).toBe(status);
      expect(res.body.message).toBe(mensagem);
    });
  });

  it('exclui o documento', async () => {
    expect((await http().delete('/v1/trips/t1/documents/d1')).status).toBe(200);
    expect(docs.excluir).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'd1');
  });

  describe('links', () => {
    it('cria (201) aparando título/URL e anulando descrição vazia', async () => {
      const res = await http().post('/v1/trips/t1/links').send({ title: ' Seguro ', url: ' https://s.com ', description: '  ' });
      expect(res.status).toBe(201);
      expect(docs.criarLink).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', { title: 'Seguro', url: 'https://s.com', description: null, isShared: true });
    });

    it('edita e exclui', async () => {
      await http().patch('/v1/trips/t1/links/l1').send({ title: 'T', url: 'https://u', description: ' d ' });
      expect(docs.editarLink).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'l1', { title: 'T', url: 'https://u', description: 'd', isShared: true });
      await http().delete('/v1/trips/t1/links/l1');
      expect(docs.excluirLink).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1', 'l1');
    });

    it.each([{ title: '', url: 'https://u' }, { title: 'T', url: '' }, { title: 'T' }, { title: 'T', url: 'u', extra: 1 }])('recusa %j', async (corpo) => {
      expect((await http().post('/v1/trips/t1/links').send(corpo)).status).toBe(400);
      expect(docs.criarLink).not.toHaveBeenCalled();
    });
  });

  it.each([
    ['ausente', 404, 'Viagem não encontrada.'],
    ['proibido', 403, 'Você não vê os documentos desta viagem.'],
    ['arquivo', 400, 'Envie uma foto JPG, PNG, WebP ou um PDF.'],
    ['limite', 409, 'Limite de 10 documentos por pessoa nesta viagem.'],
    ['sumido', 404, 'Documento não encontrado.'],
  ])('falha de listagem "%s" vira HTTP %i', async (falha, status, mensagem) => {
    docs.listar.mockResolvedValue(falha);
    const res = await http().get('/v1/trips/t1/documents');
    expect(res.status).toBe(status);
    expect(res.body.message).toBe(mensagem);
  });
});
