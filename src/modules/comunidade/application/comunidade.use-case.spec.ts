import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogoUseCase } from '../../catalogo/application/catalogo.use-case';
import { CACHE_CONTROL_MIDIA_IMUTAVEL } from '../../identidade/domain/ports/armazenamento.port';
import { ComunidadeUseCase } from './comunidade.use-case';
import { usarLojaIdempotencia, type LojaIdempotencia } from './idempotencia-review';

const PNG_1X1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const foto = (extra: Record<string, unknown> = {}) => ({ bytes: PNG_1X1, mime: 'image/png', width: 1, height: 1, ...extra });

describe('ComunidadeUseCase', () => {
  const repo = {
    feed: vi.fn(), criar: vi.fn(), anexar: vi.fn(), salvar: vi.fn(), curtir: vi.fn(), registrarView: vi.fn(), nomeDe: vi.fn(), comentarios: vi.fn(),
    comentar: vi.fn(), autorDoComentario: vi.fn(), autorDaPublicacao: vi.fn(), apagarComentario: vi.fn(), curtirComentario: vi.fn(),
    seguir: vi.fn(), deixarDeSeguir: vi.fn(), responderPedido: vi.fn(), bloquear: vi.fn(), silenciar: vi.fn(), listarBloqueados: vi.fn(), listarSilenciados: vi.fn(), avaliar: vi.fn(), lerMidia: vi.fn(),
    categorias: vi.fn(), denunciar: vi.fn(), meusPosts: vi.fn(), mencoes: vi.fn(), editar: vi.fn(), apagar: vi.fn(),
  };
  const arquivos = { guardar: vi.fn(), apagar: vi.fn(), ler: vi.fn() };
  const avisos = { publicar: vi.fn() };
  const catalogo = { garantirNoBanco: vi.fn() };
  let uc: ComunidadeUseCase;

  beforeEach(() => {
    for (const m of [...Object.values(repo), ...Object.values(arquivos), avisos.publicar, catalogo.garantirNoBanco]) m.mockReset();
    repo.nomeDe.mockResolvedValue('Ana');
    catalogo.garantirNoBanco.mockResolvedValue(true);
    uc = new ComunidadeUseCase(repo as never, arquivos as never, avisos as never, catalogo as never);
  });

  it('declara @Inject explícito para todas as dependências (tsx/esbuild não emite design:paramtypes) — KAN-185', () => {
    // Sem o token explícito o Nest injeta undefined em runtime e avaliar() quebra com
    // "Cannot read properties of undefined (reading 'garantirNoBanco')" → 500.
    const explicitos = (Reflect.getMetadata('self:paramtypes', ComunidadeUseCase) ?? []) as { index: number; param: unknown }[];
    expect(explicitos.map((p) => p.index).sort()).toEqual([0, 1, 2, 3, 4]);
    expect(explicitos.find((p) => p.index === 3)?.param).toBe(CatalogoUseCase);
  });

  it('KAN-322: a foto do post volta no tamanho pedido', async () => {
    const jpeg = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#abc' } }).jpeg().toBuffer();
    repo.lerMidia.mockResolvedValue({ storageKey: 'k', mediaType: 'photo' });
    arquivos.ler.mockResolvedValue({ bytes: jpeg, mime: 'image/jpeg' });
    const thumb = await uc.lerMidiaPublicacao('u', 'p', 'm', 'thumb');
    expect(thumb).not.toBe('ausente');
    if (thumb === 'ausente') return;
    const meta = await sharp(thumb.bytes).metadata();
    expect(thumb.mime).toBe('image/webp');
    expect(Math.max(meta.width ?? 0, meta.height ?? 0)).toBeLessThanOrEqual(400);
    repo.lerMidia.mockResolvedValue('ausente');
    expect(await uc.lerMidiaPublicacao(null, 'p', 'm', 'full')).toBe('ausente');
  });

  it('grava o comentário limpo', async () => {
    repo.comentar.mockResolvedValue([]);
    await uc.comentar('u', 'p', 'vista linda', null);
    expect(repo.comentar).toHaveBeenCalledWith('u', 'p', 'vista linda', null);
  });

  it('recusa o comentário ofensivo sem gravar', async () => {
    const resultado = await uc.comentar('u', 'p', 'this is shit', null);
    expect(resultado).toBe('conteudo');
    expect(repo.comentar).not.toHaveBeenCalled();
  });

  it('delega operações simples ao repositório', async () => {
    await uc.feed('u', 'para-voce');
    expect(repo.feed).toHaveBeenCalledWith('u', 'para-voce', { page: 1, pageSize: 30 });
    await uc.feed(null, 'em-alta', '2', '4');
    expect(repo.feed).toHaveBeenLastCalledWith(null, 'em-alta', { page: 2, pageSize: 4 });
    await uc.feed(null, 'para-voce', 1, 999);
    expect(repo.feed).toHaveBeenLastCalledWith(null, 'para-voce', { page: 1, pageSize: 50 });
    await uc.salvar('u', 'p', true);
    await uc.comentarios('u', 'p');
    await uc.apagarComentario('u', 'c');
    await uc.curtirComentario('u', 'c', true);
    await uc.seguir('u', 'a');
    await uc.deixarDeSeguir('u', 'a');
    await uc.responderPedido('u', 'r', true);
    await uc.bloquear('u', 'a', true);
    await uc.silenciar('u', 'a', false);
    await uc.categorias();
    await uc.denunciar('u', {} as never);
    expect(repo.feed).toHaveBeenCalledTimes(3);
    for (const m of [repo.salvar, repo.comentarios, repo.apagarComentario, repo.curtirComentario, repo.seguir, repo.deixarDeSeguir, repo.responderPedido, repo.bloquear, repo.silenciar, repo.categorias, repo.denunciar]) expect(m).toHaveBeenCalledOnce();
  });

  it('criar avisa só os mencionados que não são o autor', async () => {
    repo.criar.mockResolvedValueOnce({ id: 'p', displayName: 'Ana', mentions: [{ userId: 'u' }, { userId: 'outro' }] });
    await uc.criar('u', {} as never);
    expect(avisos.publicar).toHaveBeenCalledOnce();
    expect(avisos.publicar).toHaveBeenCalledWith('outro', 'post.mention', { nome: 'Ana' }, { postId: 'p' });
    repo.criar.mockResolvedValueOnce('proibido');
    expect(await uc.criar('u', {} as never)).toBe('proibido');
  });

  describe('anexar', () => {
    it.each([
      ['mime inválido', foto({ mime: 'text/plain' })],
      ['vazio', foto({ bytes: Buffer.alloc(0) })],
      ['grande demais', foto({ bytes: Buffer.alloc(15 * 1024 * 1024 + 1) })],
      ['bytes corrompidos', foto({ bytes: Buffer.from('nao-e-imagem') })],
    ])('recusa foto com %s', async (_nome, entrada) => {
      expect(await uc.anexar('u', 'p', entrada as never)).toBe('midia');
      expect(arquivos.guardar).not.toHaveBeenCalled();
    });

    it('normaliza dimensões ausentes/invalidas e aceita foto', async () => {
      repo.anexar.mockResolvedValue({ id: 'p' });
      expect(await uc.anexar('u', 'p', foto({ width: 0, height: 1.5 }) as never)).toEqual({ id: 'p' });
      expect(arquivos.guardar).toHaveBeenCalled();
    });

    it('limita a dimensão declarada a 1920 px em vez de recusar', async () => {
      repo.anexar.mockResolvedValue({ id: 'p' });
      await uc.anexar('u', 'p', foto({ width: 5000, height: 100 }) as never);
      expect(repo.anexar).toHaveBeenCalledWith('u', 'p', expect.objectContaining({ width: 1, height: 1, mime: 'image/webp' }));
    });

    it('guarda a foto e apaga se o repositório recusa', async () => {
      repo.anexar.mockResolvedValueOnce({ id: 'p' });
      expect(await uc.anexar('u', 'p', foto())).toEqual({ id: 'p' });
      expect(arquivos.apagar).not.toHaveBeenCalled();
      repo.anexar.mockResolvedValueOnce('proibido');
      expect(await uc.anexar('u', 'p', foto())).toBe('proibido');
      expect(arquivos.apagar).toHaveBeenCalledOnce();
    });
  });

  it('curtir avisa o autor só ao ativar e quando não é o próprio usuário', async () => {
    repo.curtir.mockResolvedValue({ authorId: 'autor' });
    await uc.curtir('u', 'p', true);
    expect(avisos.publicar).toHaveBeenCalledWith('autor', 'post.liked', { nome: 'Ana' }, { postId: 'p', actorUserId: 'u', nome: 'Ana' });
    avisos.publicar.mockClear();
    await uc.curtir('u', 'p', false);
    repo.curtir.mockResolvedValue({ authorId: 'u' });
    await uc.curtir('u', 'p', true);
    repo.curtir.mockResolvedValue('ausente');
    expect(await uc.curtir('u', 'p', true)).toBe('ausente');
    expect(avisos.publicar).not.toHaveBeenCalled();
  });

  describe('KAN-147 registrarView', () => {
    const device = '550e8400-e29b-41d4-a716-446655440000';

    it('sem token e sem X-Device-Id válido devolve viewer', async () => {
      expect(await uc.registrarView(null, 'p', null)).toBe('viewer');
      expect(await uc.registrarView(null, 'p', 'nao-uuid')).toBe('viewer');
      expect(repo.registrarView).not.toHaveBeenCalled();
    });

    it('com userId usa chave u:; com device usa d:', async () => {
      repo.registrarView.mockResolvedValue({ publicacao: { id: 'p', viewCount: 1 }, counted: true });
      await uc.registrarView('user-1', 'p', null);
      expect(repo.registrarView).toHaveBeenCalledWith('user-1', 'p', 'u:user-1');
      await uc.registrarView(null, 'p', device);
      expect(repo.registrarView).toHaveBeenLastCalledWith(null, 'p', `d:${device}`);
    });

    it('propaga ausente do repositório', async () => {
      repo.registrarView.mockResolvedValue('ausente');
      expect(await uc.registrarView('u', 'missing', null)).toBe('ausente');
    });
  });

  it('comentar avisa o autor da publicação ou do comentário-pai', async () => {
    repo.comentar.mockResolvedValue([{ id: 'c' }]);
    repo.autorDaPublicacao.mockResolvedValue('dono');
    await uc.comentar('u', 'p', ' oi ', null);
    expect(repo.comentar).toHaveBeenCalledWith('u', 'p', 'oi', null);
    expect(avisos.publicar).toHaveBeenLastCalledWith('dono', 'comment.created', { nome: 'Ana' }, { postId: 'p', actorUserId: 'u', nome: 'Ana' });
    repo.autorDoComentario.mockResolvedValue('pai');
    await uc.comentar('u', 'p', 'oi', 'c0');
    expect(avisos.publicar).toHaveBeenLastCalledWith('pai', 'comment.reply', { nome: 'Ana' }, { postId: 'p', actorUserId: 'u', nome: 'Ana' });
    avisos.publicar.mockClear();
    repo.autorDaPublicacao.mockResolvedValue('u');
    await uc.comentar('u', 'p', 'oi', null);
    repo.autorDaPublicacao.mockResolvedValue(null);
    await uc.comentar('u', 'p', 'oi', null);
    repo.comentar.mockResolvedValue('ausente');
    expect(await uc.comentar('u', 'p', 'oi', null)).toBe('ausente');
    expect(avisos.publicar).not.toHaveBeenCalled();
  });

  describe('avaliar', () => {
    it('valida nota e quantidade de mídias', async () => {
      expect(await uc.avaliar('u', 'l', 0, null, [foto()])).toBe('nota');
      expect(await uc.avaliar('u', 'l', 6, null, [foto()])).toBe('nota');
      expect(await uc.avaliar('u', 'l', 5, null, [])).toBe('midia');
      expect(await uc.avaliar('u', 'l', 5, null, Array.from({ length: 11 }, () => foto()))).toBe('midia');
    });

    it('recusa lugar ausente no catálogo', async () => {
      catalogo.garantirNoBanco.mockResolvedValueOnce(false);
      expect(await uc.avaliar('u', 'l', 5, null, [foto()])).toBe('lugar');
      expect(repo.avaliar).not.toHaveBeenCalled();
    });

    it('recusa mídia inválida sem gravar nada', async () => {
      expect(await uc.avaliar('u', 'l', 5, null, [foto({ mime: 'text/plain' })])).toBe('midia');
      const video = (extra: Record<string, unknown> = {}) => foto({ mime: 'video/mp4', ...extra });
      expect(await uc.avaliar('u', 'l', 5, null, [video({ bytes: Buffer.alloc(0) })])).toBe('midia');
      expect(await uc.avaliar('u', 'l', 5, null, [video({ bytes: Buffer.alloc(50 * 1024 * 1024 + 1) })])).toBe('midia');
      expect(repo.avaliar).not.toHaveBeenCalled();
    });

    it('normaliza width/height inválidos em vídeo e exige duração', async () => {
      repo.avaliar.mockResolvedValue({ id: 'p' });
      const video = (extra: Record<string, unknown> = {}) => foto({ mime: 'video/mp4', durationSeconds: 3, ...extra });
      expect(await uc.avaliar('u', 'l', 5, null, [video({ width: 0, height: 1.5 })])).toEqual({ id: 'p' });
      expect(repo.avaliar).toHaveBeenCalled();
      expect(await uc.avaliar('u', 'l', 5, null, [foto({ mime: 'video/mp4', width: 100, height: 100 })])).toBe('midia');
    });

    it('guarda foto e vídeo e envia a avaliação', async () => {
      repo.avaliar.mockResolvedValue({ id: 'p' });
      const r = await uc.avaliar('u', 'l', 4, 'bom', [foto(), foto({ mime: 'video/webm', durationSeconds: 5 })], {
        stopId: 's',
        markStopDone: true,
      });
      expect(r).toEqual({ id: 'p' });
      expect(repo.avaliar).toHaveBeenCalledWith(
        'u',
        'l',
        expect.objectContaining({
          rating: 4,
          reviewText: 'bom',
          stopId: 's',
          markStopDone: true,
          midias: [
            expect.objectContaining({ mediaType: 'photo' }),
            expect.objectContaining({ mediaType: 'video', durationSeconds: 5 }),
          ],
        }),
      );
      await uc.avaliar('u', 'l', 4, null, [foto()]);
      expect(repo.avaliar).toHaveBeenLastCalledWith('u', 'l', expect.objectContaining({ stopId: null, markStopDone: false }));
    });

    it('KAN-185: legenda > 500 e constraint PG viram 400 (não 500)', async () => {
      expect(await uc.avaliar('u', 'l', 5, 'x'.repeat(501), [foto()])).toBe('legenda');
      expect(repo.avaliar).not.toHaveBeenCalled();
      arquivos.guardar.mockResolvedValue(undefined);
      repo.avaliar.mockRejectedValueOnce(Object.assign(new Error('check'), { code: '23514' }));
      expect(await uc.avaliar('u', 'l', 5, null, [foto()])).toBe('midia');
      expect(arquivos.apagar).toHaveBeenCalled();
    });

    it('apaga os arquivos quando o repositório recusa ou falha', async () => {
      repo.avaliar.mockResolvedValueOnce('proibido');
      expect(await uc.avaliar('u', 'l', 4, null, [foto(), foto()])).toBe('proibido');
      expect(arquivos.apagar).toHaveBeenCalledTimes(2);
      arquivos.apagar.mockClear();
      repo.avaliar.mockRejectedValueOnce(new Error('db'));
      await expect(uc.avaliar('u', 'l', 4, null, [foto()])).rejects.toThrow('db');
      expect(arquivos.apagar).toHaveBeenCalledOnce();
    });

    it('KAN-185: MIME inválido recusa antes do storage; vídeo sem duração apaga o que já guardou', async () => {
      expect(await uc.avaliar('u', 'l', 4, null, [foto(), foto({ mime: 'text/plain' })])).toBe('midia');
      expect(arquivos.guardar).not.toHaveBeenCalled();
      expect(repo.avaliar).not.toHaveBeenCalled();

      expect(
        await uc.avaliar('u', 'l', 4, null, [
          foto(),
          foto({ mime: 'video/mp4', durationSeconds: null, bytes: Buffer.alloc(100) }),
        ]),
      ).toBe('midia');
      expect(arquivos.guardar).toHaveBeenCalledOnce();
      expect(arquivos.apagar).toHaveBeenCalledWith(arquivos.guardar.mock.calls[0][0]);
      expect(repo.avaliar).not.toHaveBeenCalled();
    });

    it('sem dimensões lê o tamanho real da foto; imagem ilegível cai em 1080x1080', async () => {
      const png = await sharp({ create: { width: 40, height: 30, channels: 3, background: '#fff' } }).png().toBuffer();
      repo.avaliar.mockResolvedValue({ id: 'p' });
      await uc.avaliar('u', 'l', 5, null, [foto({ bytes: png, width: Number.NaN, height: Number.NaN })]);
      expect(repo.avaliar.mock.lastCall![2].midias[0]).toMatchObject({ width: 40, height: 30 });
      expect(await uc.avaliar('u', 'l', 5, null, [foto({ bytes: Buffer.from('nao-e-imagem'), width: 0, height: 0 })])).toBe('midia');
    });

    it('recusa a legenda ofensiva antes de gravar arquivo', async () => {
      const resultado = await uc.avaliar('u', 'l', 5, 'que puta vista', [foto()]);
      expect(resultado).toBe('conteudo');
      expect(repo.avaliar).not.toHaveBeenCalled();
      expect(arquivos.guardar).not.toHaveBeenCalled();
      expect(catalogo.garantirNoBanco).not.toHaveBeenCalled();
    });

    it('foto acima de 1920 px é limitada a 1920', async () => {
      repo.avaliar.mockResolvedValue({ id: 'p' });
      await uc.avaliar('u', 'l', 5, null, [foto({ width: 5000, height: 4000 })]);
      expect(repo.avaliar.mock.lastCall![2].midias[0]).toMatchObject({ width: 1, height: 1, mime: 'image/webp' });
    });

    it('KAN-320: foto larga real é gravada em JPEG ≤ 1920', async () => {
      const larga = await sharp({ create: { width: 2500, height: 1000, channels: 3, background: '#48a' } }).jpeg().toBuffer();
      repo.avaliar.mockResolvedValue({ id: 'p' });
      await uc.avaliar('u', 'l', 5, null, [foto({ bytes: larga, mime: 'image/jpeg', width: 2500, height: 1000 })]);
      const midia = repo.avaliar.mock.lastCall![2].midias[0];
      expect(midia.width).toBeLessThanOrEqual(1920);
      expect(midia.height).toBeLessThanOrEqual(1920);
      expect(midia.mime).toBe('image/webp');
      expect(midia.byteSize).toBeLessThanOrEqual(1024 * 1024);
    });
  });

  describe('KAN-320 mídia avulsa + tokens', () => {
    const segredo = process.env.JWT_ACCESS_SECRET;

    beforeEach(() => {
      process.env.JWT_ACCESS_SECRET = 'segredo-de-teste-kan-320';
    });

    afterEach(() => {
      if (segredo === undefined) delete process.env.JWT_ACCESS_SECRET;
      else process.env.JWT_ACCESS_SECRET = segredo;
    });

    it('guarda JPEG pequeno e a review só referencia o token', async () => {
      const jpeg = await sharp({ create: { width: 20, height: 10, channels: 3, background: '#abc' } }).jpeg().toBuffer();
      const guardada = await uc.guardarMidiaAvulsa('user-1', { bytes: jpeg, mime: 'image/jpeg', width: 20, height: 10 });
      expect(guardada).toMatchObject({ mime: 'image/webp', mediaType: 'photo', width: 20, height: 10 });
      if (typeof guardada === 'string') throw new Error(guardada);
      expect(guardada.byteSize).toBeLessThanOrEqual(1024 * 1024);
      expect(arquivos.guardar).toHaveBeenCalledOnce();
      repo.avaliar.mockResolvedValue({ id: 'p' });
      const r = await uc.avaliarPorTokens('user-1', 'lugar', 5, 'oi', [{ id: guardada.id, token: guardada.token }]);
      expect(r).toEqual({ id: 'p' });
      expect(arquivos.guardar).toHaveBeenCalledOnce();
      expect(repo.avaliar.mock.lastCall![2].midias[0]).toMatchObject({
        mediaType: 'photo',
        mime: 'image/webp',
        width: 20,
        height: 10,
        storageKey: expect.stringContaining(`comunidade/pendentes/user-1/${guardada.id}.`),
      });
    });

    it('rejeita token inválido, de outro usuário e mídia que não é foto', async () => {
      expect(await uc.avaliarPorTokens('user-1', 'lugar', 5, null, [{ id: 'x', token: 'nope' }])).toBe('midia');
      expect(arquivos.guardar).not.toHaveBeenCalled();
      const jpeg = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#fff' } }).jpeg().toBuffer();
      const guardada = await uc.guardarMidiaAvulsa('user-1', { bytes: jpeg, mime: 'image/jpeg', width: 8, height: 8 });
      if (typeof guardada === 'string') throw new Error(guardada);
      expect(await uc.avaliarPorTokens('user-2', 'lugar', 5, null, [{ id: guardada.id, token: guardada.token }])).toBe('midia');
      expect(await uc.guardarMidiaAvulsa('user-1', { bytes: Buffer.from('x'), mime: 'text/plain', width: 1, height: 1 })).toBe('midia');
    });

    it('KAN-321: a mesma Idempotency-Key publica uma vez só', async () => {
      const dados = new Map<string, string>();
      const loja: LojaIdempotencia = {
        get: async (chave) => dados.get(chave) ?? null,
        async setNx(chave, valor) {
          if (dados.has(chave)) return false;
          dados.set(chave, valor);
          return true;
        },
        async set(chave, valor) {
          dados.set(chave, valor);
        },
        async del(chave) {
          dados.delete(chave);
        },
      };
      usarLojaIdempotencia(loja);
      try {
        const jpeg = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#abc' } }).jpeg().toBuffer();
        const guardada = await uc.guardarMidiaAvulsa('user-1', { bytes: jpeg, mime: 'image/jpeg', width: 8, height: 8 });
        if (typeof guardada === 'string') throw new Error(guardada);
        repo.avaliar.mockResolvedValue({ id: 'p-unico' });
        const chave = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
        const refs = [{ id: guardada.id, token: guardada.token }];
        const a = await uc.avaliarPorTokens('user-1', 'lugar', 5, 'oi', refs, { idempotencyKey: chave });
        const b = await uc.avaliarPorTokens('user-1', 'lugar', 5, 'oi', refs, { idempotencyKey: chave });
        const c = await uc.avaliarPorTokens('user-1', 'lugar', 5, 'oi', refs, { idempotencyKey: chave });
        expect(repo.avaliar).toHaveBeenCalledTimes(1);
        expect(a).toEqual({ id: 'p-unico' });
        expect(b).toEqual(a);
        expect(c).toEqual(a);
      } finally {
        usarLojaIdempotencia(undefined);
      }
    });

    it('foto 3000 px fica com lado ≤ 1920 e ≤ 1 MB', async () => {
      const jpeg = await sharp({ create: { width: 3000, height: 1000, channels: 3, background: '#123456' } }).jpeg({ quality: 90 }).toBuffer();
      const guardada = await uc.guardarMidiaAvulsa('u', { bytes: jpeg, mime: 'image/jpeg', width: 3000, height: 1000 });
      expect(typeof guardada).not.toBe('string');
      if (typeof guardada === 'string') return;
      expect(guardada.width).toBeLessThanOrEqual(1920);
      expect(guardada.height).toBeLessThanOrEqual(1920);
      expect(guardada.byteSize).toBeLessThanOrEqual(1024 * 1024);
      expect(guardada.mime).toBe('image/webp');
    });
  });

  it('KAN-324: legenda longa não chega no repositório e a válida segue', async () => {
    expect(await uc.editar('u', 'p', { content: 'x'.repeat(501) })).toBe('legenda');
    expect(repo.editar).not.toHaveBeenCalled();
    expect(await uc.editar('u', 'p', { rating: 9 })).toBe('nota');
    repo.editar.mockResolvedValue({ id: 'p' });
    await uc.editar('u', 'p', { content: '  nova  ', rating: 4, mediaOrder: ['m'] });
    expect(repo.editar).toHaveBeenCalledWith('u', 'p', { content: 'nova', rating: 4, mediaOrder: ['m'] });
    repo.meusPosts.mockResolvedValue([]);
    repo.mencoes.mockResolvedValue([{ id: 'm' }]);
    repo.apagar.mockResolvedValue('ok');
    expect(await uc.meusPosts('u', '1', '10')).toEqual([]);
    expect(repo.meusPosts).toHaveBeenCalledWith('u', { page: 1, pageSize: 10 });
    expect(await uc.mencoes('u')).toEqual([{ id: 'm' }]);
    expect(await uc.apagar('u', 'p')).toBe('ok');
  });

  describe('KAN-420: normalizacao HEIC/WebP, remocao de EXIF GPS, limites e Cache-Control', () => {
    it('AC-O1 & AC-D1: guardarMidiaAvulsa converte JPEG/HEIC com EXIF GPS para WebP limpo e grava com Cache-Control imutavel', async () => {
      const heifComGps = await sharp({ create: { width: 160, height: 90, channels: 3, background: '#114488' } })
        .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '38/1 43/1 0/1', GPSLongitudeRef: 'W', GPSLongitude: '9/1 8/1 0/1' } })
        .heif({ compression: 'av1' })
        .toBuffer();
      const res = await uc.guardarMidiaAvulsa('user-1', { bytes: heifComGps, mime: 'image/heic', width: 160, height: 90 });
      expect(typeof res).not.toBe('string');
      if (typeof res === 'string') return;
      expect(res.mime).toBe('image/webp');
      expect(arquivos.guardar).toHaveBeenCalledOnce();
      const [chave, bytesSalvos, mimeSalvo, opcoes] = arquivos.guardar.mock.calls[0];
      expect(chave).toMatch(/.webp$/);
      expect(mimeSalvo).toBe('image/webp');
      expect(opcoes).toEqual({ cacheControl: CACHE_CONTROL_MIDIA_IMUTAVEL });
      const meta = await sharp(bytesSalvos).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.exif).toBeUndefined();
    });

    it('AC-O1 & AC-D1: anexar remove EXIF GPS, aplica orientacao, salva WebP e aplica Cache-Control no GCS', async () => {
      repo.anexar.mockResolvedValue({ id: 'post-1' });
      const jpegComGps = await sharp({ create: { width: 120, height: 60, channels: 3, background: '#993322' } })
        .withExif({ IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '23/1 33/1 0/1' } })
        .withMetadata({ orientation: 6 })
        .jpeg()
        .toBuffer();
      const res = await uc.anexar('u', 'post-1', { bytes: jpegComGps, mime: 'image/jpeg', width: 120, height: 60 });
      expect(res).toEqual({ id: 'post-1' });
      const [, bytesSalvos, mimeSalvo, opcoes] = arquivos.guardar.mock.calls[0];
      expect(mimeSalvo).toBe('image/webp');
      expect(opcoes).toEqual({ cacheControl: CACHE_CONTROL_MIDIA_IMUTAVEL });
      const meta = await sharp(bytesSalvos).metadata();
      expect(meta.format).toBe('webp');
      expect(meta.width).toBe(60);
      expect(meta.height).toBe(120);
      expect(meta.exif).toBeUndefined();
    });

    it('AC-O2: avaliar rejeita lote com foto corrompida ou excedendo limite SEM gravar arquivos parciais no GCS', async () => {
      const valida = await sharp({ create: { width: 40, height: 40, channels: 3, background: '#0a0' } }).jpeg().toBuffer();
      const invalida = Buffer.from('nao-e-heic-valido');
      expect(await uc.avaliar('u', 'l', 5, null, [
        { bytes: valida, mime: 'image/jpeg', width: 40, height: 40 },
        { bytes: invalida, mime: 'image/heic', width: 40, height: 40 },
      ])).toBe('midia');
      expect(arquivos.guardar).not.toHaveBeenCalled();

      expect(await uc.avaliar('u', 'l', 5, null, [
        { bytes: valida, mime: 'image/jpeg', width: 40, height: 40 },
        { bytes: Buffer.alloc(15 * 1024 * 1024 + 1), mime: 'image/jpeg', width: 40, height: 40 },
      ])).toBe('midia');
      expect(arquivos.guardar).not.toHaveBeenCalled();
    });
  });
});
