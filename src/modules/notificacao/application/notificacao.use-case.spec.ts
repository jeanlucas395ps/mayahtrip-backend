import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BancoFalso } from '../../../testing/banco-falso';
import { NotificacaoUseCase } from './notificacao.use-case';

const MODELO = { title_template: 'Convite de {nome}', body_template: '{nome} te chamou para {viagem}{extra}' };

describe('NotificacaoUseCase', () => {
  let banco: BancoFalso;
  let uc: NotificacaoUseCase;

  beforeEach(() => {
    banco = new BancoFalso();
    uc = new NotificacaoUseCase(banco as never);
    vi.stubEnv('FCM_PROJECT_ID', '');
    vi.stubEnv('FCM_CLIENT_EMAIL', '');
    vi.stubEnv('FCM_PRIVATE_KEY', '');
  });
  afterEach(() => vi.unstubAllEnvs());

  describe('publicar', () => {
    function rotasDePublicacao(opcoes: { locale?: string; modeloNoLocale?: unknown; modeloPadrao?: unknown } = {}) {
      banco
        .quando('FROM identity.user_preferences', opcoes.locale ? [{ locale: opcoes.locale }] : [])
        .quando("locale = 'pt-BR'", opcoes.modeloPadrao === undefined ? [MODELO] : (opcoes.modeloPadrao as unknown[]))
        .quando('locale = $2', opcoes.modeloNoLocale === undefined ? [] : (opcoes.modeloNoLocale as unknown[]))
        .quando('INSERT INTO notification.notifications', [{ id: 'n1' }])
        .quando('notification_deliveries', [])
        .quando('notification_events', []);
    }

    it('preenche o modelo, grava aviso, entrega in-app e push pendente com a pendência de credencial, e o evento', async () => {
      rotasDePublicacao();
      await uc.publicar('u1', 'trip.invite', { nome: 'Ana', viagem: 'Rio' }, { tripId: 't1' });

      const [, , titulo, mensagem, payload] = banco.executadas('INSERT INTO notification.notifications')[0].parametros;
      expect(titulo).toBe('Convite de Ana');
      expect(mensagem).toBe('Ana te chamou para Rio'); // variável ausente vira vazio
      expect(JSON.parse(payload as string)).toEqual({ tripId: 't1' });
      const entregas = banco.executadas('notification_deliveries');
      expect(entregas[0].sql).toContain("'in_app', 'sent'");
      expect(entregas[1].sql).toContain("'push', 'pending'");
      expect(entregas[1].parametros).toEqual(['n1', 'A credencial do Firebase FCM ainda não está no ambiente.']);
      expect(JSON.parse(banco.executadas('notification_events')[0].parametros[1] as string)).toEqual({ locale: 'pt-BR', channel: 'in_app' });
    });

    it('com as três credenciais FCM, o push pendente nasce sem mensagem de erro', async () => {
      vi.stubEnv('FCM_PROJECT_ID', 'proj');
      vi.stubEnv('FCM_CLIENT_EMAIL', 'a@b.c');
      vi.stubEnv('FCM_PRIVATE_KEY', 'chave');
      rotasDePublicacao();
      await uc.publicar('u1', 'welcome', {});
      expect(banco.executadas("'push', 'pending'")[0].parametros).toEqual(['n1', null]);
    });

    it('credencial só com espaços ou incompleta conta como ausente', async () => {
      vi.stubEnv('FCM_PROJECT_ID', 'proj');
      vi.stubEnv('FCM_CLIENT_EMAIL', '   ');
      vi.stubEnv('FCM_PRIVATE_KEY', 'chave');
      rotasDePublicacao();
      await uc.publicar('u1', 'welcome', {});
      expect(banco.executadas("'push', 'pending'")[0].parametros[1]).toMatch(/credencial/);
    });

    it('usa o idioma preferido do usuário quando existe modelo nele', async () => {
      rotasDePublicacao({ locale: 'en', modeloNoLocale: [{ title_template: 'Hi {nome}', body_template: 'Welcome' }] });
      await uc.publicar('u1', 'welcome', { nome: 'Ana' });
      expect(banco.executadas('locale = $2')[0].parametros).toEqual(['welcome', 'en']);
      expect(banco.executadas('INSERT INTO notification.notifications')[0].parametros.slice(2, 4)).toEqual(['Hi Ana', 'Welcome']);
    });

    it('sem modelo no idioma do usuário cai no pt-BR', async () => {
      rotasDePublicacao({ locale: 'es', modeloNoLocale: [] });
      await uc.publicar('u1', 'welcome', { nome: 'Ana' });
      expect(banco.executadas('INSERT INTO notification.notifications')[0].parametros[2]).toBe('Convite de Ana');
    });

    it('KAN-329: curtidas desligadas não geram push', async () => {
      banco
        .quando('FROM identity.user_preferences', [{ locale: 'pt-BR', notification_channels: { push: { curtidas: false }, email: {} } }])
        .quando("locale = 'pt-BR'", [MODELO])
        .quando('locale = $2', [MODELO])
        .quando('INSERT INTO notification.notifications', [{ id: 'n1' }])
        .quando('notification_deliveries', [])
        .quando('notification_events', []);
      await uc.publicar('u1', 'post.liked', { nome: 'Ana' });
      expect(banco.executadas("'push', 'skipped'")).toHaveLength(1);
      expect(banco.executadas("'push', 'pending'")).toHaveLength(0);
    });

    it('sem modelo algum, não grava nada', async () => {
      rotasDePublicacao({ modeloPadrao: [], modeloNoLocale: [] });
      await uc.publicar('u1', 'welcome', {});
      expect(banco.executadas('INSERT')).toHaveLength(0);
    });
  });

  describe('publicarConviteViagem', () => {
    const convite = { userId: 'u1', inviteId: 'i1', tripId: 't1', nome: 'Ana', viagem: 'Rio' };

    it('é idempotente: convite já notificado não publica de novo', async () => {
      banco.quando("payload->>'inviteId'", [{ id: 'n0' }]);
      await uc.publicarConviteViagem(convite);
      expect(banco.chamadas).toHaveLength(1);
    });

    it('convite novo publica com o payload do convite', async () => {
      banco
        .quando("payload->>'inviteId'", [])
        .quando('FROM travel.trips', [])
        .quando('FROM identity.user_preferences', [])
        .quando('locale = $2', [MODELO])
        .quando('INSERT INTO notification.notifications', [{ id: 'n1' }])
        .quando('notification_deliveries', [])
        .quando('notification_events', []);
      await uc.publicarConviteViagem(convite);
      const parametros = banco.executadas('INSERT INTO notification.notifications')[0].parametros;
      expect(parametros[1]).toBe('trip.invite');
      expect(JSON.parse(parametros[4] as string)).toEqual({ inviteId: 'i1', tripId: 't1', tripTitle: 'Rio', username: '' });
    });

    // KAN-174: datas e número de pessoas da viagem no payload do convite.
    function rotasConvite(viagem: unknown[]) {
      banco
        .quando("payload->>'inviteId'", [])
        .quando('FROM travel.trips', viagem)
        .quando('FROM identity.user_preferences', [])
        .quando('locale = $2', [MODELO])
        .quando('INSERT INTO notification.notifications', [{ id: 'n1' }])
        .quando('notification_deliveries', [])
        .quando('notification_events', []);
    }

    it('KAN-174 AC-O1: inclui startDate, endDate e participantCount', async () => {
      rotasConvite([{ start_date: '2027-01-15', end_date: '2027-01-18', participants: '3' }]);
      await uc.publicarConviteViagem(convite);
      const viagem = banco.executadas('FROM travel.trips')[0];
      expect(viagem.parametros).toEqual(['t1']);
      const parametros = banco.executadas('INSERT INTO notification.notifications')[0].parametros;
      expect(JSON.parse(parametros[4] as string)).toEqual({
        inviteId: 'i1',
        tripId: 't1',
        tripTitle: 'Rio',
        username: '',
        startDate: '2027-01-15',
        endDate: '2027-01-18',
        participantCount: '3',
      });
    });

    it('KAN-174 AC-O2: viagem sem datas leva só participantCount', async () => {
      rotasConvite([{ start_date: null, end_date: null, participants: 2 }]);
      await uc.publicarConviteViagem(convite);
      const parametros = banco.executadas('INSERT INTO notification.notifications')[0].parametros;
      expect(JSON.parse(parametros[4] as string)).toEqual({ inviteId: 'i1', tripId: 't1', tripTitle: 'Rio', username: '', participantCount: '2' });
    });

    it('KAN-174 retrabalho: a consulta de participantes exige joined_at (exclui convite pendente)', async () => {
      rotasConvite([{ start_date: '2027-05-03', end_date: '2027-05-07', participants: '3' }]);
      await uc.publicarConviteViagem(convite);
      expect(banco.executadas('FROM travel.trips')[0].sql).toMatch(/trip_invitations.*pending/is);
      const parametros = banco.executadas('INSERT INTO notification.notifications')[0].parametros;
      expect(JSON.parse(parametros[4] as string).participantCount).toBe('3');
    });

    it('KAN-174: sem tripId não consulta a viagem', async () => {
      rotasConvite([]);
      await uc.publicarConviteViagem({ ...convite, tripId: '' });
      expect(banco.executadas('FROM travel.trips')).toHaveLength(0);
    });
  });

  describe('listar', () => {
    it('mapeia linhas e retorna items + unreadCount', async () => {
      const criado = new Date('2026-05-01T10:00:00Z');
      banco.quando('FROM notification.notifications', [
        { id: 'a', event_type: 'welcome', title: 'T', message: null, read_at: null, created_at: criado, payload: '{"n":1,"v":null,"s":"x"}' },
        { id: 'b', event_type: 'trip.invite', title: 'T2', message: 'M', read_at: new Date(), created_at: '2026-05-02T00:00:00Z', payload: { k: 5, z: null } },
        { id: 'c', event_type: 'x', title: 'T3', message: null, read_at: null, created_at: criado, payload: 'isso não é json' },
        { id: 'd', event_type: 'x', title: 'T4', message: null, read_at: null, created_at: criado, payload: null },
      ]);
      const resultado = await uc.listar('u1');
      expect(banco.chamadas[0].parametros).toEqual(['u1']);
      expect(resultado.unreadCount).toBe(3);
      expect(resultado.items.map((a) => [a.id, a.read, a.payload])).toEqual([
        ['a', false, { n: '1', v: '', s: 'x' }],
        ['b', true, { k: '5', z: '' }],
        ['c', false, {}],
        ['d', false, {}],
      ]);
      expect(resultado.items[0]).toMatchObject({ eventType: 'welcome', message: null, createdAt: '2026-05-01T10:00:00.000Z' });
      expect(resultado.items[1].createdAt).toBe('2026-05-02T00:00:00.000Z');
    });
  });

  describe('KAN-361: marcarLida e apagar', () => {
    it('marcarLida: retorna ok quando atualiza e grava evento read', async () => {
      banco.quando('SET read_at', [{ id: 'n1' }]).quando("'read'", []);
      expect(await uc.marcarLida('u1', 'n1')).toBe('ok');
      expect(banco.executadas("'read'")[0].parametros).toEqual(['n1']);
    });

    it('marcarLida: já lida mas existente retorna ok sem gravar evento', async () => {
      banco.quando('SET read_at', []).quando('SELECT id FROM notification.notifications', [{ id: 'n1' }]);
      expect(await uc.marcarLida('u1', 'n1')).toBe('ok');
      expect(banco.executadas("'read'")).toHaveLength(0);
    });

    it('marcarLida: id inexistente retorna ausente', async () => {
      banco.quando('SET read_at', []).quando('SELECT id FROM notification.notifications', []);
      expect(await uc.marcarLida('u1', 'x')).toBe('ausente');
    });

    it('apagar: retorna ok e grava evento deleted', async () => {
      banco.quando('SET deleted_at', [{ id: 'n1' }]).quando("'deleted'", []);
      expect(await uc.apagar('u1', 'n1')).toBe('ok');
      expect(banco.executadas("'deleted'")[0].parametros).toEqual(['n1']);
    });

    it('apagar: id inexistente retorna ausente', async () => {
      banco.quando('SET deleted_at', []);
      expect(await uc.apagar('u1', 'x')).toBe('ausente');
    });
  });

  describe('vincularConvitesPendentesDoEmail', () => {
    it('normaliza o e-mail, enfileira no outbox e publica direto para cada convite ligado', async () => {
      banco
        .quando('UPDATE travel.trip_invitations', [{ id: 'i1', trip_id: 't1', title: 'Rio', inviter_name: 'Ana' }])
        .quando('platform.outbox_events', [])
        .quando("payload->>'inviteId'", [{ id: 'ja' }]);
      await uc.vincularConvitesPendentesDoEmail('u1', '  Eu@X.com ');
      expect(banco.executadas('UPDATE travel.trip_invitations')[0].parametros).toEqual(['u1', 'eu@x.com']);
      const [aggregateId, payload] = banco.executadas('platform.outbox_events')[0].parametros;
      expect(aggregateId).toBe('i1');
      expect(JSON.parse(payload as string)).toEqual({ inviteId: 'i1', tripId: 't1', inviteeUserId: 'u1', inviterName: 'Ana', inviterUsername: '', tripTitle: 'Rio' });
      expect(banco.executadas("payload->>'inviteId'")).toHaveLength(1); // já notificado → não duplica o sino
    });

    it('sem convites pendentes só executa o UPDATE', async () => {
      banco.quando('UPDATE travel.trip_invitations', []);
      await uc.vincularConvitesPendentesDoEmail('u1', 'eu@x.com');
      expect(banco.chamadas).toHaveLength(1);
    });
  });

  describe('marcarLidas', () => {
    it('registra um evento "read" por aviso, com o retorno do driver em linhas simples', async () => {
      banco.quando('SET read_at', [{ id: 'a' }, { id: 'b' }]).quando("'read'", []);
      await uc.marcarLidas('u1');
      expect(banco.executadas("'read'").map((c) => c.parametros)).toEqual([['a'], ['b']]);
    });

    it('aceita o formato [linhas, contagem] do driver do UPDATE ... RETURNING', async () => {
      banco.quando('SET read_at', [[{ id: 'a' }], 1]).quando("'read'", []);
      await uc.marcarLidas('u1');
      expect(banco.executadas("'read'").map((c) => c.parametros)).toEqual([['a']]);
    });

    it('sem avisos não lidos não há eventos', async () => {
      banco.quando('SET read_at', []);
      await uc.marcarLidas('u1');
      expect(banco.chamadas).toHaveLength(1);
    });
  });

  describe('registrarToken', () => {
    it('token já conhecido é reativado com a plataforma e o aparelho novos', async () => {
      banco.quando('SELECT id FROM notification.device_push_tokens', [{ id: 'd1' }]).quando('SET is_active = true', []);
      expect(await uc.registrarToken('u1', 'ios', 'token-abc-123', 'dev')).toEqual({ id: 'd1' });
      expect(banco.executadas('SET is_active = true')[0].parametros).toEqual(['d1', 'ios', 'dev']);
    });

    it('token novo é inserido ativo', async () => {
      banco.quando('SELECT id FROM notification.device_push_tokens', []).quando('INSERT INTO notification.device_push_tokens', [{ id: 'd2' }]);
      expect(await uc.registrarToken('u1', 'web', 'token-abc-123', null)).toEqual({ id: 'd2' });
      expect(banco.executadas('INSERT INTO notification.device_push_tokens')[0].parametros).toEqual(['u1', null, 'web', 'token-abc-123']);
    });
  });
});

