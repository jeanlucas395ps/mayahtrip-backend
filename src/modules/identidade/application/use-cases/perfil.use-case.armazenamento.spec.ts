import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chaveCapaPadrao } from '../../domain/capas-padrao';
import { CapaPadraoInvalidaError, PerfilUseCase } from './perfil.use-case';

const perfil = (extra: Record<string, unknown> = {}) => ({
  userId: 'u1', displayName: 'Ana', username: 'ana', homeCity: null, websiteUrl: null, bio: null,
  avatarStorageKey: null as string | null, coverStorageKey: null as string | null, visibility: 'public' as const, ...extra,
});

/** Falhas ao limpar arquivos antigos e fallbacks de bucket: o perfil nunca deve falhar por causa disso. */
describe('PerfilUseCase — armazenamento', () => {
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
  const montar = (storage: { bucket: string; bucketPlaces: string }) => new PerfilUseCase(perfis as never, armazenamento as never, preparador as never, storage as never);

  beforeEach(() => {
    for (const mock of [...Object.values(perfis), ...Object.values(armazenamento), preparador.preparar]) mock.mockReset();
    armazenamento.guardar.mockResolvedValue(undefined);
    armazenamento.apagar.mockRejectedValue(new Error('gcs fora'));
    perfis.salvar.mockResolvedValue(undefined);
    preparador.preparar.mockResolvedValue({ bytes: Buffer.from('p'), mime: 'image/jpeg' });
  });

  it('trocar o avatar segue em frente mesmo se apagar o antigo falhar', async () => {
    perfis.buscarPorUsuario.mockResolvedValue(perfil({ avatarStorageKey: 'avatars/u1/antigo' }));
    await expect(montar({ bucket: 'users', bucketPlaces: 'places' }).definirAvatar('u1', Buffer.from('x'), 'image/png')).resolves.toMatchObject({ avatarVersao: expect.any(String) });
    expect(armazenamento.apagar).toHaveBeenCalledWith('avatars/u1/antigo', { bucket: 'users' });
  });

  it('trocar a capa segue em frente mesmo se apagar a antiga falhar', async () => {
    perfis.buscarPorUsuario.mockResolvedValue(perfil({ coverStorageKey: 'covers/u1/antiga' }));
    await expect(montar({ bucket: 'users', bucketPlaces: 'places' }).definirCapa('u1', Buffer.from('x'), 'image/png')).resolves.toBeUndefined();
    expect(armazenamento.apagar).toHaveBeenCalledWith('covers/u1/antiga', { bucket: 'users' });
  });

  it('escolher capa padrão apaga o upload anterior sem quebrar se a limpeza falhar', async () => {
    perfis.buscarPorUsuario.mockResolvedValue(perfil({ coverStorageKey: 'covers/u1/antiga' }));
    armazenamento.ler.mockResolvedValue({ bytes: Buffer.from('x'), mime: 'image/jpeg' });
    await montar({ bucket: 'users', bucketPlaces: 'places' }).escolherCapaPadrao('u1', 'roma_coliseu');
    expect(armazenamento.ler).toHaveBeenCalledWith(chaveCapaPadrao('roma_coliseu'), { bucket: 'places' });
    expect(perfis.salvar).toHaveBeenCalledWith(expect.objectContaining({ coverStorageKey: chaveCapaPadrao('roma_coliseu') }));
    expect(armazenamento.apagar).toHaveBeenCalledWith('covers/u1/antiga', { bucket: 'users' });
  });

  it('só um bucket configurado serve para usuários e lugares (um cai no outro)', async () => {
    perfis.buscarPorUsuario.mockResolvedValue(perfil());
    await montar({ bucket: '', bucketPlaces: 'so-places' }).definirCapa('u1', Buffer.from('x'), 'image/png');
    expect(armazenamento.guardar).toHaveBeenLastCalledWith(expect.any(String), expect.any(Buffer), 'image/png', { bucket: 'so-places' });
    armazenamento.ler.mockResolvedValue({ bytes: Buffer.from('x'), mime: 'image/jpeg' });
    await montar({ bucket: 'so-users', bucketPlaces: '' }).lerCapaPadrao('roma_coliseu');
    expect(armazenamento.ler).toHaveBeenLastCalledWith(chaveCapaPadrao('roma_coliseu'), { bucket: 'so-users' });
  });

  it('ler capa padrão: id desconhecido ou arquivo ausente no bucket é inválido; existente devolve o arquivo', async () => {
    const uc = montar({ bucket: 'u', bucketPlaces: 'p' });
    await expect(uc.lerCapaPadrao('nao-existe')).rejects.toBeInstanceOf(CapaPadraoInvalidaError);
    armazenamento.ler.mockResolvedValueOnce(null);
    await expect(uc.lerCapaPadrao('roma_coliseu')).rejects.toBeInstanceOf(CapaPadraoInvalidaError);
    armazenamento.ler.mockResolvedValueOnce({ bytes: Buffer.from('ok'), mime: 'image/jpeg' });
    expect(await uc.lerCapaPadrao('roma_coliseu')).toEqual({ bytes: Buffer.from('ok'), mime: 'image/jpeg' });
  });

  it('KAN-411: definirAvatar retorna avatarVersao unico por upload e meu() expoe a mesma versao', async () => {
    let salvo = perfil({ avatarStorageKey: null });
    perfis.buscarPorUsuario.mockImplementation(async () => salvo);
    perfis.salvar.mockImplementation(async (novo) => {
      salvo = novo;
    });
    const uc = montar({ bucket: 'users', bucketPlaces: 'places' });

    expect((await uc.meu('u1')).avatarVersao).toBeNull();
    const r1 = await uc.definirAvatar('u1', Buffer.from('a'), 'image/jpeg');
    const r2 = await uc.definirAvatar('u1', Buffer.from('b'), 'image/jpeg');
    expect(r1.avatarVersao).toBeTruthy();
    expect(r2.avatarVersao).toBeTruthy();
    expect(r2.avatarVersao).not.toBe(r1.avatarVersao);
    expect((await uc.meu('u1')).avatarVersao).toBe(r2.avatarVersao);
  });
});
