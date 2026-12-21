import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ViagemUseCase } from './viagem.use-case';

const ficha = (extra: Record<string, unknown> = {}) => ({
  id: 'v1',
  title: 'Lisboa',
  startMode: 'suggested',
  view: { edit: true },
  destinations: [{ cityName: 'Lisboa' }],
  ...extra,
});

describe('ViagemUseCase', () => {
  const viagens = {
    criar: vi.fn(),
    ficha: vi.fn(),
    nomesDasCidades: vi.fn(),
    teto: vi.fn(),
    hoje: vi.fn(),
    moedaAtiva: vi.fn(),
    moedaDoUsuario: vi.fn(),
    atualizar: vi.fn(),
    convidar: vi.fn(),
    abrirConvite: vi.fn(),
    clonar: vi.fn(),
    passarPosse: vi.fn(),
    carteira: vi.fn(),
    guardarCapa: vi.fn(),
    renomear: vi.fn(),
    chaveDaCapa: vi.fn(),
    fichaPublica: vi.fn(),
  };
  const visitas = { registrarDaViagem: vi.fn(), reconciliarViagem: vi.fn(), sincronizarViagensEncerradas: vi.fn() };
  const arquivos = { guardar: vi.fn(), apagar: vi.fn(), ler: vi.fn() };
  const remetente = { enviarConvite: vi.fn() };
  const unsplash = { fotoExata: vi.fn() };
  const notificacoes = { publicarConviteAceito: vi.fn() };
  let uc: ViagemUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(viagens), ...Object.values(arquivos), visitas.registrarDaViagem, visitas.reconciliarViagem, visitas.sincronizarViagensEncerradas, remetente.enviarConvite, unsplash.fotoExata, notificacoes.publicarConviteAceito]) mock.mockReset();
    notificacoes.publicarConviteAceito.mockResolvedValue(undefined);
    viagens.nomesDasCidades.mockResolvedValue(new Map([['c1', 'Lisboa'], ['c2', 'Porto']]));
    viagens.teto.mockResolvedValue(null);
    viagens.hoje.mockResolvedValue('2026-01-01');
    viagens.moedaAtiva.mockResolvedValue(true);
    viagens.moedaDoUsuario.mockResolvedValue('BRL');
    viagens.ficha.mockResolvedValue(ficha());
    uc = new ViagemUseCase(viagens as never, visitas as never, arquivos as never, remetente as never, unsplash as never, notificacoes as never);
  });

  describe('criar', () => {
    const base = { startMode: 'suggested' as const, startDate: '2026-02-01', endDate: '2026-02-05', destinations: [{ cityId: 'c1' }, { cityId: 'c2' }] };

    it('cria com título derivado dos destinos, registra visita e envia convites', async () => {
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [{ email: 'a@b.co', nomeDeQuemConvida: 'Ana', titulo: 'Lisboa e Porto', token: 't', idioma: 'pt-BR' }] });
      const r = await uc.criar('dono', { ...base, invites: [{ email: ' a@b.co ', role: 'junior_assistant' }], description: ' d ', adultCount: 2, childCount: 1, budgetAmount: 10, budgetCurrency: ' brl ' });
      expect(r).toMatchObject({ id: 'v1' });
      expect(viagens.criar).toHaveBeenCalledWith(
        expect.objectContaining({ ownerId: 'dono', title: 'Lisboa e Porto', description: 'd', adultCount: 2, childCount: 1, budgetCurrency: 'BRL', invites: [{ email: 'a@b.co', role: 'junior_assistant' }] }),
      );
      expect(visitas.registrarDaViagem).toHaveBeenCalledWith('v1');
      expect(remetente.enviarConvite).toHaveBeenCalledWith(expect.objectContaining({ paraEmail: 'a@b.co', token: 't' }));
    });

    it('KAN-155: preferência EUR → budgetCurrency EUR mesmo se o cliente enviar BRL', async () => {
      viagens.moedaDoUsuario.mockResolvedValueOnce('EUR');
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      await uc.criar('dono', { ...base, budgetAmount: 4000, budgetCurrency: 'BRL' });
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ budgetAmount: 4000, budgetCurrency: 'EUR' }));
    });

    it('KAN-155: preferência BRL → budgetCurrency BRL', async () => {
      viagens.moedaDoUsuario.mockResolvedValueOnce('BRL');
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      await uc.criar('dono', { ...base, budgetAmount: 4000, budgetCurrency: 'EUR' });
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ budgetAmount: 4000, budgetCurrency: 'BRL' }));
    });

    it('KAN-157 AC-O1: 2 adultos + 1 e-mail mantém adultCount=2 (convidado ocupa vaga)', async () => {
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [{ email: 'c@x.co', nomeDeQuemConvida: 'A', titulo: 'T', token: 't', idioma: 'pt-BR' }] });
      await uc.criar('dono', {
        ...base,
        adultCount: 2,
        invites: [{ email: 'c@x.co', role: 'supreme_traveler' }],
      });
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ adultCount: 2, invites: [{ email: 'c@x.co', role: 'supreme_traveler' }] }));
    });

    it('KAN-157 AC-O2: 1 adulto + 2 e-mails alinha adultCount a 3', async () => {
      viagens.criar.mockResolvedValue({
        id: 'v1',
        convites: [
          { email: 'a@x.co', nomeDeQuemConvida: 'A', titulo: 'T', token: 't1', idioma: 'pt-BR' },
          { email: 'b@x.co', nomeDeQuemConvida: 'A', titulo: 'T', token: 't2', idioma: 'pt-BR' },
        ],
      });
      await uc.criar('dono', {
        ...base,
        adultCount: 1,
        invites: [
          { email: 'a@x.co', role: 'supreme_traveler' },
          { email: 'b@x.co', role: 'junior_assistant' },
        ],
      });
      expect(viagens.criar).toHaveBeenCalledWith(
        expect.objectContaining({
          adultCount: 3,
          invites: [
            { email: 'a@x.co', role: 'supreme_traveler' },
            { email: 'b@x.co', role: 'junior_assistant' },
          ],
        }),
      );
    });

    it('usa padrões e nomes customizados; devolve ausente se a ficha sumiu', async () => {
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.criar('d', { ...base, title: ' Minha ', destinations: [{ customName: ' Alfama ' }] })).toBe('ausente');
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ title: 'Minha', adultCount: 1, childCount: 0, budgetAmount: null }));
    });

    it('propaga falha do repositório', async () => {
      viagens.criar.mockResolvedValue('limite');
      expect(await uc.criar('d', base)).toBe('limite');
    });

    it.each([
      ['destino vazio', { destinations: [] }, 'destino'],
      ['destino sem nada', { destinations: [{}] }, 'destino'],
      ['só início', { endDate: null }, 'data'],
      ['sem datas e sem duração', { startDate: null, endDate: null }, 'data'],
      ['datas e duração', { durationDays: 3 }, 'data'],
      ['fim antes do início', { startDate: '2026-02-05', endDate: '2026-02-01' }, 'data'],
      ['viagem passada com roteiro sugerido', { startDate: '2025-01-01', endDate: '2025-01-03' }, 'modo'],
      ['calendário longo demais', { startDate: '2026-02-01', endDate: '2026-12-01', startMode: 'from_scratch' }, 'dias'],
      ['sem roteiro sugerido em viagem longa', { startDate: '2026-02-01', endDate: '2026-02-20' }, 'modo'],
      ['duração flexível longa', { startDate: null, endDate: null, durationDays: 31 }, 'dias'],
      ['duração flexível sem modo', { startDate: null, endDate: null, durationDays: 20 }, 'modo'],
      ['moeda sem valor', { budgetCurrency: 'BRL' }, 'orcamento'],
      ['e-mail inválido', { invites: [{ email: 'x', role: 'junior_assistant' }] }, 'email'],
      ['papel inválido', { invites: [{ email: 'a@b.co', role: 'dono' }] }, 'email'],
      ['convite repetido', { invites: [{ email: 'a@b.co', role: 'junior_assistant' }, { email: 'A@B.co', role: 'junior_assistant' }] }, 'pessoa'],
      ['título longo', { title: 'x'.repeat(300) }, 'nome'],
    ])('recusa %s', async (_nome, extra, esperado) => {
      expect(await uc.criar('d', { ...base, ...extra } as never)).toBe(esperado);
    });

    it('aceita viagem no passado quando começa do zero', async () => {
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      const r = await uc.criar('dono', { ...base, startMode: 'from_scratch', startDate: '2025-01-01', endDate: '2025-01-03' });
      expect(r).toMatchObject({ id: 'v1' });
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ startDate: '2025-01-01', endDate: '2025-01-03', startMode: 'from_scratch' }));
    });

    it('recusa cidade inexistente e moeda inativa; aceita duração flexível', async () => {
      viagens.nomesDasCidades.mockResolvedValueOnce(null);
      expect(await uc.criar('d', base)).toBe('cidade');
      viagens.moedaDoUsuario.mockResolvedValueOnce(null);
      viagens.moedaAtiva.mockResolvedValueOnce(false);
      expect(await uc.criar('d', { ...base, budgetAmount: 1, budgetCurrency: 'xxx' })).toBe('moeda');
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      await uc.criar('d', { startMode: 'from_scratch', durationDays: 20, destinations: [{ cityId: 'c1' }] });
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ durationDays: 20, startDate: null }));
    });

    it('KAN-155: orçamento sem moeda usa preferência; sem preferência nem moeda → orcamento', async () => {
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      await uc.criar('d', { ...base, budgetAmount: 10 });
      expect(viagens.criar).toHaveBeenCalledWith(expect.objectContaining({ budgetAmount: 10, budgetCurrency: 'BRL' }));
      viagens.moedaDoUsuario.mockResolvedValueOnce(null);
      expect(await uc.criar('d', { ...base, budgetAmount: 10 })).toBe('orcamento');
    });

    it('recusa título vazio quando nenhum nome de cidade resolve', async () => {
      viagens.nomesDasCidades.mockResolvedValue(new Map());
      expect(await uc.criar('d', { ...base, destinations: [{ cityId: 'zz' }] })).toBe('nome');
    });

    it('KAN-349: título padrão com 1, 2 e 5 cidades (pt-BR)', async () => {
      viagens.criar.mockResolvedValue({ id: 'v1', convites: [] });
      // 1 cidade
      viagens.nomesDasCidades.mockResolvedValueOnce(new Map([['c1', 'Porto']]));
      await uc.criar('d', { startMode: 'from_scratch', durationDays: 3, destinations: [{ cityId: 'c1' }] });
      expect(viagens.criar).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'Porto' }));

      // 2 cidades
      viagens.nomesDasCidades.mockResolvedValueOnce(new Map([['c1', 'Milão'], ['c2', 'Zurique']]));
      await uc.criar('d', { startMode: 'from_scratch', durationDays: 3, destinations: [{ cityId: 'c1' }, { cityId: 'c2' }] });
      expect(viagens.criar).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'Milão e Zurique' }));

      // 5 cidades → "X, Y e mais 3"
      viagens.nomesDasCidades.mockResolvedValueOnce(new Map([['a', 'Budapeste'], ['b', 'Viena'], ['c', 'Praga'], ['d', 'Berlim'], ['e', 'Bratislava']]));
      await uc.criar('d', {
        startMode: 'from_scratch', durationDays: 3,
        destinations: [{ cityId: 'a' }, { cityId: 'b' }, { cityId: 'c' }, { cityId: 'd' }, { cityId: 'e' }],
      });
      expect(viagens.criar).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'Budapeste, Viena e mais 3' }));
    });
  });

  describe('atualizar', () => {
    it('recusa viagem inexistente e sem permissão de edição', async () => {
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.atualizar('u', 'v', {})).toBe('ausente');
      viagens.ficha.mockResolvedValueOnce(ficha({ view: { edit: false } }));
      expect(await uc.atualizar('u', 'v', {})).toBe('proibido');
    });

    it('sem mudanças devolve a ficha atual', async () => {
      expect(await uc.atualizar('u', 'v', { title: null })).toMatchObject({ id: 'v1' });
      expect(viagens.atualizar).not.toHaveBeenCalled();
    });

    it('valida título, datas e destinos', async () => {
      // KAN-177: título vazio tem falha própria (não é «passou de 255»).
      expect(await uc.atualizar('u', 'v', { title: '  ' })).toBe('nomeVazio');
      expect(await uc.atualizar('u', 'v', { title: '' })).toBe('nomeVazio');
      expect(await uc.atualizar('u', 'v', { title: 'x'.repeat(256) })).toBe('nome');
      expect(await uc.atualizar('u', 'v', { startDate: '2026-02-01' })).toBe('data');
      expect(await uc.atualizar('u', 'v', { destinations: [] })).toBe('destino');
      viagens.nomesDasCidades.mockResolvedValueOnce(null);
      expect(await uc.atualizar('u', 'v', { destinations: [{ cityId: 'c9' }] })).toBe('cidade');
    });

    it('aplica título, período e destinos e registra visita', async () => {
      viagens.atualizar.mockResolvedValue('ok');
      const r = await uc.atualizar('u', 'v', {
        title: ' Novo ',
        startDate: '2026-03-01',
        endDate: '2026-03-04',
        destinations: [{ cityId: 'c1' }, { customName: ' Sintra ' }],
      });
      expect(r).toMatchObject({ id: 'v1' });
      expect(viagens.atualizar).toHaveBeenCalledWith('u', 'v', {
        title: 'Novo',
        startDate: '2026-03-01',
        endDate: '2026-03-04',
        durationDays: null,
        destinations: [{ cityId: 'c1', customName: null }, { cityId: null, customName: 'Sintra' }],
      });
      expect(visitas.reconciliarViagem).toHaveBeenCalledWith('v');
    });

    it('KAN-176: só customName (Lisbon) e só cityId passam; destino vazio é destino', async () => {
      viagens.atualizar.mockResolvedValue('ok');
      expect(await uc.atualizar('u', 'v', { destinations: [{ customName: 'Lisbon' }] })).toMatchObject({ id: 'v1' });
      expect(viagens.atualizar).toHaveBeenCalledWith('u', 'v', {
        destinations: [{ cityId: null, customName: 'Lisbon' }],
      });
      expect(await uc.atualizar('u', 'v', { destinations: [{ cityId: 'c1' }] })).toMatchObject({ id: 'v1' });
      expect(await uc.atualizar('u', 'v', { destinations: [{}] })).toBe('destino');
    });

    it('propaga falha e ficha ausente depois de atualizar', async () => {
      viagens.atualizar.mockResolvedValueOnce('proibido');
      expect(await uc.atualizar('u', 'v', { durationDays: 3 })).toBe('proibido');
      viagens.atualizar.mockResolvedValueOnce('ok');
      viagens.ficha.mockResolvedValueOnce(ficha()).mockResolvedValueOnce(null);
      expect(await uc.atualizar('u', 'v', { durationDays: 3 })).toBe('ausente');
    });
  });

  describe('convites, posse, clone e carteira', () => {
    it('convidar valida, envia e devolve a ficha', async () => {
      expect(await uc.convidar('u', 'v', [{ email: 'x', role: 'junior_assistant' }])).toBe('email');
      viagens.convidar.mockResolvedValueOnce('proibido');
      expect(await uc.convidar('u', 'v', [{ email: 'a@b.co', role: 'junior_assistant' }])).toBe('proibido');
      viagens.convidar.mockResolvedValueOnce([{ email: 'a@b.co', nomeDeQuemConvida: 'A', titulo: 'T', token: 't', idioma: 'en' }]);
      expect(await uc.convidar('u', 'v', [{ email: 'a@b.co', role: 'junior_assistant' }])).toMatchObject({ id: 'v1' });
      expect(remetente.enviarConvite).toHaveBeenCalledOnce();
      viagens.convidar.mockResolvedValueOnce([]);
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.convidar('u', 'v', [])).toBe('ausente');
    });

    it('abre convite, clona, passa posse e consulta ficha', async () => {
      viagens.abrirConvite.mockResolvedValue({ ok: true });
      expect(await uc.abrirConvite('u', 't')).toEqual({ ok: true });
      viagens.clonar.mockResolvedValueOnce('privada');
      expect(await uc.clonar('u', 'v')).toBe('privada');
      viagens.clonar.mockResolvedValueOnce('ausente');
      expect(await uc.clonar('u', 'v')).toBe('ausente');
      viagens.clonar.mockResolvedValueOnce('nova');
      expect(await uc.clonar('u', 'v')).toMatchObject({ id: 'v1' });
      viagens.clonar.mockResolvedValueOnce('nova');
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.clonar('u', 'v')).toBe('ausente');
      viagens.passarPosse.mockResolvedValueOnce('proibido');
      expect(await uc.passarPosse('u', 'v', 'p')).toBe('proibido');
      viagens.passarPosse.mockResolvedValueOnce('ok');
      expect(await uc.passarPosse('u', 'v', 'p')).toMatchObject({ id: 'v1' });
      viagens.passarPosse.mockResolvedValueOnce('ok');
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.passarPosse('u', 'v', 'p')).toBe('ausente');
      expect(await uc.ficha('u', 'v')).toMatchObject({ id: 'v1' });
    });

    it('carteira aceita só filtros conhecidos', async () => {
      expect(await uc.carteira('u', 'xyz')).toBe('filtro');
      viagens.carteira.mockResolvedValue({ itens: [] });
      await uc.carteira('u', 'proximas');
      await uc.carteira('u', 'rascunhos');
      await uc.carteira('u', undefined);
      await uc.carteira('u', '');
      await uc.carteira('u', 'todas');
      expect(viagens.carteira.mock.calls.map((c) => c[1])).toEqual(['proximas', 'rascunhos', 'todas', 'todas', 'todas']);
    });

    it('KAN-156: ficha e carteira passam idioma (pt-BR / en / es)', async () => {
      for (const idioma of ['pt-BR', 'en', 'es'] as const) {
        viagens.ficha.mockResolvedValueOnce(ficha({ destinations: [{ cityName: idioma === 'en' ? 'Lisbon' : 'Lisboa' }] }));
        const lida = await uc.ficha('u', 'v', idioma);
        expect(viagens.ficha).toHaveBeenLastCalledWith('u', 'v', idioma);
        expect(lida?.destinations[0].cityName).toBe(idioma === 'en' ? 'Lisbon' : 'Lisboa');
        viagens.carteira.mockResolvedValueOnce({ trips: [] });
        await uc.carteira('u', 'todas', idioma);
        expect(viagens.carteira).toHaveBeenLastCalledWith('u', 'todas', idioma);
      }
    });
  });

  describe('capa', () => {
    it('guardarCapa recusa mídia inválida', async () => {
      expect(await uc.guardarCapa('u', 'v', Buffer.from('x'), 'text/plain')).toBe('capa');
      expect(await uc.guardarCapa('u', 'v', Buffer.alloc(0), 'image/png')).toBe('capa');
      expect(await uc.guardarCapa('u', 'v', Buffer.alloc(10 * 1024 * 1024 + 1), 'image/png')).toBe('capa');
      expect(arquivos.guardar).not.toHaveBeenCalled();
    });

    it('guardarCapa apaga o arquivo novo se o repositório recusa e o antigo se substitui', async () => {
      viagens.guardarCapa.mockResolvedValueOnce('proibido');
      expect(await uc.guardarCapa('u', 'v', Buffer.from('x'), 'image/png')).toBe('proibido');
      expect(arquivos.apagar).toHaveBeenCalledTimes(1);
      viagens.guardarCapa.mockResolvedValueOnce('ausente');
      expect(await uc.guardarCapa('u', 'v', Buffer.from('x'), 'image/png')).toBe('ausente');
      arquivos.apagar.mockClear();
      viagens.guardarCapa.mockResolvedValueOnce('chave-antiga');
      expect(await uc.guardarCapa('u', 'v', Buffer.from('x'), 'image/webp')).toMatchObject({ id: 'v1' });
      expect(arquivos.apagar).toHaveBeenCalledWith('chave-antiga');
      viagens.guardarCapa.mockResolvedValueOnce(null);
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.guardarCapa('u', 'v', Buffer.from('x'), 'image/jpeg')).toBe('ausente');
    });

    it('renomear limpa o nome e devolve a ficha', async () => {
      viagens.renomear.mockResolvedValueOnce('proibido');
      expect(await uc.renomear('u', 'v', 'p', ' x ')).toBe('proibido');
      viagens.renomear.mockResolvedValueOnce('ok');
      expect(await uc.renomear('u', 'v', 'p', ' Ana ')).toMatchObject({ id: 'v1' });
      expect(viagens.renomear).toHaveBeenLastCalledWith('u', 'v', 'p', 'Ana');
      viagens.renomear.mockResolvedValueOnce('ok');
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.renomear('u', 'v', 'p', 'x')).toBe('ausente');
    });

    it('capa: arquivo local, Unsplash por destino/título e fallback', async () => {
      viagens.chaveDaCapa.mockResolvedValueOnce('ausente');
      expect(await uc.capa('u', 'v')).toBe('ausente');

      viagens.chaveDaCapa.mockResolvedValueOnce('k');
      arquivos.ler.mockResolvedValueOnce({ bytes: Buffer.from('x'), mime: 'image/png' });
      expect(await uc.capa('u', 'v')).toMatchObject({ mime: 'image/png' });

      viagens.chaveDaCapa.mockResolvedValueOnce('k');
      arquivos.ler.mockResolvedValueOnce(null);
      viagens.ficha.mockResolvedValueOnce(null);
      expect(await uc.capa('u', 'v')).toBe('ausente');

      viagens.chaveDaCapa.mockResolvedValueOnce(null);
      viagens.ficha.mockResolvedValueOnce(ficha({ title: 'T', destinations: [{ cityName: null, customName: 'Alfama' }, { name: 'Xx' }, { cityName: ' ' }] }));
      unsplash.fotoExata.mockResolvedValueOnce(null).mockResolvedValueOnce({ bytes: Buffer.from('f'), mime: 'image/jpeg' });
      expect(await uc.capa('u', 'v')).toMatchObject({ mime: 'image/jpeg' });
      expect(unsplash.fotoExata.mock.calls.map((c) => c[0])).toEqual(['Alfama', 'Xx']);

      viagens.chaveDaCapa.mockResolvedValueOnce(null);
      unsplash.fotoExata.mockResolvedValue(null);
      expect(await uc.capa('u', 'v')).toBe('capa');
    });
  });

  describe('KAN-362: aceite de convite notifica o dono', () => {
    it('aceitarConvite chama publicarConviteAceito com tripId e inviteeUserId', async () => {
      viagens.aceitarConvite = vi.fn().mockResolvedValue({ tripId: 't1' });
      viagens.ficha.mockResolvedValue(ficha({ id: 't1', title: 'Lisboa', participants: [{ userId: 'u2', displayName: 'Bob' }] }));
      await uc.aceitarConvite('u2', 'token-abc');
      expect(notificacoes.publicarConviteAceito).toHaveBeenCalledWith(
        expect.objectContaining({ tripId: 't1', inviteeUserId: 'u2', viagem: 'Lisboa', nome: 'Bob' }),
      );
    });

    it('aceitarConvitePorId também notifica', async () => {
      viagens.aceitarConvitePorId = vi.fn().mockResolvedValue({ tripId: 't2' });
      viagens.ficha.mockResolvedValue(ficha({ id: 't2', title: 'Porto', participants: [{ userId: 'u3', displayName: 'Ana' }] }));
      await uc.aceitarConvitePorId('u3', 'invite-1');
      expect(notificacoes.publicarConviteAceito).toHaveBeenCalledWith(
        expect.objectContaining({ tripId: 't2', inviteeUserId: 'u3', viagem: 'Porto', nome: 'Ana' }),
      );
    });

    it('erro de notificação não propaga (fire-and-forget)', async () => {
      viagens.aceitarConvite = vi.fn().mockResolvedValue({ tripId: 't1' });
      notificacoes.publicarConviteAceito.mockRejectedValue(new Error('timeout'));
      await expect(uc.aceitarConvite('u2', 'token-abc')).resolves.toBeDefined();
    });
  });

  describe('KAN-351: ficha pública', () => {
    it('repassa ausente e privada do repositório', async () => {
      viagens.fichaPublica.mockResolvedValueOnce('ausente');
      expect(await uc.fichaPublica('x')).toBe('ausente');

      viagens.fichaPublica.mockResolvedValueOnce('privada');
      expect(await uc.fichaPublica('x')).toBe('privada');
    });

    it('retorna a ficha pública quando disponível', async () => {
      const publica = { id: 'x', title: 'Lisboa', startDate: '2027-01-01', endDate: '2027-01-07', durationDays: 7, destinations: [{ name: 'Lisboa' }], numParadas: 3, hasCover: false };
      viagens.fichaPublica.mockResolvedValueOnce(publica);
      expect(await uc.fichaPublica('x')).toEqual(publica);
    });
  });
});
