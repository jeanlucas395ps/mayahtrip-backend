import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CidadeAusenteError, GeografiaUseCase, MidiaAusenteError } from './geografia.use-case';

const ID = '11111111-1111-4111-8111-111111111111';
const BYTES = Buffer.from('img');

const cidade = (extra: Record<string, unknown> = {}) => ({
  cityId: ID,
  cityName: 'Lisboa',
  countryName: 'Portugal',
  latitude: 38.7,
  longitude: -9.1,
  ...extra,
});

describe('GeografiaUseCase', () => {
  const repo = {
    buscarDestinos: vi.fn(),
    cidade: vi.fn(),
    chaveCapaCidade: vi.fn(),
    chaveCapaPais: vi.fn(),
    paises: vi.fn(),
    paisesPopulares: vi.fn(),
    cidadesPopulares: vi.fn(),
    continentes: vi.fn(),
  };
  const arquivos = { ler: vi.fn() };
  const unsplash = { fotoExata: vi.fn() };
  const google = { capaCidade: vi.fn(), textSearch: vi.fn(), detalhes: vi.fn() };
  let uc: GeografiaUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), arquivos.ler, unsplash.fotoExata, google.capaCidade, google.textSearch, google.detalhes]) mock.mockReset();
    uc = new GeografiaUseCase(repo as never, arquivos as never, { bucket: 'b-geral', bucketPlaces: 'b-places' } as never, unsplash as never, google as never);
  });

  describe('destinos', () => {
    it('apara e limita o texto, assume pt-BR para idioma desconhecido e normaliza a paginação', async () => {
      repo.buscarDestinos.mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 100 });
      await uc.destinos(`  ${'a'.repeat(120)}  `, 'fr', 'abc', '-3');
      expect(repo.buscarDestinos).toHaveBeenCalledWith('a'.repeat(80), 'pt-BR', 1, 100);
    });

    it('respeita idioma suportado, página decimal e teto de 100 por página', async () => {
      repo.buscarDestinos.mockResolvedValue({ items: [], total: 0, page: 3, pageSize: 100 });
      await uc.destinos(undefined, 'es', '3.9', 500);
      expect(repo.buscarDestinos).toHaveBeenCalledWith('', 'es', 3, 100);
      await uc.destinos('x', 'en', undefined, '25');
      expect(repo.buscarDestinos).toHaveBeenLastCalledWith('x', 'en', 1, 25);
    });
  });

  describe('googleDaCidade', () => {
    it('cidade inexistente continua 404 e não consulta o Google', async () => {
      repo.cidade.mockResolvedValue(null);
      await expect(uc.googleDaCidade(ID, 'pt-BR')).rejects.toBeInstanceOf(CidadeAusenteError);
      expect(google.textSearch).not.toHaveBeenCalled();
    });

    it('sem hit do Google devolve nome e país sem inventar nota', async () => {
      repo.cidade.mockResolvedValue(cidade({ countryIso2: 'PT' }));
      google.textSearch.mockResolvedValue({ items: [], total: 0, temMais: false });
      const lida = await uc.googleDaCidade(ID, 'en');
      expect(lida).toMatchObject({
        cityName: 'Lisboa',
        countryName: 'Portugal',
        rating: null,
        userRatingsTotal: null,
        reviews: [],
      });
      expect(google.textSearch).toHaveBeenCalledWith(expect.objectContaining({ query: 'Lisboa, Portugal' }));
    });

    it('com locality devolve nota e reviews do detalhe', async () => {
      repo.cidade.mockResolvedValue(cidade({ countryIso2: 'PT' }));
      google.textSearch.mockResolvedValue({
        items: [{ placeId: 'g1', name: 'Lisboa', lat: 38.7, lng: -9.1, types: ['locality'], rating: 4.2, userRatingsTotal: 10 }],
        total: 1,
        temMais: false,
      });
      google.detalhes.mockResolvedValue({
        placeId: 'g1',
        name: 'Lisboa',
        lat: 38.7,
        lng: -9.1,
        types: ['locality'],
        rating: 4.6,
        userRatingsTotal: 1200,
        photos: [],
        reviews: [{ authorName: 'Ana', rating: 5, text: 'Linda', relativeTime: 'há 1 mês' }],
      });
      const lida = await uc.googleDaCidade(ID, 'pt-BR');
      expect(lida.rating).toBe(4.6);
      expect(lida.userRatingsTotal).toBe(1200);
      expect(lida.reviews).toEqual([{ authorName: 'Ana', rating: 5, text: 'Linda', relativeTime: 'há 1 mês' }]);
      expect(lida.coverUrl).toBe(`/v1/geography/cities/${ID}/cover`);
    });
  });

  describe('cidade', () => {
    it('recusa id que não é UUID sem consultar o banco', async () => {
      await expect(uc.cidade('lisboa', 'en')).rejects.toBeInstanceOf(CidadeAusenteError);
      expect(repo.cidade).not.toHaveBeenCalled();
    });

    it('recusa cidade inexistente e devolve a ficha no idioma pedido', async () => {
      repo.cidade.mockResolvedValueOnce(null);
      await expect(uc.cidade(ID, 'en')).rejects.toBeInstanceOf(CidadeAusenteError);
      repo.cidade.mockResolvedValueOnce(cidade());
      expect(await uc.cidade(ID, 'es')).toMatchObject({ cityName: 'Lisboa' });
      expect(repo.cidade).toHaveBeenLastCalledWith(ID, 'es');
    });
  });

  it('listas de leitura repassam o idioma normalizado', async () => {
    repo.paises.mockResolvedValue(['p']);
    repo.paisesPopulares.mockResolvedValue(['pp']);
    repo.cidadesPopulares.mockResolvedValue(['cp']);
    repo.continentes.mockResolvedValue(['c']);
    expect(await uc.paises('en')).toEqual(['p']);
    expect(await uc.paisesPopulares('xx')).toEqual(['pp']);
    expect(await uc.cidadesPopulares(undefined)).toEqual(['cp']);
    expect(await uc.continentes('es')).toEqual(['c']);
    expect(repo.paises).toHaveBeenCalledWith('en');
    expect(repo.paisesPopulares).toHaveBeenCalledWith('pt-BR');
    expect(repo.continentes).toHaveBeenCalledWith('es');
  });

  it('KAN-130: cidadesPopulares devolve Nova York / Nueva York / New York conforme idioma', async () => {
    const ny = '1ca337e4-2895-5e5c-b367-684b39b27047';
    for (const [idioma, cityName] of [
      ['pt-BR', 'Nova York'],
      ['es', 'Nueva York'],
      ['en', 'New York'],
    ] as const) {
      repo.cidadesPopulares.mockResolvedValueOnce([{ cityId: ny, cityName }]);
      expect(await uc.cidadesPopulares(idioma)).toEqual([
        expect.objectContaining({ cityId: ny, cityName }),
      ]);
      expect(repo.cidadesPopulares).toHaveBeenLastCalledWith(idioma);
    }
  });

  describe('capaPais', () => {
    it('recusa id inválido', async () => {
      await expect(uc.capaPais('x')).rejects.toBeInstanceOf(MidiaAusenteError);
    });

    it('usa o arquivo guardado, lendo do bucket de lugares', async () => {
      repo.chaveCapaPais.mockResolvedValue('paises/pt.jpg');
      arquivos.ler.mockResolvedValue({ bytes: BYTES, mime: 'image/jpeg' });
      expect(await uc.capaPais(ID)).toEqual({ bytes: BYTES, mime: 'image/jpeg' });
      expect(arquivos.ler).toHaveBeenCalledWith('paises/pt.jpg', { bucket: 'b-places' });
      expect(unsplash.fotoExata).not.toHaveBeenCalled();
    });

    it('cai no bucket geral quando não há bucket de lugares', async () => {
      uc = new GeografiaUseCase(repo as never, arquivos as never, { bucket: 'b-geral', bucketPlaces: '' } as never, unsplash as never, google as never);
      repo.chaveCapaPais.mockResolvedValue('k');
      arquivos.ler.mockResolvedValue({ bytes: BYTES, mime: 'image/png' });
      await uc.capaPais(ID);
      expect(arquivos.ler).toHaveBeenCalledWith('k', { bucket: 'b-geral' });
    });

    it('busca no Unsplash pelo nome do país quando o arquivo falha ou não existe', async () => {
      repo.chaveCapaPais.mockResolvedValue('k');
      arquivos.ler.mockRejectedValueOnce(new Error('gcs fora'));
      repo.paises.mockResolvedValue([{ id: 'outro', name: 'Chile' }, { id: ID, name: 'Portugal' }]);
      unsplash.fotoExata.mockResolvedValue({ bytes: BYTES, mime: 'image/jpeg' });
      expect(await uc.capaPais(ID, 'en')).toEqual({ bytes: BYTES, mime: 'image/jpeg' });
      expect(unsplash.fotoExata).toHaveBeenCalledWith('Portugal');
      expect(repo.paises).toHaveBeenCalledWith('en');

      repo.chaveCapaPais.mockResolvedValue(null);
      await uc.capaPais(ID);
      expect(arquivos.ler).toHaveBeenCalledTimes(1);
    });

    it('404 quando o país não existe, não tem nome ou o Unsplash não acha', async () => {
      repo.chaveCapaPais.mockResolvedValue(null);
      repo.paises.mockResolvedValueOnce([]);
      await expect(uc.capaPais(ID)).rejects.toBeInstanceOf(MidiaAusenteError);
      repo.paises.mockResolvedValueOnce([{ id: ID, name: '' }]);
      await expect(uc.capaPais(ID)).rejects.toBeInstanceOf(MidiaAusenteError);
      repo.paises.mockResolvedValueOnce([{ id: ID, name: 'Portugal' }]);
      unsplash.fotoExata.mockResolvedValueOnce(null);
      await expect(uc.capaPais(ID)).rejects.toBeInstanceOf(MidiaAusenteError);
    });
  });

  describe('capaCidade', () => {
    it('recusa id inválido', async () => {
      await expect(uc.capaCidade('x')).rejects.toBeInstanceOf(MidiaAusenteError);
    });

    it('prefere o arquivo local', async () => {
      repo.chaveCapaCidade.mockResolvedValue('cidades/lis.jpg');
      arquivos.ler.mockResolvedValue({ bytes: BYTES, mime: 'image/webp' });
      expect(await uc.capaCidade(ID)).toEqual({ bytes: BYTES, mime: 'image/webp' });
      expect(google.capaCidade).not.toHaveBeenCalled();
    });

    it('sem arquivo local pede ao Google com nome da cidade, país, coordenadas e idioma', async () => {
      repo.chaveCapaCidade.mockResolvedValue('k');
      arquivos.ler.mockRejectedValue(new Error('x'));
      repo.cidade.mockResolvedValue(cidade());
      google.capaCidade.mockResolvedValue({ bytes: BYTES, mime: 'image/jpeg' });
      expect(await uc.capaCidade(ID, 'en')).toEqual({ bytes: BYTES, mime: 'image/jpeg' });
      expect(google.capaCidade).toHaveBeenCalledWith({
        cityId: ID,
        query: 'Lisboa, Portugal',
        lat: 38.7,
        lng: -9.1,
        idioma: 'en',
      });
      expect(unsplash.fotoExata).not.toHaveBeenCalled();
    });

    it('sem país a consulta usa só o nome; sem Google cai no Unsplash', async () => {
      repo.chaveCapaCidade.mockResolvedValue(null);
      repo.cidade.mockResolvedValue(cidade({ countryName: '' }));
      google.capaCidade.mockResolvedValue(null);
      unsplash.fotoExata.mockResolvedValue({ bytes: BYTES, mime: 'image/jpeg' });
      expect(await uc.capaCidade(ID)).toEqual({ bytes: BYTES, mime: 'image/jpeg' });
      expect(google.capaCidade).toHaveBeenCalledWith(expect.objectContaining({ query: 'Lisboa' }));
      expect(unsplash.fotoExata).toHaveBeenCalledWith('Lisboa');
    });

    it('404 quando a cidade não existe ou nenhuma fonte tem foto', async () => {
      repo.chaveCapaCidade.mockResolvedValue(null);
      repo.cidade.mockResolvedValueOnce(null);
      await expect(uc.capaCidade(ID)).rejects.toBeInstanceOf(MidiaAusenteError);
      repo.cidade.mockResolvedValueOnce(cidade());
      google.capaCidade.mockResolvedValueOnce(null);
      unsplash.fotoExata.mockResolvedValueOnce(null);
      await expect(uc.capaCidade(ID)).rejects.toBeInstanceOf(MidiaAusenteError);
    });
  });
});
