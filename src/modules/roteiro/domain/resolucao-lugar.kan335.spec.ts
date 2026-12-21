import { describe, expect, it, vi } from 'vitest';
import { lugarERelevante } from './resolucao-lugar';
import { normalizarNomeCidadePtBr, normalizarTituloPtBr } from './normalizacao-dia';
import { validarAtividade } from './geracao-dia';
import { ResolucaoLugarService } from '../application/resolucao-lugar.service';

describe('KAN-335 — matcher do catálogo, normalização pt-BR e coordenadas de áreas/bairros', () => {
  describe('AC-O1: rejeita vínculos errados de bairro/mercado/parque com estabelecimentos e ruído', () => {
    it('rejeita os falsos positivos reportados pelo QA (#10953) e pela descrição', () => {
      expect(lugarERelevante('Passeio pelo Bairro Alto', 'Taberna do Bairro alto', 'Lisboa')).toBe(false);
      expect(lugarERelevante('Almoço no Time Out Market', 'Monte Mar Time Out', 'Lisboa')).toBe(false);
      expect(lugarERelevante('Jantar no Time Out Market', 'Monte Mar Time Out', 'Lisboa')).toBe(false);
      expect(lugarERelevante('Passeio pelo Parque das Nações', 'Marina Parque das Nações', 'Lisboa')).toBe(false);
      expect(
        lugarERelevante('Mercato di Via Fauche', 'Mercato sabato via fauché banco di Luca&Marika', 'Milão'),
      ).toBe(false);
      expect(lugarERelevante('Gelateria Della Musica', '[LA] Gelateria della Musica', 'Milão')).toBe(false);
      expect(lugarERelevante('Duomo di Milano', 'Piazza del Duomo', 'Milão')).toBe(false);
    });

    it('aceita casamentos legítimos, incluindo traduções pt-BR do Google Places', () => {
      expect(lugarERelevante('Duomo di Milano', 'Catedral de Milão', 'Milão')).toBe(true);
      expect(lugarERelevante('Kunsthaus Zürich', 'Kunsthaus Zürich', 'Zürich')).toBe(true);
      expect(lugarERelevante('Almoço no Time Out Market', 'Time Out Market Lisboa', 'Lisboa')).toBe(true);
      expect(lugarERelevante('Passeio pelo Parque das Nações', 'Parque das Nações', 'Lisboa')).toBe(true);
    });
  });

  describe('AC-O2: títulos e cidades 100% em pt-BR', () => {
    it('normaliza cidades em inglês/local para pt-BR sem quebrar Zürich', () => {
      expect(normalizarNomeCidadePtBr('Milan')).toBe('Milão');
      expect(normalizarNomeCidadePtBr('Milano MI')).toBe('Milão');
      expect(normalizarNomeCidadePtBr('Lisbon')).toBe('Lisboa');
      expect(normalizarNomeCidadePtBr('Florence')).toBe('Florença');
      expect(normalizarNomeCidadePtBr('Zürich')).toBe('Zürich');
    });

    it('normaliza títulos estrangeiros e de transição/tempo livre para pt-BR', () => {
      expect(normalizarTituloPtBr('Transição para Milan')).toBe('Transição para Milão');
      expect(normalizarTituloPtBr('Tempo livre em Milan (manhã)')).toBe('Tempo livre em Milão (manhã)');
      expect(normalizarTituloPtBr('Sempione Park')).toBe('Parque Sempione');
      expect(normalizarTituloPtBr('Zürich Lake')).toBe('Lago de Zurique');
      expect(normalizarTituloPtBr('Schweizerisches Nationalmuseum')).toBe('Museu Nacional Suíço');
      expect(normalizarTituloPtBr('Botanical Garden')).toBe('Jardim Botânico');
    });

    it('validarAtividade normaliza city Milan → Milão e não deixa custo 0 virar Grátis', () => {
      const a = validarAtividade(
        { time: '10:00', title: 'Sempione Park', city: 'Milan', estimated_cost: 0 },
        'Milan',
      );
      expect(a).not.toBeNull();
      expect(a!.city).toBe('Milão');
      expect(a!.title).toBe('Parque Sempione');
      expect(a!.estimatedCost).toBeNull();
    });
  });

  describe('AC-O4: coordenadas preservadas para bairros/áreas (Navigli) e monumentos (Duomo di Milano)', () => {
    it('persiste location_lat/location_lng do bairro Navigli quando Google retorna coordenadas na cidade', async () => {
      const query = vi.fn().mockImplementation(async (sql: string) => {
        if (sql.includes('FROM geography.cities')) {
          return [{ id: 'city-milao', name: 'Milan', latitude: 45.4642, longitude: 9.19 }];
        }
        return [];
      });
      const google = {
        detalhes: vi.fn().mockResolvedValue(null),
        urlFotoSeOk: vi.fn().mockResolvedValue(null),
        async textSearch() {
          return {
            items: [
              {
                placeId: 'ChIJnavigli',
                name: 'Zona dei Navigli — Canali',
                lat: 45.4519,
                lng: 9.1778,
                types: ['neighborhood', 'political'],
                address: 'Navigli, Milão',
              },
            ],
            total: 1,
            temMais: false,
          };
        },
        async nearby() {
          return { items: [], total: 0, temMais: false };
        },
      };
      const svc = new ResolucaoLugarService(
        { query } as never,
        google as never,
        { upsertDeOsm: vi.fn(), enfileirarUpsertOsm: vi.fn() } as never,
        undefined,
        { cacheTtlSegundos: 3600, language: 'pt-BR', apiKey: 'test-key' } as never,
      );
      await svc.resolverParada(
        {
          id: 'stop-navigli',
          title: 'Navigli',
          city: 'Milão',
          style: 'atividades',
          location_name: 'Navigli',
          location_address: null,
          location_lat: null,
          location_lng: null,
          place_id: null,
          enrichment_status: 'skeleton',
        },
        [{ id: 'city-milao', name: 'Milão', lat: 45.4642, lng: 9.19 }],
      );
      const upd = query.mock.calls.find((c) => String(c[0]).includes('UPDATE itinerary.itinerary_stops'));
      expect(upd).toBeDefined();
      expect(upd![1]).toEqual(['stop-navigli', null, 'not_found', 45.4519, 9.1778]);
    });

    it('vincula Duomo di Milano a Catedral de Milão e persiste location_lat/location_lng', async () => {
      const query = vi.fn().mockResolvedValue([]);
      const google = {
        detalhes: vi.fn().mockResolvedValue(null),
        urlFotoSeOk: vi.fn().mockResolvedValue(null),
        async textSearch() {
          return {
            items: [
              {
                placeId: 'ChIJpiazza',
                name: 'Piazza del Duomo',
                lat: 45.4641,
                lng: 9.1896,
                types: ['tourist_attraction'],
              },
              {
                placeId: 'ChIJduomo',
                name: 'Catedral de Milão',
                lat: 45.4642,
                lng: 9.1919,
                types: ['tourist_attraction'],
                photoReference: 'foto-duomo',
                userRatingsTotal: 150000,
              },
            ],
            total: 2,
            temMais: false,
          };
        },
        async nearby() {
          return { items: [], total: 0, temMais: false };
        },
      };
      const svc = new ResolucaoLugarService(
        { query } as never,
        google as never,
        { upsertDeOsm: vi.fn().mockResolvedValue('place-duomo'), enfileirarUpsertOsm: vi.fn() } as never,
        undefined,
        { cacheTtlSegundos: 3600, language: 'pt-BR', apiKey: 'test-key' } as never,
      );
      const res = await svc.resolverParada(
        {
          id: 'stop-duomo',
          title: 'Duomo di Milano',
          city: 'Milão',
          style: 'atividades',
          location_name: 'Duomo di Milano',
          location_address: null,
          location_lat: null,
          location_lng: null,
          place_id: null,
          enrichment_status: 'skeleton',
        },
        [{ id: 'city-milao', name: 'Milão', lat: 45.4642, lng: 9.19 }],
      );
      expect(res.placeId).toBe('place-duomo');
      const upd = query.mock.calls.find((c) => String(c[0]).includes('UPDATE itinerary.itinerary_stops'));
      expect(upd![1]).toEqual(['stop-duomo', 'place-duomo', 'ready', 45.4642, 9.1919]);
    });
  });
});
