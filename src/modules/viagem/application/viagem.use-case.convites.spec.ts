import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ViagemUseCase } from './viagem.use-case';

describe('ViagemUseCase — convites e participantes', () => {
  const viagens = Object.fromEntries(
    ['ficha', 'nomesDasCidades', 'teto', 'hoje', 'moedaAtiva', 'moedaDoUsuario', 'aceitarConvite', 'recusarConvite', 'aceitarConvitePorId', 'recusarConvitePorId', 'alterarPapel', 'remover', 'sair', 'publicar', 'chaveDaCapa'].map((n) => [n, vi.fn()]),
  ) as Record<string, ReturnType<typeof vi.fn>>;
  const arquivos = { ler: vi.fn() };
  const unsplash = { fotoExata: vi.fn() };
  let uc: ViagemUseCase;

  beforeEach(() => {
    for (const mock of [...Object.values(viagens), arquivos.ler, unsplash.fotoExata]) mock.mockReset();
    viagens.ficha.mockResolvedValue({ id: 'v1', title: 'Lisboa', destinations: [] });
    uc = new ViagemUseCase(viagens as never, { registrarDaViagem: vi.fn(), reconciliarViagem: vi.fn(), sincronizarViagensEncerradas: vi.fn() } as never, arquivos as never, { enviarConvite: vi.fn() } as never, unsplash as never, { publicarConviteAceito: vi.fn().mockResolvedValue(undefined) } as never);
  });

  describe.each([
    ['aceitarConvite', 'token-1'],
    ['aceitarConvitePorId', 'invite-1'],
  ] as const)('%s', (metodo, referencia) => {
    it('aceita e devolve a ficha da viagem convidada', async () => {
      viagens[metodo].mockResolvedValue({ tripId: 'v9' });
      expect(await uc[metodo]('u1', referencia)).toMatchObject({ id: 'v1' });
      expect(viagens[metodo]).toHaveBeenCalledWith('u1', referencia);
      expect(viagens.ficha).toHaveBeenCalledWith('u1', 'v9', 'pt-BR');
    });

    it('devolve a falha do repositório sem buscar a ficha', async () => {
      viagens[metodo].mockResolvedValue('convite');
      expect(await uc[metodo]('u1', referencia)).toBe('convite');
      expect(viagens.ficha).not.toHaveBeenCalled();
    });

    it('viagem que sumiu depois do aceite é "ausente"', async () => {
      viagens[metodo].mockResolvedValue({ tripId: 'v9' });
      viagens.ficha.mockResolvedValue(null);
      expect(await uc[metodo]('u1', referencia)).toBe('ausente');
    });
  });

  it('recusar convite (por token ou por id) vai direto ao repositório', async () => {
    viagens.recusarConvite.mockResolvedValue('ok');
    viagens.recusarConvitePorId.mockResolvedValue('convite');
    expect(await uc.recusarConvite('u1', 't')).toBe('ok');
    expect(await uc.recusarConvitePorId('u1', 'i')).toBe('convite');
    expect(viagens.recusarConvite).toHaveBeenCalledWith('u1', 't');
    expect(viagens.recusarConvitePorId).toHaveBeenCalledWith('u1', 'i');
  });

  it('sair da viagem vai direto ao repositório', async () => {
    viagens.sair.mockResolvedValue('ok');
    expect(await uc.sair('u1', 'v1')).toBe('ok');
    expect(viagens.sair).toHaveBeenCalledWith('u1', 'v1');
  });

  describe.each([
    ['alterarPapel', ['u1', 'v1', 'p1', 'experienced_traveler'], ['u1', 'v1', 'p1', 'experienced_traveler']],
    ['remover', ['u1', 'v1', 'p1'], ['u1', 'v1', 'p1']],
    ['publicar', ['u1', 'v1', 'public'], ['u1', 'v1', 'public']],
  ] as const)('%s', (metodo, args, esperado) => {
    const chamar = () => (uc as unknown as Record<string, (...a: unknown[]) => Promise<unknown>>)[metodo](...args);

    it('com sucesso devolve a ficha atualizada', async () => {
      viagens[metodo].mockResolvedValue('ok');
      expect(await chamar()).toMatchObject({ id: 'v1' });
      expect(viagens[metodo]).toHaveBeenCalledWith(...esperado);
    });

    it('com falha devolve o motivo sem buscar a ficha', async () => {
      viagens[metodo].mockResolvedValue('proibido');
      expect(await chamar()).toBe('proibido');
      expect(viagens.ficha).not.toHaveBeenCalled();
    });

    it('ficha sumida é "ausente"', async () => {
      viagens[metodo].mockResolvedValue('ok');
      viagens.ficha.mockResolvedValue(null);
      expect(await chamar()).toBe('ausente');
    });
  });

  describe('casos de borda', () => {
    it('criar com cidade desconhecida e sem título não consegue nomear a viagem', async () => {
      viagens.nomesDasCidades.mockResolvedValue(new Map());
      viagens.teto.mockResolvedValue(null);
      viagens.hoje.mockResolvedValue('2026-01-01');
      expect(await uc.criar('d', { startMode: 'suggested', startDate: '2026-02-01', endDate: '2026-02-03', destinations: [{ cityId: 'zzz' }] })).toBe('nome');
    });

    it('capa ignora destinos e título sem nome e cai em "capa"', async () => {
      viagens.chaveDaCapa.mockResolvedValue(null);
      viagens.ficha.mockResolvedValue({ id: 'v1', title: undefined, destinations: [{}, { cityName: null, customName: null, name: ' ' }] });
      expect(await uc.capa('u1', 'v1')).toBe('capa');
      expect(unsplash.fotoExata).not.toHaveBeenCalled();
    });
  });
});
