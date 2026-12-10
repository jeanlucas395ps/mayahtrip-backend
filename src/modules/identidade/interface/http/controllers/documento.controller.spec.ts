import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../../testing/app-http';
import { DocumentoAusenteError, DocumentoUseCase } from '../../../application/use-cases/documento.use-case';
import { DocumentoInvalidoError } from '../../../domain/documento';
import { AccessTokenGuard } from '../guards/access-token.guard';
import { DocumentoController } from './documento.controller';

const PDF = Buffer.from('%PDF-1.4');

describe('DocumentoController (HTTP)', () => {
  const documentos = { listar: vi.fn(), criar: vi.fn(), baixar: vi.fn(), ver: vi.fn(), excluir: vi.fn() };
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(documentos)) mock.mockReset().mockResolvedValue({ id: 'd1' });
    app = await montarApp({ controllers: [DocumentoController], providers: [{ provide: DocumentoUseCase, useValue: documentos }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  it('lista e vê os documentos da conta', async () => {
    documentos.listar.mockResolvedValue([{ id: 'd1' }]);
    expect((await http().get('/v1/me/documents')).body).toEqual([{ id: 'd1' }]);
    expect(documentos.listar).toHaveBeenCalledWith(CONTA_DE_TESTE);
    expect((await http().get('/v1/me/documents/d1')).body).toEqual({ id: 'd1' });
    expect(documentos.ver).toHaveBeenCalledWith(CONTA_DE_TESTE, 'd1');
  });

  describe('criar', () => {
    it('envia arquivo e campos do formulário ao caso de uso', async () => {
      const res = await http().post('/v1/me/documents').field('tipo', 'onibus').field('codigo', 'ABC').field('carteira', 'google').attach('arquivo', PDF, { filename: 'b.pdf', contentType: 'application/pdf' });
      expect(res.status).toBe(201);
      expect(documentos.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, { tipo: 'onibus', codigo: 'ABC', carteira: 'google', nomeArquivo: 'b.pdf', mime: 'application/pdf', bytes: expect.any(Buffer) });
    });

    it('KAN-323: octet-stream com bytes de PDF vira application/pdf', async () => {
      const res = await http().post('/v1/me/documents').field('tipo', 'aviao').attach('arquivo', PDF, { filename: 'qa_foto_2.jpg', contentType: 'application/octet-stream' });
      expect(res.status).toBe(201);
      expect(documentos.criar.mock.calls[0][1].mime).toBe('application/pdf');
    });

    it.each([
      ['pt-BR', 'Envie uma imagem JPG, PNG, WebP ou um PDF.'],
      ['en', 'Send a JPG, PNG, WebP image or a PDF.'],
    ])('sem arquivo responde 400 em %s', async (idioma, mensagem) => {
      const res = await http().post(`/v1/me/documents?idioma=${idioma}`).field('tipo', 'cpf');
      expect(res.status).toBe(400);
      expect(res.body.message).toBe(mensagem);
      expect(documentos.criar).not.toHaveBeenCalled();
    });

    it('documento inválido vira 400 com a mensagem do motivo', async () => {
      documentos.criar.mockRejectedValue(new DocumentoInvalidoError('tipo'));
      const res = await http().post('/v1/me/documents?idioma=es').field('tipo', 'x').attach('arquivo', PDF, { filename: 'b.pdf', contentType: 'application/pdf' });
      expect(res.status).toBe(400);
      expect(res.body.message).toBe('Elige CPF, CNH, un billete de autobús o de avión.');
    });
  });

  describe('baixar', () => {
    it('devolve o arquivo como anexo, removendo aspas e quebras do nome', async () => {
      documentos.baixar.mockResolvedValue({ bytes: PDF, mime: 'application/pdf', nome: 'bi"lh\r\nete.pdf' });
      const res = await http().get('/v1/me/documents/d1/arquivo');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toBe('application/pdf');
      expect(res.headers['content-disposition']).toBe('attachment; filename="bilhete.pdf"');
    });

    it('documento ausente é 404 traduzido', async () => {
      documentos.baixar.mockRejectedValue(new DocumentoAusenteError());
      const res = await http().get('/v1/me/documents/d1/arquivo?idioma=en');
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Document not found.');
    });
  });

  it('exclui (204), traduz ausência e propaga erro inesperado', async () => {
    await http().delete('/v1/me/documents/d1').expect(204);
    expect(documentos.excluir).toHaveBeenCalledWith(CONTA_DE_TESTE, 'd1');
    documentos.excluir.mockRejectedValueOnce(new DocumentoAusenteError());
    expect((await http().delete('/v1/me/documents/d1')).body.message).toBe('Documento não encontrado.');
    documentos.excluir.mockRejectedValueOnce(new Error('boom'));
    await http().delete('/v1/me/documents/d1').expect(500);
  });
});
