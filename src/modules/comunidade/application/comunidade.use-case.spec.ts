import sharp from 'sharp';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogoUseCase } from '../../catalogo/application/catalogo.use-case';
import { ComunidadeUseCase } from './comunidade.use-case';

const foto = (extra: Record<string, unknown> = {}) => ({ bytes: Buffer.from('x'), mime: 'image/png', width: 100, height: 100, ...extra });

describe('ComunidadeUseCase', () => {
  const repo = {
    feed: vi.fn(), criar: vi.fn(), anexar: vi.fn(), salvar: vi.fn(), curtir: vi.fn(), registrarView: vi.fn(), nomeDe: vi.fn(), comentarios: vi.fn(),
    comentar: vi.fn(), autorDoComentario: vi.fn(), autorDaPublicacao: vi.fn(), apagarComentario: vi.fn(), curtirComentario: vi.fn(),
    seguir: vi.fn(), deixarDeSeguir: vi.fn(), responderPedido: vi.fn(), bloquear: vi.fn(), silenciar: vi.fn(), avaliar: vi.fn(),
    categorias: vi.fn(), denunciar: vi.fn(),
  };
  const arquivos = { guardar: vi.fn(), apagar: vi.fn() };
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
    expect(explicitos.map((p) => p.index).sort()).toEqual([0, 1, 2, 3]);
    expect(explicitos.find((p) => p.index === 3)?.param).toBe(CatalogoUseCase);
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
      ['grande demais', foto({ bytes: Buffer.alloc(10 * 1024 * 1024 + 1) })],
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
      expect(repo.anexar).toHaveBeenCalledWith('u', 'p', expect.objectContaining({ width: 1920, height: 100 }));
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
    expect(avisos.publicar).toHaveBeenCalledWith('autor', 'post.liked', { nome: 'Ana' }, { postId: 'p' });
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
    expect(avisos.publicar).toHaveBeenLastCalledWith('dono', 'comment.created', { nome: 'Ana' }, { postId: 'p' });
    repo.autorDoComentario.mockResolvedValue('pai');
    await uc.comentar('u', 'p', 'oi', 'c0');
    expect(avisos.publicar).toHaveBeenLastCalledWith('pai', 'comment.reply', { nome: 'Ana' }, { postId: 'p' });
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
      await uc.avaliar('u', 'l', 5, null, [foto({ bytes: Buffer.from('não é imagem'), width: 0, height: 0 })]);
      expect(repo.avaliar.mock.lastCall![2].midias[0]).toMatchObject({ width: 1080, height: 1080 });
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
      expect(repo.avaliar.mock.lastCall![2].midias[0]).toMatchObject({ width: 1920, height: 1920 });
    });
  });
});
