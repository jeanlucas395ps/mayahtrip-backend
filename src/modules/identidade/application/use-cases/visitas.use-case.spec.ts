import { beforeEach, describe, expect, it, vi } from 'vitest';
import { VisitaInvalidaError, decidirMarcacao, podeRemover } from '../../domain/visita';
import { VisitaAusenteError, VisitaDeViagemError, VisitasUseCase } from './visitas.use-case';

const PAIS = '11111111-1111-4111-8111-111111111111';
const CIDADE = '22222222-2222-4222-8222-222222222222';
const U = 'user-1';

type Linha = { origem: 'manual' | 'trip'; viagemId: string | null; quando: string | null };

/** Repositório em memória que aplica as mesmas regras de marcação do domínio (uma linha por pessoa e lugar). */
class RepositorioEmMemoria {
  paises = new Map<string, Linha>();
  cidades = new Map<string, Linha>();
  paisesExistentes = new Set([PAIS]);
  isoPorPais = new Map([['br', PAIS]]);
  cidadePais = new Map([[CIDADE, PAIS]]);
  encerradas: string[] = [];
  planejados = 0;
  viagens = new Map<string, unknown>();

  paisExiste = async (id: string) => this.paisesExistentes.has(id);
  paisIdPorIso2 = vi.fn(async (iso: string) => this.isoPorPais.get(iso.toLowerCase()) ?? null);
  cidade = async (id: string) => (this.cidadePais.has(id) ? { paisId: this.cidadePais.get(id)! } : null);
  listarPaises = async () => [...this.paises].map(([paisId, l]) => ({ id: `vp-${paisId}`, paisId, nome: 'Brasil', iso2: 'BR', ...l }));
  listarCidades = async () => [...this.cidades].map(([cidadeId, l]) => ({ id: `vc-${cidadeId}`, cidadeId, paisId: PAIS, nome: 'SP', ...l }));
  contarPlanejados = async () => this.planejados;
  listarPlanejados = async () =>
    Array.from({ length: this.planejados }, (_, i) => ({
      paisId: `planejado-${i}`,
      nome: `P${i}`,
      iso2: null as string | null,
      cidades: [] as { nome: string; chegada: string | null; saida: string | null }[],
    }));
  viagensEncerradasDoUsuario = async () => this.encerradas;
  marcarPais = async (id: string, m: { origem: 'manual' | 'trip'; viagemId: string | null; quando: string | null }) => this.gravar(this.paises, id, m);
  marcarCidade = async (id: string, m: { origem: 'manual' | 'trip'; viagemId: string | null; quando: string | null }) => this.gravar(this.cidades, id, m);
  removerPais = async (_u: string, id: string) => this.remover(this.paises, id);
  removerCidade = async (_u: string, id: string) => this.remover(this.cidades, id);
  viagem = async (id: string) => (this.viagens.get(id) as never) ?? null;

  private gravar(mapa: Map<string, Linha>, id: string, nova: Linha) {
    const decisao = decidirMarcacao(mapa.get(id) ?? null, nova);
    if (decisao.tipo === 'inserir') mapa.set(id, { origem: nova.origem, viagemId: nova.viagemId, quando: nova.quando });
    if (decisao.tipo === 'atualizar') mapa.set(id, { origem: decisao.origem, viagemId: decisao.viagemId, quando: decisao.quando });
  }
  private remover(mapa: Map<string, Linha>, id: string) {
    const resultado = podeRemover(mapa.get(id) ?? null);
    if (resultado === 'remover') mapa.delete(id);
    return resultado === 'remover' ? ('removido' as const) : resultado;
  }
}

