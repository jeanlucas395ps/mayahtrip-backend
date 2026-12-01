import { Controller, Get, Post, Version, VERSION_NEUTRAL } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA, VERSION_METADATA } from '@nestjs/common/constants';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { listarRotasHttp, montarDocumentacao, operacoesDoDocumento, publicarNoReadme } from './documentacao';
import { prepararAplicacao } from '../http/preparar-aplicacao';

/** `listarRotasHttp` só pede ao app o `ModulesContainer`: basta um app que o devolva. */
function appCom(...controllers: (new () => object | undefined)[]) {
  const modulo = { controllers: new Map(controllers.map((metatype, i) => [i, { metatype }])) };
  return { get: () => new Map([['m', modulo]]) } as never;
}

describe('listarRotasHttp — formas de declarar rotas', () => {
  it('prefixos e caminhos em lista geram uma rota por combinação', () => {
    @Controller(['a', 'b'])
    class Lista {
      @Get(['x', 'y']) ler() {}
    }
    expect(listarRotasHttp(appCom(Lista))).toEqual(['GET /v1/a/x', 'GET /v1/a/y', 'GET /v1/b/x', 'GET /v1/b/y']);
  });

  it('controller sem prefixo e método sem caminho caem na raiz da versão', () => {
    @Controller()
    class Raiz {
      @Post() criar() {}
    }
    expect(listarRotasHttp(appCom(Raiz))).toEqual(['POST /v1']);
  });

  it('versão do método substitui a do controller; várias versões geram várias rotas; neutra não tem prefixo', () => {
    @Controller({ path: 'v', version: '3' })
    class Versionado {
      @Get('padrao') padrao() {}
      @Version(['1', '2']) @Get('lista') lista() {}
      @Version(VERSION_NEUTRAL) @Get('neutra') neutra() {}
    }
    expect(listarRotasHttp(appCom(Versionado))).toEqual(['GET /v/neutra', 'GET /v1/v/lista', 'GET /v2/v/lista', 'GET /v3/v/padrao']);
  });

  it('versão indefinida nos metadados volta à versão padrão', () => {
    @Controller('u')
    class Indefinida {
      @Get('um') um() {}
      @Get('dois') dois() {}
      @Get('tres') tres() {}
    }
    Reflect.defineMetadata(VERSION_METADATA, undefined, Indefinida.prototype.um);
    Reflect.defineMetadata(VERSION_METADATA, [undefined], Indefinida.prototype.dois);
    expect(listarRotasHttp(appCom(Indefinida))).toEqual(['GET /v1/u/dois', 'GET /v1/u/tres', 'GET /v1/u/um']);
  });

  it('ignora o que não é rota: propriedades que não são função, métodos sem HTTP e verbo desconhecido', () => {
    @Controller('i')
    class Misto {
      get valor() {
        return 1;
      }
      auxiliar() {}
      @Get('ok') ok() {}
      estranho() {}
    }
    Reflect.defineMetadata(METHOD_METADATA, 999, Misto.prototype.estranho);
    Reflect.defineMetadata(PATH_METADATA, 'estranho', Misto.prototype.estranho);
    expect(listarRotasHttp(appCom(Misto))).toEqual(['GET /v1/i/ok']);
  });

  it('provider sem metatype é ignorado', () => {
    expect(listarRotasHttp(appCom(undefined as never))).toEqual([]);
  });
});

describe('operacoesDoDocumento — caminhos', () => {
  it('troca {param} por :param, ordena e tolera documento sem paths ou item vazio', () => {
    expect(operacoesDoDocumento({ paths: undefined as never })).toEqual([]);
    expect(
      operacoesDoDocumento({
        paths: { '/v1/b/{id}': { get: {}, delete: {} }, sem: { post: {} }, '/': { put: {} }, '/v1/c/': { patch: {} }, '/vazio': undefined as never },
      } as never),
    ).toEqual(['DELETE /v1/b/:id', 'GET /v1/b/:id', 'PATCH /v1/c', 'POST /sem', 'PUT /']);
  });
});

describe('publicarNoReadme — falhas', () => {
  afterEach(() => vi.restoreAllMocks());

  it('chave ausente (undefined) não publica', async () => {
    const fetchImpl = vi.fn();
    await publicarNoReadme({ documento: {}, ambiente: 'development', chave: undefined, fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('falha de rede é registrada sem derrubar a chamada nem expor a chave', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    await expect(publicarNoReadme({ documento: {}, ambiente: 'development', chave: 'segredo', fetchImpl: vi.fn().mockRejectedValue(new Error('rede')) })).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledWith('ReadMe não publicou o contrato (falha de rede).');
    expect(JSON.stringify(warn.mock.calls)).not.toContain('segredo');
  });

  it('sem fetchImpl usa o fetch global', async () => {
    const global = vi.fn().mockResolvedValue({ ok: true, status: 202 });
    vi.stubGlobal('fetch', global);
    await publicarNoReadme({ documento: {}, ambiente: 'test', chave: 'k' });
    expect(global).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe('montarDocumentacao — ambientes', () => {
  @Controller('ex')
  class Ex {
    @Get() ler() {
      return {};
    }
  }

  const apps: NestExpressApplication[] = [];
  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()));
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function criar(config: Record<string, unknown>) {
    const modulo = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true, load: [() => config] })],
      controllers: [Ex],
    }).compile();
    const app = modulo.createNestApplication<NestExpressApplication>();
    prepararAplicacao(app);
    apps.push(app);
    return app;
  }

  it('em produção não monta nada', async () => {
    const app = await criar({ app: { environment: 'production' } });
    montarDocumentacao(app);
    await app.init();
    await app.listen(0);
    expect((await fetch(`${await app.getUrl()}/docs-json`)).status).toBe(404);
  });

  it('sem ambiente configurado assume development e publica no ReadMe quando há chave', async () => {
    const publicar = vi.fn().mockResolvedValue({ ok: true, status: 202 });
    vi.stubGlobal('fetch', publicar);
    const app = await criar({ readme: { apiKey: 'chave-readme' } });
    expect(app.get(ConfigService).get('app.environment')).toBeUndefined();
    montarDocumentacao(app);
    await app.init();
    await vi.waitFor(() => expect(publicar).toHaveBeenCalled());
    expect(publicar.mock.calls[0][0]).toContain('readme.com');
  });

  it('falha inesperada ao publicar é registrada e não quebra o boot', async () => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal('Blob', class {
      constructor() {
        throw new Error('sem blob');
      }
    });
    const app = await criar({ app: { environment: 'test' }, readme: { apiKey: 'k' } });
    montarDocumentacao(app);
    await vi.waitFor(() => expect(warn).toHaveBeenCalledWith('ReadMe não publicou o contrato.'));
  });
});
