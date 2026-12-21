import { describe, expect, it, vi } from 'vitest';
import { decidirMarcacao, podeRemover } from '../../domain/visita';
import { VisitaRepositorio, ViagemParaMapa } from '../../domain/ports/visita-repositorio.port';
import { VisitasUseCase } from './visitas.use-case';
import { PerfilUseCase } from './perfil.use-case';
import { PerfilGravado } from '../../domain/perfil';

const PAIS_FR = '11111111-1111-4111-8111-111111111111';
const PAIS_IT = '22222222-2222-4222-8222-222222222222';
const CID_PARIS = '33333333-3333-4333-8333-333333333333';
const CID_LYON = '44444444-4444-4444-8444-444444444444';
const CID_ROMA = '55555555-5555-4555-8555-555555555555';
const U = 'user-1';

type Linha = { userId: string; origem: 'manual' | 'trip'; viagemId: string | null; quando: string | null };

class VisitasMemoriaKan407 implements VisitaRepositorio {
  paises = new Map<string, Linha>(); // chave: userId:paisId
  cidades = new Map<string, Linha>(); // chave: userId:cidadeId
  viagens = new Map<string, ViagemParaMapa>();

  paisExiste = async () => true;
  paisIdPorIso2 = async () => null;
  cidade = async () => null;
  contarPlanejados = async () => 0;
  listarPlanejados = async () => [];

  listarPaises = async (userId: string) =>
    [...this.paises.entries()]
      .filter(([, l]) => l.userId === userId)
      .map(([k, l]) => {
        const paisId = k.split(':')[1];
        return {
          id: `vp-${paisId}`,
          paisId,
          nome: paisId === PAIS_FR ? 'França' : 'Itália',
          iso2: paisId === PAIS_FR ? 'FR' : 'IT',
          origem: l.origem,
          viagemId: l.viagemId,
          quando: l.quando,
        };
      });

  listarCidades = async (userId: string) =>
    [...this.cidades.entries()]
      .filter(([, l]) => l.userId === userId)
      .map(([k, l]) => {
        const cidadeId = k.split(':')[1];
        return {
          id: `vc-${cidadeId}`,
          cidadeId,
          paisId: cidadeId === CID_ROMA ? PAIS_IT : PAIS_FR,
          nome: cidadeId,
          origem: l.origem,
          viagemId: l.viagemId,
          quando: l.quando,
        };
      });

  viagensEncerradasDoUsuario = async (userId: string) =>
    [...this.viagens.values()]
      .filter((v) => v.encerrada && v.userIds.includes(userId))
      .map((v) => v.id);

  marcarPais = async (paisId: string, m: Linha) => this.gravar(this.paises, `${m.userId}:${paisId}`, m);
  marcarCidade = async (cidadeId: string, m: Linha) => this.gravar(this.cidades, `${m.userId}:${cidadeId}`, m);
  removerPais = async (userId: string, paisId: string) => this.remover(this.paises, `${userId}:${paisId}`);
  removerCidade = async (userId: string, cidadeId: string) => this.remover(this.cidades, `${userId}:${cidadeId}`);
  viagem = async (tripId: string) => this.viagens.get(tripId) ?? null;

  removerVisitasDaViagem = async (tripId: string): Promise<string[]> => {
    const afetados = new Set<string>();
    for (const [k, l] of [...this.paises.entries()]) {
      if (l.origem === 'trip' && l.viagemId === tripId) {
        afetados.add(l.userId);
        this.paises.delete(k);
      }
    }
    for (const [k, l] of [...this.cidades.entries()]) {
      if (l.origem === 'trip' && l.viagemId === tripId) {
        afetados.add(l.userId);
        this.cidades.delete(k);
      }
    }
    return [...afetados];
  };

  limparVisitasOrfasDoUsuario = async (userId: string): Promise<void> => {
    for (const [k, l] of [...this.paises.entries()]) {
      if (l.userId !== userId || l.origem !== 'trip') continue;
      const paisId = k.split(':')[1];
      const v = l.viagemId ? this.viagens.get(l.viagemId) : null;
      const valida = Boolean(v && v.encerrada && v.userIds.includes(userId) && v.destinos.some((d) => d.paisId === paisId));
      if (!valida) this.paises.delete(k);
    }
    for (const [k, l] of [...this.cidades.entries()]) {
      if (l.userId !== userId || l.origem !== 'trip') continue;
      const cidadeId = k.split(':')[1];
      const v = l.viagemId ? this.viagens.get(l.viagemId) : null;
      const valida = Boolean(v && v.encerrada && v.userIds.includes(userId) && v.destinos.some((d) => d.cidadeId === cidadeId));
      if (!valida) this.cidades.delete(k);
    }
  };

