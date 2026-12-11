import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chaveCapaPadrao } from '../../domain/capas-padrao';
import { PerfilInvalidoError } from '../../domain/perfil';
import { UsernameEmUsoError } from '../../domain/ports/perfil-repositorio.port';
import {
  AvatarInvalidoError,
  CapaPadraoInvalidaError,
  LIMITE_AVATAR_BYTES,
  PerfilAusenteError,
  PerfilUseCase,
  visibilidadeDe,
} from './perfil.use-case';

const perfil = (extra: Record<string, unknown> = {}) => ({
  userId: 'u1', displayName: 'Ana', username: 'ana', homeCity: 'SP', websiteUrl: 'https://a', bio: 'bio',
  avatarStorageKey: null as string | null, coverStorageKey: null as string | null, visibility: 'public' as 'public' | 'private', ...extra,
});

const storage = { bucket: 'users', bucketPlaces: 'places' };

describe('PerfilUseCase', () => {
  const perfis = {
    buscarPorUsuario: vi.fn(),
    buscarPorUsername: vi.fn(),
    salvar: vi.fn(),
    segue: vi.fn(),
    pedidoPendente: vi.fn(async () => false),
    jornada: vi.fn(),
    bloqueioEntre: vi.fn(async () => 'nenhum' as const),
  };
  const armazenamento = { guardar: vi.fn(), apagar: vi.fn(), ler: vi.fn() };
  const preparador = { preparar: vi.fn() };
  let uc: PerfilUseCase;

  beforeEach(() => {
    for (const m of [...Object.values(perfis), ...Object.values(armazenamento), preparador.preparar]) m.mockReset();
    armazenamento.apagar.mockResolvedValue(undefined);
    perfis.bloqueioEntre.mockResolvedValue('nenhum');
    perfis.pedidoPendente.mockResolvedValue(false);
    perfis.segue.mockResolvedValue(false);
    perfis.jornada.mockResolvedValue({ seguidores: 2, seguindo: 1, posts: 4, viagens: 6, cidades: 3, lugares: 8, km: 120 });
    uc = new PerfilUseCase(perfis as never, armazenamento as never, preparador as never, storage as never);
  });

  it('mostra o meu perfil completo e falha se não existe', async () => {
    perfis.buscarPorUsuario.mockResolvedValueOnce(perfil({
      avatarStorageKey: 'a',
      coverStorageKey: chaveCapaPadrao('roma_coliseu'),
      visibility: 'private',
    }));
    expect(await uc.meu('u1')).toMatchObject({
      id: 'u1', nome: 'Ana', usuario: 'ana', cidade: 'SP', visibilidade: 'privado',
      temAvatar: true, temCapa: true, capaPadraoId: 'roma_coliseu', conteudoVisivel: true,
      jornada: { seguidores: 2, seguindo: 1, posts: 4, viagens: 6, cidades: 3, lugares: 8, km: 120 },
    });
    perfis.buscarPorUsuario.mockResolvedValueOnce(null);
    await expect(uc.meu('u1')).rejects.toBeInstanceOf(PerfilAusenteError);
  });

  describe('editar', () => {
    it('salva a edição', async () => {
      perfis.buscarPorUsuario.mockResolvedValue(perfil());
      perfis.buscarPorUsername.mockResolvedValue(null);
      const r = await uc.editar('u1', { displayName: 'Ana Lima', username: '@analima' });
      expect(r).toMatchObject({ nome: 'Ana Lima', usuario: 'analima' });
      expect(perfis.salvar).toHaveBeenCalledOnce();
      perfis.buscarPorUsername.mockResolvedValue(perfil());
      await uc.editar('u1', { bio: 'nova' });
    });

    it('recusa username de outra pessoa e dados inválidos', async () => {
      perfis.buscarPorUsuario.mockResolvedValue(perfil());
      perfis.buscarPorUsername.mockResolvedValue(perfil({ userId: 'outro' }));
      await expect(uc.editar('u1', { username: 'outro' })).rejects.toBeInstanceOf(UsernameEmUsoError);
      await expect(uc.editar('u1', { bio: 'x'.repeat(200) })).rejects.toBeInstanceOf(PerfilInvalidoError);
      await expect(uc.editar('u1', { username: 'com espaço' })).rejects.toBeInstanceOf(PerfilInvalidoError);
    });
  });

  describe('publicar e leitura de imagens', () => {
    it('perfil público é visível; privado só para o dono ou quem segue', async () => {
      perfis.buscarPorUsername.mockResolvedValue(perfil());
      expect(await uc.publicar('@ana', null)).toMatchObject({ conteudoVisivel: true });
      perfis.buscarPorUsername.mockResolvedValue(perfil({ visibility: 'private' }));
      expect(await uc.publicar('ana', 'u1')).toMatchObject({ conteudoVisivel: true });
      expect(await uc.publicar('ana', null)).toMatchObject({ conteudoVisivel: false, cidade: null, temAvatar: false, visibilidade: 'privado' });
      perfis.segue.mockResolvedValueOnce(true);
      expect(await uc.publicar('ana', 'u2')).toMatchObject({ conteudoVisivel: true });
      perfis.segue.mockResolvedValueOnce(false);
      expect(await uc.publicar('ana', 'u2')).toMatchObject({ conteudoVisivel: false });
      perfis.buscarPorUsername.mockResolvedValue(null);
      await expect(uc.publicar('ana', null)).rejects.toBeInstanceOf(PerfilAusenteError);
    });

    it('KAN-317: perfil privado devolve pedido e contagens, sem e-mail', async () => {
      perfis.buscarPorUsername.mockResolvedValue(perfil({ visibility: 'private' }));
      perfis.segue.mockResolvedValueOnce(false);
      perfis.pedidoPendente.mockResolvedValueOnce(true);
      const visivel = await uc.publicar('ana', 'u2');
      expect(visivel).toMatchObject({
        conteudoVisivel: false,
        seguindo: false,
        pedido: true,
        bloqueei: false,
        seguidores: 2,
        seguindoContagem: 1,
        posts: 4,
        bio: null,
      });
      expect(visivel).not.toHaveProperty('email');
    });

    it('KAN-328: bloqueio esconde o perfil nos dois sentidos; quem bloqueou ainda lê o avatar', async () => {
      perfis.buscarPorUsername.mockResolvedValue(perfil({ avatarStorageKey: 'k' }));
      perfis.bloqueioEntre.mockResolvedValueOnce('bloqueei');
      expect(await uc.publicar('ana', 'u2')).toMatchObject({ conteudoVisivel: false, bio: null });
      perfis.bloqueioEntre.mockResolvedValueOnce('bloqueei');
      armazenamento.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'image/png' });
      expect(await uc.lerAvatar('ana', 'u2')).toMatchObject({ mime: 'image/png' });
      perfis.bloqueioEntre.mockResolvedValueOnce('bloqueou');
      await expect(uc.lerAvatar('ana', 'u2')).rejects.toBeInstanceOf(PerfilAusenteError);
    });

    it.each([
      ['lerAvatar', 'avatarStorageKey'],
      ['lerCapa', 'coverStorageKey'],
    ] as const)('%s respeita existência, visibilidade e arquivo', async (metodo, campo) => {
      perfis.buscarPorUsername.mockResolvedValueOnce(null);
      await expect(uc[metodo]('ana', null)).rejects.toBeInstanceOf(PerfilAusenteError);
      perfis.buscarPorUsername.mockResolvedValueOnce(perfil());
      await expect(uc[metodo]('ana', null)).rejects.toBeInstanceOf(PerfilAusenteError);
      perfis.buscarPorUsername.mockResolvedValueOnce(perfil({ [campo]: 'k', visibility: 'private' }));
      await expect(uc[metodo]('ana', null)).rejects.toBeInstanceOf(PerfilAusenteError);
      perfis.buscarPorUsername.mockResolvedValue(perfil({ [campo]: 'k' }));
      armazenamento.ler.mockResolvedValueOnce(null);
      await expect(uc[metodo]('@ana', null)).rejects.toBeInstanceOf(PerfilAusenteError);
      armazenamento.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'image/png' });
      expect(await uc[metodo]('ana', null)).toMatchObject({ mime: 'image/png' });
    });

    it('lerCapa usa bucket de places para capa default', async () => {
      const chave = chaveCapaPadrao('london_big_ben');
      perfis.buscarPorUsername.mockResolvedValue(perfil({ coverStorageKey: chave }));
      armazenamento.ler.mockResolvedValue({ bytes: Buffer.from('x'), mime: 'image/jpeg' });
      await uc.lerCapa('ana', null);
      expect(armazenamento.ler).toHaveBeenCalledWith(chave, { bucket: 'places' });
    });
  });

  describe('avatar', () => {
    it('recusa arquivo grande, tipo que o preparador não aceita e perfil ausente', async () => {
      await expect(uc.definirAvatar('u1', Buffer.alloc(LIMITE_AVATAR_BYTES + 1), 'image/png')).rejects.toMatchObject({ motivo: 'tamanho' });
      perfis.buscarPorUsuario.mockResolvedValueOnce(null);
      await expect(uc.definirAvatar('u1', Buffer.from('x'), 'image/png')).rejects.toBeInstanceOf(PerfilAusenteError);
      perfis.buscarPorUsuario.mockResolvedValue(perfil());
      preparador.preparar.mockRejectedValueOnce(new Error('formato'));
      await expect(uc.definirAvatar('u1', Buffer.from('x'), 'text/plain')).rejects.toBeInstanceOf(AvatarInvalidoError);
    });

    it('guarda o avatar novo e apaga o antigo; desfaz se salvar falhar', async () => {
      perfis.buscarPorUsuario.mockResolvedValue(perfil({ avatarStorageKey: 'antigo' }));
      preparador.preparar.mockResolvedValue({ bytes: Buffer.from('p'), mime: 'image/webp' });
      await uc.definirAvatar('u1', Buffer.from('x'), 'image/png');
      expect(armazenamento.apagar).toHaveBeenCalledWith('antigo', { bucket: 'users' });
      expect(armazenamento.guardar).toHaveBeenCalledWith(
        expect.stringMatching(/^avatars\/u1\//),
        expect.any(Buffer),
        'image/webp',
        { bucket: 'users' },
      );
      expect(perfis.salvar).toHaveBeenCalledWith(expect.objectContaining({ avatarStorageKey: expect.stringMatching(/^avatars\/u1\//) }));
      armazenamento.apagar.mockClear();
      perfis.buscarPorUsuario.mockResolvedValue(perfil());
      await uc.definirAvatar('u1', Buffer.from('x'), 'image/png');
      expect(armazenamento.apagar).not.toHaveBeenCalled();
      perfis.salvar.mockRejectedValueOnce(new Error('db'));
      armazenamento.apagar.mockRejectedValueOnce(new Error('x'));
      await expect(uc.definirAvatar('u1', Buffer.from('x'), 'image/png')).rejects.toThrow('db');
      expect(armazenamento.apagar).toHaveBeenCalledOnce();
    });
  });

  describe('capa', () => {
    it('valida tamanho e tipo', async () => {
      await expect(uc.definirCapa('u1', Buffer.alloc(0), 'image/png')).rejects.toMatchObject({ motivo: 'tamanho' });
      await expect(uc.definirCapa('u1', Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png')).rejects.toMatchObject({ motivo: 'tamanho' });
      await expect(uc.definirCapa('u1', Buffer.from('x'), 'image/gif')).rejects.toMatchObject({ motivo: 'tipo' });
      perfis.buscarPorUsuario.mockResolvedValueOnce(null);
      await expect(uc.definirCapa('u1', Buffer.from('x'), 'image/png')).rejects.toBeInstanceOf(PerfilAusenteError);
    });

    it('guarda a capa nova no bucket users, apaga upload antigo e não apaga default', async () => {
      perfis.buscarPorUsuario.mockResolvedValue(perfil({ coverStorageKey: 'antiga' }));
      await uc.definirCapa('u1', Buffer.from('x'), 'image/jpeg');
      expect(armazenamento.guardar).toHaveBeenCalledWith(
        expect.stringMatching(/^covers\/u1\//),
        expect.any(Buffer),
        'image/jpeg',
        { bucket: 'users' },
      );
      expect(armazenamento.apagar).toHaveBeenCalledWith('antiga', { bucket: 'users' });
      armazenamento.apagar.mockClear();
      perfis.buscarPorUsuario.mockResolvedValue(perfil({ coverStorageKey: chaveCapaPadrao('roma_coliseu') }));
      await uc.definirCapa('u1', Buffer.from('x'), 'image/webp');
      expect(armazenamento.apagar).not.toHaveBeenCalled();
      perfis.salvar.mockRejectedValueOnce(new Error('db'));
      await expect(uc.definirCapa('u1', Buffer.from('x'), 'image/png')).rejects.toThrow('db');
      expect(armazenamento.apagar).toHaveBeenCalledOnce();
    });

    it('lista e escolhe capa padrao; recusa id inválido ou ausente no storage', async () => {
      expect(uc.listarCapasPadrao()).toHaveLength(5);
      await expect(uc.escolherCapaPadrao('u1', 'paris')).rejects.toBeInstanceOf(CapaPadraoInvalidaError);
      perfis.buscarPorUsuario.mockResolvedValue(perfil({ coverStorageKey: 'covers/u1/old' }));
      armazenamento.ler.mockResolvedValueOnce(null);
      await expect(uc.escolherCapaPadrao('u1', 'roma_coliseu')).rejects.toBeInstanceOf(CapaPadraoInvalidaError);
      armazenamento.ler.mockResolvedValue({ bytes: Buffer.from('x'), mime: 'image/jpeg' });
      await uc.escolherCapaPadrao('u1', 'roma_coliseu');
      expect(perfis.salvar).toHaveBeenCalledWith(expect.objectContaining({
        coverStorageKey: chaveCapaPadrao('roma_coliseu'),
      }));
      expect(armazenamento.apagar).toHaveBeenCalledWith('covers/u1/old', { bucket: 'users' });
      armazenamento.ler.mockResolvedValue({ bytes: Buffer.from('x'), mime: 'image/jpeg' });
      expect(await uc.lerCapaPadrao('sydney_opera_house')).toMatchObject({ mime: 'image/jpeg' });
      await expect(uc.lerCapaPadrao('x')).rejects.toBeInstanceOf(CapaPadraoInvalidaError);
    });
  });

  it('converte a visibilidade da API para o domínio', () => {
    expect(visibilidadeDe('publico')).toBe('public');
    expect(visibilidadeDe('privado')).toBe('private');
    expect(visibilidadeDe(undefined)).toBeUndefined();
  });
});