describe('NotificacaoUseCase — KAN-290 payload com ator (username + avatarUrl)', () => {
  it('publicar comment.created com actorUserId resolve username e avatarUrl do autor', async () => {
    const query = vi.fn().mockImplementation(async (sql: string) => {
      if (sql.includes('FROM identity.user_profiles')) return [{ username: 'bruno_qa', display_name: 'Bruno' }];
      if (sql.includes('FROM identity.user_preferences')) return [{ locale: 'pt-BR', notification_channels: {} }];
      if (sql.includes('FROM notification.notification_templates')) return [{ title_template: 'Novo comentário', body_template: '{{nome}} comentou na sua publicação' }];
      if (sql.includes('INSERT INTO notification.notifications')) return [{ id: 'n-1' }];
      return [];
    });
    const uc = new NotificacaoUseCase({ query } as never);
    await uc.publicar('ana', 'comment.created', { nome: 'Bruno' }, { postId: 'p-1', actorUserId: 'u-bruno' });
    const insertCall = query.mock.calls.find(([s]) => String(s).includes('INSERT INTO notification.notifications'));
    expect(insertCall).toBeTruthy();
    const payload = JSON.parse(insertCall![1][4]);
    expect(payload).toMatchObject({
      postId: 'p-1',
      actorUserId: 'u-bruno',
      nome: 'Bruno',
      username: 'bruno_qa',
      avatarUrl: '/v1/profiles/bruno_qa/avatar',
    });
  });

  it('listar preenche username e avatarUrl para trip.invite.accepted antigo com inviteeUserId', async () => {
    const query = vi.fn().mockImplementation(async (sql: string) => {
      if (sql.includes('FROM notification.notifications')) {
        return [{
          id: 'n-acc',
          event_type: 'trip.invite.accepted',
          title: 'Convite aceito',
          message: 'Carla entrou na viagem Lisboa',
          read_at: null,
          created_at: '2026-12-18T12:00:00Z',
          payload: { tripId: 't-1', inviteeUserId: 'u-carla' },
        }];
      }
      if (sql.includes('FROM identity.user_profiles')) {
        return [{ user_id: 'u-carla', username: 'carla_qa', display_name: 'Carla' }];
      }
      return [];
    });
    const uc = new NotificacaoUseCase({ query } as never);
    const res = await uc.listar('ana');
    expect(res.items[0].payload).toMatchObject({
      tripId: 't-1',
      username: 'carla_qa',
      avatarUrl: '/v1/profiles/carla_qa/avatar',
      nome: 'Carla',
    });
  });

  it('KAN-362 AC-O5: resumoDaViagem conta todos os participantes ativos da viagem (não apenas joined_at/owner)', async () => {
    const dados = { query: vi.fn() };
    dados.query
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ start_date: '2027-02-10', end_date: '2027-02-12', participants: '3' }])
      .mockResolvedValueOnce([{ locale: 'pt-BR', notification_channels: {} }])
      .mockResolvedValueOnce([{ title_template: 'Convite', body_template: '{nome} convidou para {viagem}' }])
      .mockResolvedValueOnce([{ id: 'n-1' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    const uc = new NotificacaoUseCase(dados as never);
    await uc.publicarConviteViagem({ inviteId: 'inv-1', tripId: 't-1', tripTitle: 'Lisboa', inviterName: 'Ana', invitedUserId: 'u-dest' });
    const callResumo = dados.query.mock.calls.find((c) => String(c[0]).includes('FROM travel.trips'));
    const sqlResumo = String(callResumo?.[0] ?? '');
    expect(sqlResumo).toContain('FROM travel.trip_participants');
    expect(sqlResumo).not.toContain('joined_at IS NOT NULL');
    const insertCall = dados.query.mock.calls.find((c) => String(c[0]).includes('INSERT INTO notification.notifications'));
    expect(JSON.parse(String(insertCall?.[1]?.[4]))).toMatchObject({ participantCount: '3' });
  });
});