  private gravar(mapa: Map<string, Linha>, chave: string, nova: Linha) {
    const atual = mapa.get(chave) ?? null;
    const decisao = decidirMarcacao(atual, nova);
    if (decisao.tipo === 'inserir') mapa.set(chave, { ...nova });
    if (decisao.tipo === 'atualizar') {
      mapa.set(chave, { userId: nova.userId, origem: decisao.origem, viagemId: decisao.viagemId, quando: decisao.quando });
    }
  }

  private remover(mapa: Map<string, Linha>, chave: string) {
    const r = podeRemover(mapa.get(chave) ?? null);
    if (r === 'remover') mapa.delete(chave);
    return r === 'remover' ? ('removido' as const) : r;
  }
}

describe('KAN-407 — Unificação de viagens entre Feed, Números e Mapa do Perfil', () => {
  it('AC-O1 & AC-D1: viagem multi-destino/multi-país contabiliza cidades e deduplica países repetidos', async () => {
    const repo = new VisitasMemoriaKan407();
    const uc = new VisitasUseCase(repo);
    repo.viagens.set('trip-euro', {
      id: 'trip-euro',
      donoId: U,
      userIds: [U],
      encerrada: true,
      quando: '2026-01-10',
      destinos: [
        { cidadeId: CID_PARIS, paisId: PAIS_FR },
        { cidadeId: CID_LYON, paisId: PAIS_FR },
        { cidadeId: CID_ROMA, paisId: PAIS_IT },
      ],
    });

    const mapa = await uc.ver(U, 'pt-BR');
    expect(mapa.paisesVisitados).toBe(2);
    expect(mapa.cidades).toHaveLength(3);
  });

  it('AC-O2: editar viagem (remover destino ou mudar data para futura) reconcilia mapa imediatamente', async () => {
    const repo = new VisitasMemoriaKan407();
    const uc = new VisitasUseCase(repo);
    repo.viagens.set('trip-1', {
      id: 'trip-1',
      donoId: U,
      userIds: [U],
      encerrada: true,
      quando: '2026-01-10',
      destinos: [
        { cidadeId: CID_PARIS, paisId: PAIS_FR },
        { cidadeId: CID_ROMA, paisId: PAIS_IT },
      ],
    });
    await uc.registrarDaViagem('trip-1');
    expect((await uc.ver(U, 'pt-BR')).paisesVisitados).toBe(2);

    // Edita viagem removendo Itália
    repo.viagens.set('trip-1', {
      id: 'trip-1',
      donoId: U,
      userIds: [U],
      encerrada: true,
      quando: '2026-01-10',
      destinos: [{ cidadeId: CID_PARIS, paisId: PAIS_FR }],
    });
    await uc.reconciliarViagem('trip-1');
    let mapa = await uc.ver(U, 'pt-BR');
    expect(mapa.paisesVisitados).toBe(1);
    expect(mapa.paises.map((p) => p.paisId)).toEqual([PAIS_FR]);

    // Muda data da viagem para futura (não encerrada)
    repo.viagens.set('trip-1', {
      id: 'trip-1',
      donoId: U,
      userIds: [U],
      encerrada: false,
      quando: '2027-05-01',
      destinos: [{ cidadeId: CID_PARIS, paisId: PAIS_FR }],
    });
    await uc.reconciliarViagem('trip-1');
    mapa = await uc.ver(U, 'pt-BR');
    expect(mapa.paisesVisitados).toBe(0);
    expect(mapa.cidades).toHaveLength(0);
  });

  it('AC-O3: excluir única viagem de um país remove país do mapa; se houver outra viagem pro mesmo país, preserva', async () => {
    const repo = new VisitasMemoriaKan407();
    const uc = new VisitasUseCase(repo);
    repo.viagens.set('v-fr-1', {
      id: 'v-fr-1',
      donoId: U,
      userIds: [U],
      encerrada: true,
      quando: '2025-05-01',
      destinos: [{ cidadeId: CID_PARIS, paisId: PAIS_FR }],
    });
    repo.viagens.set('v-fr-2', {
      id: 'v-fr-2',
      donoId: U,
      userIds: [U],
      encerrada: true,
      quando: '2026-02-01',
      destinos: [{ cidadeId: CID_LYON, paisId: PAIS_FR }],
    });
    repo.viagens.set('v-it-1', {
      id: 'v-it-1',
      donoId: U,
      userIds: [U],
      encerrada: true,
      quando: '2026-03-01',
      destinos: [{ cidadeId: CID_ROMA, paisId: PAIS_IT }],
    });
    await uc.sincronizarViagensEncerradas(U);
    expect((await uc.ver(U, 'pt-BR')).paisesVisitados).toBe(2);

    // Exclui v-fr-1: França deve permanecer porque v-fr-2 ainda existe
    repo.viagens.delete('v-fr-1');
    await uc.reconciliarViagem('v-fr-1');
    let mapa = await uc.ver(U, 'pt-BR');
    expect(mapa.paisesVisitados).toBe(2);
    expect(mapa.paises.map((p) => p.paisId).sort()).toEqual([PAIS_FR, PAIS_IT].sort());

    // Exclui v-it-1 (única viagem para Itália): Itália deve sair do mapa
    repo.viagens.delete('v-it-1');
    await uc.reconciliarViagem('v-it-1');
    mapa = await uc.ver(U, 'pt-BR');
    expect(mapa.paisesVisitados).toBe(1);
    expect(mapa.paises.map((p) => p.paisId)).toEqual([PAIS_FR]);
  });

  it('AC-O4: jornadaDoUsuario filtra viagens privadas para terceiros, mostra todas ao dono e respeita jornadaVisivel/privada/vazia', async () => {
    const perfilBase: PerfilGravado = {
      userId: 'dono-1',
      displayName: 'Ana',
      username: 'ana',
      bio: null,
      websiteUrl: null,
      avatarStorageKey: null,
      coverStorageKey: null,
      visibility: 'public',
      jornadaVisivel: true,
      updatedAt: new Date(),
    };
    const perfis = {
      buscarPorUsuario: vi.fn(),
      buscarPorUsername: vi.fn().mockResolvedValue(perfilBase),
      salvar: vi.fn(),
      segue: vi.fn().mockResolvedValue(false),
      pedidoPendente: vi.fn().mockResolvedValue(false),
      bloqueioEntre: vi.fn().mockResolvedValue('nenhum'),
      jornada: vi.fn(),
      jornadaPublica: vi.fn().mockResolvedValue({ paises: 0, cidades: 0, continentes: 0, resumoPaises: [] }),
    };
    const visitas = { sincronizarViagensEncerradas: vi.fn().mockResolvedValue(undefined) };
    const uc = new PerfilUseCase(
      perfis as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      visitas as never,
    );

    // Visitante vê perfil público -> apenasPublicas: true (sem vazar viagens privadas)
    const paraTerceiro = await uc.jornadaDoUsuario('ana', 'visitante-2', 'pt-BR');
    expect(paraTerceiro).toEqual({ estado: 'visivel', paises: 0, cidades: 0, continentes: 0, resumoPaises: [] });
    expect(perfis.jornadaPublica).toHaveBeenLastCalledWith('dono-1', 'pt-BR', { apenasPublicas: true });

    // Próprio dono -> apenasPublicas: false
    await uc.jornadaDoUsuario('ana', 'dono-1', 'pt-BR');
    expect(perfis.jornadaPublica).toHaveBeenLastCalledWith('dono-1', 'pt-BR', { apenasPublicas: false });

    // jornadaVisivel = false -> oculta para terceiros
    perfis.buscarPorUsername.mockResolvedValue({ ...perfilBase, jornadaVisivel: false });
    const oculta = await uc.jornadaDoUsuario('ana', 'visitante-2', 'pt-BR');
    expect(oculta).toEqual({ estado: 'oculta', paises: 0, cidades: 0, continentes: 0, resumoPaises: [] });

    // Perfil privado sem seguir -> privada
    perfis.buscarPorUsername.mockResolvedValue({ ...perfilBase, visibility: 'private' });
    const privada = await uc.jornadaDoUsuario('ana', 'visitante-2', 'pt-BR');
    expect(privada).toEqual({ estado: 'privada', paises: 0, cidades: 0, continentes: 0, resumoPaises: [] });
  });
});
