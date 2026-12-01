import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogoAdminUseCase } from './catalogo-admin.use-case';

const imagem = Buffer.from('x');

const lugar = (extra: Record<string, unknown> = {}) => ({
  slug: ' s ',
  name: ' Nome ',
  description: '  ',
  cityId: null,
  latitude: null,
  longitude: null,
  websiteUrl: ' https://x ',
  phone: ' 1 ',
  status: 'active',
  translations: [{ locale: 'en', name: ' N ', description: ' ' }, { locale: 'es', name: ' ', description: ' ' }],
  categoryIds: ['a', 'a', 'b'],
  addresses: [],
  openingHours: [],
  prices: [{ currency: 'BRL', priceLevel: 1, minimumPrice: 1, maximumPrice: 2 }],
  visitInformation: [],
  externalReferences: [{ provider: ' google ', externalId: ' 1 ', externalUrl: ' ', providerMetadata: null }],
  ...extra,
});

describe('CatalogoAdminUseCase', () => {
  const repo = {
    listar: vi.fn(), buscarCidades: vi.fn(), listarPaises: vi.fn(), salvarPais: vi.fn(), listarCidadesAdmin: vi.fn(), salvarCidade: vi.fn(),
    obterPais: vi.fn(), definirCapaPais: vi.fn(), obterCidade: vi.fn(), definirCapaCidade: vi.fn(), ficha: vi.fn(), salvar: vi.fn(),
    arquivar: vi.fn(), unificar: vi.fn(), categorias: vi.fn(), salvarCategoria: vi.fn(), excluirCategoria: vi.fn(), caminhoMidia: vi.fn(),
    adicionarMidia: vi.fn(), removerMidia: vi.fn(), listarRelevantes: vi.fn(), adicionarRelevante: vi.fn(), removerRelevante: vi.fn(),
  };
  const arquivos = { guardar: vi.fn(), apagar: vi.fn() };
  let uc: CatalogoAdminUseCase;

  beforeEach(() => {
    for (const m of [...Object.values(repo), ...Object.values(arquivos)]) m.mockReset();
    uc = new CatalogoAdminUseCase(repo as never, arquivos as never, { bucketPlaces: 'places', bucket: 'geral' } as never);
  });

  it('lista lugares validando o status e a página', async () => {
    expect(await uc.listar('x', 'rascunho', '1')).toBe('invalido');
    await uc.listar(' q ', 'active', '3');
    expect(repo.listar).toHaveBeenLastCalledWith('q', 'active', 3, 10);
    await uc.listar(undefined, undefined, 'abc');
    expect(repo.listar).toHaveBeenLastCalledWith('', null, 1, 10);
    await uc.listar('x', ' archived ', undefined);
    expect(repo.listar).toHaveBeenLastCalledWith('x', 'archived', 1, 10);
  });

  it('delegar buscas de geografia com limites', async () => {
    await uc.buscarCidades(' Rio ');
    expect(repo.buscarCidades).toHaveBeenCalledWith('Rio');
    await uc.buscarCidades(undefined);
    expect(repo.buscarCidades).toHaveBeenLastCalledWith('');
    await uc.listarPaises(' br ', '2');
    expect(repo.listarPaises).toHaveBeenCalledWith('br', 2, 50);
    await uc.listarPaises(undefined, undefined);
    expect(repo.listarPaises).toHaveBeenLastCalledWith('', 1, 50);
    await uc.listarCidadesAdmin(' sp ', ' c1 ', '4');
    expect(repo.listarCidadesAdmin).toHaveBeenCalledWith('sp', 'c1', 4, 50);
    await uc.listarCidadesAdmin(undefined, undefined, undefined);
    expect(repo.listarCidadesAdmin).toHaveBeenLastCalledWith('', null, 1, 50);
  });

  it('salva país e cidade preenchendo nulos', async () => {
    await uc.salvarPais(null, { name: 'Brasil' });
    expect(repo.salvarPais).toHaveBeenCalledWith(null, { name: 'Brasil', iso2: null, iso3: null, isPopular: undefined, popularSort: undefined });
    await uc.salvarPais('p', { name: 'B', iso2: 'BR', iso3: 'BRA', isPopular: true, popularSort: 1 });
    expect(repo.salvarPais).toHaveBeenLastCalledWith('p', { name: 'B', iso2: 'BR', iso3: 'BRA', isPopular: true, popularSort: 1 });
    await uc.salvarCidade(null, { name: 'SP', countryId: 'c' });
    expect(repo.salvarCidade).toHaveBeenCalledWith(null, { name: 'SP', countryId: 'c', latitude: null, longitude: null, isPopular: undefined, popularSort: undefined });
    await uc.salvarCidade('x', { name: 'SP', countryId: 'c', latitude: 1, longitude: 2, isPopular: true, popularSort: 3 });
    expect(repo.salvarCidade).toHaveBeenLastCalledWith('x', expect.objectContaining({ latitude: 1, longitude: 2 }));
  });

  describe('capas', () => {
    it('capa do país valida mídia, existência e apaga se a gravação falha', async () => {
      expect(await uc.capaPais('p', imagem, 'video/mp4')).toBe('invalido');
      expect(await uc.capaPais('p', Buffer.alloc(0), 'image/png')).toBe('invalido');
      expect(await uc.capaPais('p', Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png')).toBe('invalido');
      repo.obterPais.mockResolvedValueOnce(null);
      expect(await uc.capaPais('p', imagem, 'image/png')).toBe('ausente');
      repo.obterPais.mockResolvedValue({ name: 'São Tomé e Príncipe' });
      repo.definirCapaPais.mockResolvedValueOnce('ausente');
      expect(await uc.capaPais('p', imagem, 'image/webp')).toBe('ausente');
      expect(arquivos.apagar).toHaveBeenCalledOnce();
      repo.definirCapaPais.mockResolvedValueOnce({ id: 'p' });
      expect(await uc.capaPais('p', imagem, 'image/jpeg')).toEqual({ id: 'p' });
      expect(arquivos.guardar.mock.calls.at(-1)?.[0]).toMatch(/^countries\/sao-tome-e-principe\/\.images\/.+\.jpg$/);
      expect(arquivos.guardar.mock.calls.at(-1)?.[3]).toEqual({ bucket: 'places' });
      repo.obterPais.mockResolvedValue({ name: '***' });
      repo.definirCapaPais.mockResolvedValue({ id: 'p' });
      await uc.capaPais('pid', imagem, 'image/png');
      expect(arquivos.guardar.mock.calls.at(-1)?.[0]).toMatch(/^countries\/pid\/\.images\/.+\.png$/);
    });

    it('capa da cidade segue a mesma regra com caminho de país e cidade', async () => {
      expect(await uc.capaCidade('c', imagem, 'text/plain')).toBe('invalido');
      repo.obterCidade.mockResolvedValueOnce(null);
      expect(await uc.capaCidade('c', imagem, 'image/png')).toBe('ausente');
      repo.obterCidade.mockResolvedValue({ name: 'Foz do Iguaçu', countryName: 'Brasil', countryId: 'cc' });
      repo.definirCapaCidade.mockResolvedValueOnce('ausente');
      expect(await uc.capaCidade('c', imagem, 'image/png')).toBe('ausente');
      expect(arquivos.apagar).toHaveBeenCalledOnce();
      repo.definirCapaCidade.mockResolvedValueOnce({ id: 'c' });
      expect(await uc.capaCidade('c', imagem, 'image/png')).toEqual({ id: 'c' });
      expect(arquivos.guardar.mock.calls.at(-1)?.[0]).toMatch(/^countries\/brasil\/cities\/foz-do-iguacu\/\.images\/.+\.png$/);
      repo.obterCidade.mockResolvedValue({ name: '', countryName: '', countryId: 'cc' });
      repo.definirCapaCidade.mockResolvedValue({ id: 'c' });
      await uc.capaCidade('cid', imagem, 'image/png');
      expect(arquivos.guardar.mock.calls.at(-1)?.[0]).toMatch(/^countries\/cc\/cities\/cid\//);
    });

    it('usa o bucket geral quando não há bucket de lugares', async () => {
      uc = new CatalogoAdminUseCase(repo as never, arquivos as never, { bucketPlaces: '', bucket: 'geral' } as never);
      repo.obterPais.mockResolvedValue({ name: 'X' });
      repo.definirCapaPais.mockResolvedValue({ id: 'p' });
      await uc.capaPais('p', imagem, 'image/png');
      expect(arquivos.guardar.mock.calls.at(-1)?.[3]).toEqual({ bucket: 'geral' });
    });
  });

  describe('lugares', () => {
    it('delegar leitura e operações simples', async () => {
      await uc.ficha('i');
      await uc.arquivar('i');
      await uc.unificar('a', 'b');
      await uc.categorias();
      await uc.excluirCategoria('c');
      await uc.listarRelevantes();
      await uc.adicionarRelevante('p', 2);
      await uc.removerRelevante('p');
      for (const m of [repo.ficha, repo.arquivar, repo.unificar, repo.categorias, repo.excluirCategoria, repo.listarRelevantes, repo.adicionarRelevante, repo.removerRelevante]) expect(m).toHaveBeenCalledOnce();
    });

    it('salvar normaliza o lugar e recusa dados inconsistentes', async () => {
      await uc.salvar('i', lugar() as never);
      expect(repo.salvar).toHaveBeenCalledWith('i', expect.objectContaining({
        slug: 's', name: 'Nome', description: null, websiteUrl: 'https://x', phone: '1',
        translations: [{ locale: 'en', name: 'N', description: null }],
        categoryIds: ['a', 'b'],
        externalReferences: [{ provider: 'google', externalId: '1', externalUrl: null, providerMetadata: null }],
      }));
      await uc.salvar(null, lugar({ description: ' d ', phone: null, websiteUrl: null }) as never);
      expect(await uc.salvar(null, lugar({ translations: [{ locale: 'en', name: 'a', description: null }, { locale: 'en', name: 'b', description: null }] }) as never)).toBe('invalido');
      expect(await uc.salvar(null, lugar({ translations: [{ locale: 'fr', name: 'a', description: null }] }) as never)).toBe('invalido');
      expect(await uc.salvar(null, lugar({ prices: [{ currency: 'BRL', priceLevel: 1, minimumPrice: 5, maximumPrice: 2 }] }) as never)).toBe('invalido');
      expect(
        await uc.salvar(null, lugar({ externalReferences: [{ provider: 'g', externalId: '1', externalUrl: null, providerMetadata: null }, { provider: ' g ', externalId: '1 ', externalUrl: null, providerMetadata: null }] }) as never),
      ).toBe('invalido');
    });

    it('salvarCategoria limpa traduções e recusa idioma repetido', async () => {
      await uc.salvarCategoria(null, { slug: ' bar ', parentId: null, translations: [{ locale: 'en', name: ' Bar ' }, { locale: 'es', name: ' ' }] } as never);
      expect(repo.salvarCategoria).toHaveBeenCalledWith(null, { slug: 'bar', parentId: null, translations: [{ locale: 'en', name: 'Bar' }] });
      expect(await uc.salvarCategoria(null, { slug: 'x', parentId: null, translations: [{ locale: 'en', name: 'a' }, { locale: 'en', name: 'b' }] } as never)).toBe('invalido');
    });
  });

  describe('mídia', () => {
    const caminho = { countryName: 'Brasil', cityName: 'Rio', placeSlug: 'cristo', placeName: 'Cristo' };

    it('recusa mídia inválida e lugar ausente', async () => {
      expect(await uc.adicionarMidia('l', imagem, 'application/pdf', null, null)).toBe('invalido');
      repo.caminhoMidia.mockResolvedValueOnce(null);
      expect(await uc.adicionarMidia('l', imagem, 'image/png', null, null)).toBe('ausente');
    });

    it('guarda foto ou vídeo e registra com atribuição limpa', async () => {
      repo.caminhoMidia.mockResolvedValue(caminho);
      repo.adicionarMidia.mockResolvedValue({ id: 'm1' });
      expect(await uc.adicionarMidia('l', imagem, 'video/mp4', ' Foto de X ', 2)).toEqual({ id: 'm1', mediaType: 'video', attribution: 'Foto de X', sortOrder: 2 });
      expect(arquivos.guardar.mock.calls.at(-1)?.[0]).toMatch(/^countries\/brasil\/cities\/rio\/cristo\/\.images\/.+\.mp4$/);
      expect(await uc.adicionarMidia('l', imagem, 'image/png', ' ', null)).toMatchObject({ mediaType: 'photo', attribution: null });
    });

    it('usa curingas de caminho e apaga o arquivo quando o lugar some', async () => {
      repo.caminhoMidia.mockResolvedValue({ countryName: null, cityName: null, placeSlug: '', placeName: '' });
      repo.adicionarMidia.mockResolvedValueOnce('ausente');
      expect(await uc.adicionarMidia('lug', imagem, 'image/webp', null, null)).toBe('ausente');
      expect(arquivos.guardar.mock.calls.at(-1)?.[0]).toMatch(/^countries\/_\/cities\/_\/lug\/\.images\/.+\.webp$/);
      expect(arquivos.apagar).toHaveBeenCalledOnce();
    });

    it('remove a mídia e o arquivo', async () => {
      repo.removerMidia.mockResolvedValueOnce('ausente');
      expect(await uc.removerMidia('l', 'm')).toBe('ausente');
      repo.removerMidia.mockResolvedValueOnce({ chave: 'k' });
      expect(await uc.removerMidia('l', 'm')).toBe('ok');
      expect(arquivos.apagar).toHaveBeenCalledWith('k', { bucket: 'places' });
    });
  });
});