describe('VisitasUseCase', () => {
  let repo: RepositorioEmMemoria;
  let uc: VisitasUseCase;
  beforeEach(() => {
    repo = new RepositorioEmMemoria();
    uc = new VisitasUseCase(repo as never);
  });

  const viagem = (extra: Record<string, unknown> = {}) => ({
    id: 'v1',
    donoId: U,
    userIds: [U],
    encerrada: true,
    quando: '2025-05-01',
    destinos: [{ cidadeId: CIDADE, paisId: PAIS }],
    ...extra,
  });

  describe('ver', () => {
    it('mapa vazio: zeros', async () => {
      expect(await uc.ver(U, 'pt-BR')).toEqual({
        paises: [],
        cidades: [],
        paisesProximos: [],
        paisesVisitados: 0,
        paisesPlanejados: 0,
        percentualMundo: 0,
        percentualComPlanejados: 0,
      });
    });

    it('traduz origem trip→viagem, calcula percentuais com e sem planejados (mínimo 1%) e conta países', async () => {
      await uc.marcarPais(U, PAIS, '2024-01-02');
      repo.viagens.set('v1', viagem());
      await uc.registrarDaViagem('v1');
      repo.planejados = 38;
      const mapa = await uc.ver(U, 'en');
      expect(mapa.paises[0]).toMatchObject({ origem: 'viagem', viagemId: 'v1', quando: '2025-05-01' });
      expect(mapa.cidades[0].origem).toBe('viagem');
      expect(mapa.paisesVisitados).toBe(1);
      expect(mapa.paisesProximos).toHaveLength(38);
      expect(mapa.percentualMundo).toBe(1);
      expect(mapa.percentualComPlanejados).toBe(20); // 39 ÷ 195
    });

    it('antes de montar o mapa, sincroniza as viagens que já terminaram', async () => {
      repo.encerradas = ['v1', 'futura'];
      repo.viagens.set('v1', viagem());
      repo.viagens.set('futura', viagem({ id: 'futura', encerrada: false }));
      const mapa = await uc.ver(U, 'pt-BR');
      expect(mapa.paises.map((p) => p.paisId)).toEqual([PAIS]);
      expect(mapa.paises[0].viagemId).toBe('v1');
    });

    it('marca manual aparece como manual', async () => {
      await uc.marcarPais(U, PAIS, undefined);
      expect((await uc.ver(U, 'pt-BR')).paises[0]).toMatchObject({ origem: 'manual', quando: null });
    });
  });

  describe('marcarPais', () => {
    it('aceita UUID existente ou ISO2 (aparado, qualquer caixa)', async () => {
      await uc.marcarPais(U, `  ${PAIS} `, '2024-03-04');
      expect(repo.paises.get(PAIS)).toEqual({ origem: 'manual', viagemId: null, quando: '2024-03-04' });
      repo.paises.clear();
      await uc.marcarPais(U, ' BR ', undefined);
      expect(repo.paisIdPorIso2).toHaveBeenCalledWith('BR');
      expect(repo.paises.has(PAIS)).toBe(true);
    });

    it('UUID desconhecido ou ISO2 sem país → ausente, sem gravar', async () => {
      await expect(uc.marcarPais(U, '99999999-9999-4999-8999-999999999999', undefined)).rejects.toBeInstanceOf(VisitaAusenteError);
      await expect(uc.marcarPais(U, 'zz', undefined)).rejects.toBeInstanceOf(VisitaAusenteError);
      expect(repo.paises.size).toBe(0);
    });

    it('data inválida é recusada antes de gravar', async () => {
      await expect(uc.marcarPais(U, PAIS, '31/12/2024')).rejects.toBeInstanceOf(VisitaInvalidaError);
      await expect(uc.marcarPais(U, PAIS, '2024-02-30')).rejects.toBeInstanceOf(VisitaInvalidaError);
      expect(repo.paises.size).toBe(0);
    });

    it('marcar de novo atualiza só a data da marca manual, e nunca sobrescreve a de viagem', async () => {
      await uc.marcarPais(U, PAIS, '2024-01-01');
      await uc.marcarPais(U, PAIS, '2024-06-01');
      expect(repo.paises.get(PAIS)?.quando).toBe('2024-06-01');
      repo.viagens.set('v1', viagem());
      await uc.registrarDaViagem('v1');
      await uc.marcarPais(U, PAIS, '2020-01-01');
      expect(repo.paises.get(PAIS)).toMatchObject({ origem: 'trip', quando: '2025-05-01' });
    });
  });

  describe('marcarCidade', () => {
    it('cidade inexistente → ausente', async () => {
      await expect(uc.marcarCidade(U, 'nada', undefined)).rejects.toBeInstanceOf(VisitaAusenteError);
    });

    it('marca a cidade e também o país dela, com a mesma data', async () => {
      await uc.marcarCidade(U, CIDADE, '2024-07-08');
      expect(repo.cidades.get(CIDADE)).toMatchObject({ origem: 'manual', quando: '2024-07-08' });
      expect(repo.paises.get(PAIS)).toMatchObject({ origem: 'manual', quando: '2024-07-08' });
    });

    it('se o país da cidade não existe mais, marca só a cidade', async () => {
      repo.paisesExistentes.clear();
      await uc.marcarCidade(U, CIDADE, undefined);
      expect(repo.cidades.size).toBe(1);
      expect(repo.paises.size).toBe(0);
    });

    it('data inválida não grava nada', async () => {
      await expect(uc.marcarCidade(U, CIDADE, 'ontem')).rejects.toBeInstanceOf(VisitaInvalidaError);
      expect(repo.cidades.size).toBe(0);
    });
  });

  describe('remover', () => {
    it('remove marca manual; ausente e id mal formado → ausente; marca vinda de viagem → conflito', async () => {
      await uc.marcarPais(U, PAIS, undefined);
      await uc.marcarCidade(U, CIDADE, undefined);
      await uc.removerPais(U, PAIS);
      await uc.removerCidade(U, CIDADE);
      expect([repo.paises.size, repo.cidades.size]).toEqual([0, 0]);
      await expect(uc.removerPais(U, PAIS)).rejects.toBeInstanceOf(VisitaAusenteError);
      await expect(uc.removerCidade(U, CIDADE)).rejects.toBeInstanceOf(VisitaAusenteError);
      await expect(uc.removerPais(U, 'x')).rejects.toBeInstanceOf(VisitaAusenteError);
      await expect(uc.removerCidade(U, 'x')).rejects.toBeInstanceOf(VisitaAusenteError);

      repo.viagens.set('v1', viagem());
      await uc.registrarDaViagem('v1');
      await expect(uc.removerPais(U, PAIS)).rejects.toBeInstanceOf(VisitaDeViagemError);
      await expect(uc.removerCidade(U, CIDADE)).rejects.toBeInstanceOf(VisitaDeViagemError);
      expect(repo.paises.size).toBe(1);
    });
  });

  describe('registrarDaViagem', () => {
    it('viagem inexistente ou ainda não encerrada não marca nada', async () => {
      await uc.registrarDaViagem('nao-existe');
      repo.viagens.set('v2', viagem({ id: 'v2', encerrada: false }));
      await uc.registrarDaViagem('v2');
      expect([repo.paises.size, repo.cidades.size]).toEqual([0, 0]);
    });

    it('marca cada destino (cidade e país) em nome do dono da viagem, substituindo a marca manual', async () => {
      await uc.marcarPais(U, PAIS, '2020-01-01');
      repo.viagens.set('v1', viagem({ destinos: [{ cidadeId: CIDADE, paisId: PAIS }, { cidadeId: 'outra', paisId: PAIS }] }));
      await uc.registrarDaViagem('v1');
      expect(repo.cidades.size).toBe(2);
      expect(repo.paises.get(PAIS)).toEqual({ origem: 'trip', viagemId: 'v1', quando: '2025-05-01' });
    });
  });
});
