import { Controller, Get, Post, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { aplicarContrato, htmlDoContrato } from './aplicar-contrato';
import { listarRotasHttp, montarDocumentacao, operacoesDoDocumento } from './documentacao';
import { prepararAplicacao } from '../http/preparar-aplicacao';

@Controller('exemplo')
class ExemploController {
  @Get('item/:id') ver() {
    return {};
  }
  @Post() criar() {
    return {};
  }
  @Version('2') @Get('novo') novo() {
    return {};
  }
  @Version(VERSION_NEUTRAL) @Get('neutro') neutro() {
    return {};
  }
}

async function criarApp(ambiente: string, montar = false): Promise<NestExpressApplication> {
  const modulo = await Test.createTestingModule({
    imports: [ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true, load: [() => ({ app: { environment: ambiente }, readme: { apiKey: '' } })] })],
    controllers: [ExemploController],
  }).compile();
  const app = modulo.createNestApplication<NestExpressApplication>();
  prepararAplicacao(app);
  if (montar) montarDocumentacao(app);
  await app.init();
  return app;
}

describe('documentação montada no app', () => {
  const apps: NestExpressApplication[] = [];
  afterEach(async () => {
    await Promise.all(apps.splice(0).map((a) => a.close()));
    vi.unstubAllEnvs();
  });

  it('lista as rotas HTTP com versão', async () => {
    const app = await criarApp('development');
    apps.push(app);
    expect(listarRotasHttp(app)).toEqual(['GET /exemplo/neutro', 'GET /v1/exemplo/item/:id', 'GET /v2/exemplo/novo', 'POST /v1/exemplo']);
  });

  it('serve swagger, json e readme em development', async () => {
    const app = await criarApp('development', true);
    apps.push(app);
    await app.listen(0);
    const url = await app.getUrl();
    const json = (await (await fetch(`${url}/docs-json`)).json()) as { paths: object };
    expect(Object.keys(json.paths).length).toBeGreaterThan(0);
    expect(operacoesDoDocumento(json as never)).toContain('POST /v1/exemplo');
    const readme = await (await fetch(`${url}/readme`)).text();
    expect(readme).toContain('MayahTrip API');
  });

  it('não monta nada em produção', async () => {
    const app = await criarApp('production', true);
    apps.push(app);
    await app.listen(0);
    const resposta = await fetch(`${await app.getUrl()}/docs-json`);
    expect(resposta.status).toBe(404);
  });
});

describe('contrato aplicado ao OpenAPI', () => {
  const ficha = (extra: object) => ({ resumo: 'r', descricao: 'd', parametros: [], auth: 'publica', respostas: [], ...extra });

  it('preenche operações, segurança, corpo, upload e respostas', () => {
    const contrato = new Map<string, never>([
      ['GET /a/:id', ficha({ auth: 'viajante', parametros: [{ nome: 'id', em: 'path', obrigatorio: true, descricao: 'x', exemplo: '1' }], respostas: [{ status: 200, descricao: 'ok', exemplo: { a: 1 } }, { status: 204, descricao: 'vazio', vazio: true }, { status: 200, descricao: 'bin', binario: true }, { status: 200, descricao: 'txt', texto: true, exemplo: 'oi' }] }) as never],
      ['POST /b', ficha({ auth: 'admin', exemploCorpo: { x: 1 }, parametros: [{ nome: 'arquivo', em: 'body', obrigatorio: true, descricao: '', exemplo: '' }], respostas: [{ status: 201, descricao: 'c', vazio: true }] }) as never],
    ]);
    const doc = { openapi: '3.0.0', info: { title: '', version: '' }, paths: { '/a/{id}': { get: { responses: {} } }, '/b': { post: { responses: {} } }, '/c': { get: { responses: {} } }, '/d': undefined } } as never as Parameters<typeof aplicarContrato>[0];
    aplicarContrato(doc, contrato);
    const p = doc.paths as Record<string, Record<string, Record<string, unknown>>>;
    expect(p['/a/{id}'].get.security).toEqual([{ bearer: [] }]);
    expect(Object.keys(p['/a/{id}'].get.responses as object)).toEqual(['200', '204']);
    expect(p['/b'].post.requestBody).toHaveProperty('content.multipart/form-data');
    expect(p['/c'].get.summary).toBeUndefined();
    expect(doc.components?.securitySchemes).toHaveProperty('bearer');
  });

  it('gera o HTML do contrato, inclusive de rota sem ficha', () => {
    const contrato = new Map<string, never>([
      ['GET /a', ficha({ exemploCorpo: { x: '<b>' }, respostas: [{ status: 200, descricao: 'ok', exemplo: 'texto' }, { status: 200, descricao: 'obj', exemplo: { a: 1 } }, { status: 204, descricao: 'v', vazio: true }, { status: 200, descricao: 'sem' }] }) as never],
    ]);
    const html = htmlDoContrato(['GET /a', 'GET /sem'], contrato);
    expect(html).toContain('&lt;b&gt;');
    expect(html).toContain('<h2>GET /sem</h2>');
    expect(htmlDoContrato(['GET /sem'])).toContain('GET /sem');
  });
});
