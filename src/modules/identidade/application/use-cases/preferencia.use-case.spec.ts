import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferenciaGravada, PreferenciaInvalidaError } from '../../domain/preferencia';
import { PreferenciaUseCase } from './preferencia.use-case';

const base: PreferenciaGravada = { userId: 'u1', segueIdioma: true, idioma: 'pt-BR', segueMoeda: true, moeda: 'BRL', fuso: null };
const lisboa = { pais: 'PT', paisNome: 'Portugal', cidade: 'Lisboa', moeda: 'EUR', fuso: 'Europe/Lisbon' };

describe('PreferenciaUseCase', () => {
  const repo = { buscar: vi.fn(), salvar: vi.fn(), moedasDeExibicao: vi.fn() };
  const localizador = { porIp: vi.fn() };
  let uc: PreferenciaUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(repo), localizador.porIp]) mock.mockReset();
    repo.buscar.mockResolvedValue(base);
    repo.salvar.mockResolvedValue(undefined);
    repo.moedasDeExibicao.mockResolvedValue(new Set(['BRL', 'EUR', 'USD']));
    localizador.porIp.mockResolvedValue(null);
    uc = new PreferenciaUseCase(repo as never, localizador as never);
  });

  describe('ver', () => {
    it('sem lugar conhecido devolve os padrões e não grava nada', async () => {
      expect(await uc.ver('u1', '1.2.3.4')).toEqual({
        idioma: 'pt-BR',
        moeda: 'BRL',
        idiomaSegueLocalizacao: true,
        moedaSegueLocalizacao: true,
        modo: 'localizacao',
        fuso: null,
        cidade: null,
        pais: null,
      });
      expect(repo.salvar).not.toHaveBeenCalled();
    });

    it('acompanha o lugar do IP e grava o que mudou (idioma, moeda e fuso)', async () => {
      localizador.porIp.mockResolvedValue({ ...lisboa, pais: 'US', moeda: 'USD' });
      const visao = await uc.ver('u1', '1.2.3.4');
      expect(localizador.porIp).toHaveBeenCalledWith('1.2.3.4');
      expect(visao).toMatchObject({ idioma: 'en', moeda: 'USD', fuso: 'Europe/Lisbon', cidade: 'Lisboa', pais: 'Portugal' });
      expect(repo.salvar).toHaveBeenCalledWith(expect.objectContaining({ idioma: 'en', moeda: 'USD', fuso: 'Europe/Lisbon' }));
    });

    it.each([
      ['segueIdioma', { segueIdioma: false }],
      ['idioma', { segueIdioma: false, idioma: 'es' as const }],
      ['segueMoeda', { segueMoeda: false }],
      ['moeda', { segueMoeda: false, moeda: 'EUR' }],
      ['fuso', { fuso: 'Europe/Lisbon' }],
    ])('regrava quando só "%s" difere do armazenado', async (_campo, armazenada) => {
      repo.buscar.mockResolvedValueOnce(base).mockResolvedValueOnce({ ...base, ...armazenada });
      repo.buscar.mockResolvedValueOnce({ ...base, ...armazenada });
      localizador.porIp.mockResolvedValue({ pais: null, paisNome: null, cidade: null, moeda: null, fuso: null });
      await uc.ver('u1', '1.2.3.4');
      expect(repo.salvar).toHaveBeenCalled();
    });
  });

  describe('editar', () => {
    it('aplica a escolha, vira modo personalizado e grava', async () => {
      const visao = await uc.editar('u1', { idioma: 'es', moeda: 'usd' }, '1.2.3.4');
      expect(visao).toMatchObject({ idioma: 'es', moeda: 'USD', idiomaSegueLocalizacao: false, moedaSegueLocalizacao: false, modo: 'personalizado' });
      expect(repo.salvar).toHaveBeenCalledWith(expect.objectContaining({ idioma: 'es', moeda: 'USD' }));
    });

    it('escolha inválida lança PreferenciaInvalidaError e não grava', async () => {
      await expect(uc.editar('u1', { moeda: 'JPY' }, 'ip')).rejects.toBeInstanceOf(PreferenciaInvalidaError);
      expect(repo.salvar).not.toHaveBeenCalled();
    });
  });
});
