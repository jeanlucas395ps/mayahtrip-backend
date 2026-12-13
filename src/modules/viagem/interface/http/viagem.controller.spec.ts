import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { ViagemUseCase } from '../../application/viagem.use-case';
import { ConviteController, ViagemController } from './viagem.controller';

const V = '11111111-1111-4111-8111-111111111111';
const P = '22222222-2222-4222-8222-222222222222';
const CIDADE = '33333333-3333-4333-8333-333333333333';
const FICHA = { id: V };
const METODOS = ['carteira', 'criar', 'atualizar', 'convidar', 'capa', 'guardarCapa', 'alterarPapel', 'remover', 'excluir', 'sair', 'publicar', 'clonar', 'passarPosse', 'renomear', 'ficha', 'abrirConvite', 'aceitarConvite', 'recusarConvite', 'aceitarConvitePorId', 'recusarConvitePorId'];

describe('ViagemController e ConviteController (HTTP)', () => {
  const viagens = Object.fromEntries(METODOS.map((nome) => [nome, vi.fn()])) as Record<string, ReturnType<typeof vi.fn>>;
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(viagens)) mock.mockReset();
    app = await montarApp({ controllers: [ViagemController, ConviteController], providers: [{ provide: ViagemUseCase, useValue: viagens }], guards: [AccessTokenGuard] });
  });
  afterEach(() => app.close());

  describe('falhas do caso de uso viram o HTTP certo (mensagem e status)', () => {
    it.each([
      ['ausente', 404, 'Viagem não encontrada.'],
      ['cidade', 400, 'Cidade não encontrada.'],
      ['destino', 400, 'Escolha ao menos um destino.'],
      ['data', 400, 'Informe a ida e a volta, a partir de hoje, ou só a duração.'],
      ['dias', 400, 'A viagem passa do teto de dias.'],
      ['modo', 400, 'Viagens com mais de 14 dias começam do zero.'],
      ['moeda', 400, 'Escolha uma moeda ativa.'],
      ['orcamento', 400, 'Informe o valor e a moeda do orçamento.'],
      ['nome', 400, 'O nome da viagem passou de 255 caracteres.'],
      ['nomeVazio', 400, 'O nome da viagem é obrigatório.'],
      ['capa', 400, 'Envie uma imagem JPG, PNG ou WebP.'],
      ['proibido', 403, 'Você não pode editar esta viagem.'],
      ['duplicado', 409, 'Já existe alguém com esse nome nesta viagem.'],
      ['email', 400, 'Digite um e-mail válido.'],
      ['pessoa', 409, 'Essa pessoa já está nesta viagem.'],
      ['semConvite', 403, 'Você não pode convidar para esta viagem.'],
      ['convite', 404, 'Convite não encontrado.'],
      ['alheio', 403, 'Este convite é de outra pessoa.'],
      ['usado', 409, 'Este convite já foi usado.'],
      ['papel', 403, 'Só o dono altera o papel.'],
      ['crianca', 409, 'O papel da criança sem conta não foi nomeado.'],
      ['posse', 403, 'Só o dono passa a posse.'],
      ['saida', 409, 'O dono não sai da viagem. Passe a posse antes.'],
      ['remover', 403, 'Você não pode remover esta pessoa.'],
      ['saldo', 409, 'Acerte as contas antes de remover este participante.'],
      ['sumido', 404, 'Participante não encontrado.'],
      ['entrada', 409, 'Escolha alguém que já entrou na viagem.'],
      ['privada', 404, 'Esta viagem é privada.'],
      ['publicar', 403, 'Só o dono publica a viagem.'],
      ['config', 500, 'A configuração da viagem não está disponível.'],
      ['qualquer-outra', 500, 'Não foi possível concluir a operação da viagem.'],
    ])('%s → %i', async (falha, status, mensagem) => {
      viagens.criar.mockResolvedValue(falha);
      const r = await http().post('/v1/trips').send({ startMode: 'from_scratch', destinations: [] }).expect(status);
      expect(r.body.message).toBe(mensagem);
    });
  });

  describe('carteira e ficha', () => {
    it('KAN-137: GET /v1/trips nunca recebe Cache-Control public', async () => {
      viagens.carteira.mockResolvedValueOnce({ proximas: [] });
      const r = await http().get('/v1/trips').expect(200);
      expect(r.headers['cache-control']).toBe('no-store');
      expect(String(r.headers['cache-control'] ?? '')).not.toMatch(/public/);
    });

    it('lista com filtro; filtro recusado → 400', async () => {
      viagens.carteira.mockResolvedValueOnce({ proximas: [] });
      expect((await http().get('/v1/trips?filtro=proximas').expect(200)).body).toEqual({ proximas: [] });
      expect(viagens.carteira).toHaveBeenCalledWith(CONTA_DE_TESTE, 'proximas', undefined);
      viagens.carteira.mockResolvedValueOnce('filtro');
      expect((await http().get('/v1/trips?filtro=zzz').expect(400)).body.message).toBe('Filtro inválido.');
    });

    it('KAN-156: carteira e ficha repassam ?idioma=', async () => {
      const comLisboa = { ...FICHA, destinations: [{ cityName: 'Lisboa', name: 'Lisboa' }] };
      viagens.carteira.mockResolvedValueOnce({ trips: [comLisboa] });
      await http().get('/v1/trips').query({ idioma: 'pt-BR' }).expect(200);
      expect(viagens.carteira).toHaveBeenCalledWith(CONTA_DE_TESTE, undefined, 'pt-BR');
      viagens.ficha.mockResolvedValueOnce(comLisboa);
      expect((await http().get(`/v1/trips/${V}`).query({ idioma: 'en' }).expect(200)).body.destinations[0].cityName).toBe('Lisboa');
      expect(viagens.ficha).toHaveBeenCalledWith(CONTA_DE_TESTE, V, 'en');
    });

    it('ficha da viagem; inexistente → 404', async () => {
      viagens.ficha.mockResolvedValueOnce(FICHA);
      expect((await http().get(`/v1/trips/${V}`).expect(200)).body).toEqual(FICHA);
      expect(viagens.ficha).toHaveBeenCalledWith(CONTA_DE_TESTE, V, undefined);
      viagens.ficha.mockResolvedValueOnce(null);
      expect((await http().get(`/v1/trips/${V}`).expect(404)).body.message).toBe('Viagem não encontrada.');
    });
  });

  describe('criar e atualizar', () => {
    beforeEach(() => {
      viagens.criar.mockResolvedValue(FICHA);
      viagens.atualizar.mockResolvedValue(FICHA);
    });

    it('cria (201) com validação do DTO', async () => {
      const corpo = { startMode: 'suggested', destinations: [{ cityId: CIDADE }], adultCount: 2, budgetAmount: 1500.5, budgetCurrency: 'brl' };
      await http().post('/v1/trips').send(corpo).expect(201);
      expect(viagens.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, expect.objectContaining(corpo));
      const semMode = { destinations: [{ cityId: CIDADE }] };
      await http().post('/v1/trips').send(semMode).expect(201);
      expect(viagens.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, expect.objectContaining({ startMode: 'suggested' }));
      for (const invalido of [
        { startMode: 'x', destinations: [] }, { startMode: 'suggested', destinations: [], adultCount: 0 },
        { startMode: 'suggested', destinations: [], childCount: 11 }, { startMode: 'suggested', destinations: [], budgetCurrency: 'REAL' },
        { startMode: 'suggested', destinations: [{ cityId: 'x' }] }, { startMode: 'suggested', destinations: [], startDate: '1/2/2026' },
        { startMode: 'suggested', destinations: [], extra: 1 },
      ]) await http().post('/v1/trips').send(invalido).expect(400);
    });

    it('atualiza com os campos opcionais', async () => {
      await http().patch(`/v1/trips/${V}`).send({ title: 'Nova', durationDays: 3 }).expect(200);
      expect(viagens.atualizar).toHaveBeenCalledWith(CONTA_DE_TESTE, V, expect.objectContaining({ title: 'Nova', durationDays: 3 }));
      await http().patch(`/v1/trips/${V}`).send({ durationDays: 0 }).expect(400);
    });

    it('KAN-177 AC-O2: título com 256 caracteres devolve a mensagem em português, não o inglês do DTO', async () => {
      viagens.atualizar.mockResolvedValue('nome');
      const r = await http().patch(`/v1/trips/${V}`).send({ title: 'x'.repeat(256) }).expect(400);
      const mensagem = Array.isArray(r.body.message) ? r.body.message.join(' ') : r.body.message;
      expect(mensagem).toBe('O nome da viagem passou de 255 caracteres.');
      expect(mensagem).not.toMatch(/must be shorter/i);
    });


    it('KAN-176: PATCH com destinations (cityId e customName) e rejeita item inválido', async () => {
      await http()
        .patch(`/v1/trips/${V}`)
        .send({ destinations: [{ cityId: CIDADE }, { customName: 'Lisbon' }] })
        .expect(200);
      expect(viagens.atualizar).toHaveBeenCalledWith(
        CONTA_DE_TESTE,
        V,
        expect.objectContaining({
          destinations: [{ cityId: CIDADE }, { customName: 'Lisbon' }],
        }),
      );
      await http().patch(`/v1/trips/${V}`).send({ destinations: [{ cityId: 'nao-uuid' }] }).expect(400);
      await http().patch(`/v1/trips/${V}`).send({ title: 'Só título', startDate: '2026-06-01', endDate: '2026-06-05' }).expect(200);
    });
  });

  describe('convites da viagem', () => {
    it('convida (201) com e-mail aparado e papel válido', async () => {
      viagens.convidar.mockResolvedValue(FICHA);
      await http().post(`/v1/trips/${V}/invitations`).send({ email: '  ana@x.com ', role: 'junior_assistant' }).expect(201);
      expect(viagens.convidar).toHaveBeenCalledWith(CONTA_DE_TESTE, V, [{ email: 'ana@x.com', role: 'junior_assistant' }]);
      await http().post(`/v1/trips/${V}/invitations`).send({ email: 'a@b.c', role: 'dono' }).expect(400);
    });

    it('aceita, recusa e abre convites por token', async () => {
      viagens.abrirConvite.mockResolvedValueOnce({ tripTitle: 'Rio' });
      expect((await http().post('/v1/invitations/open').send({ token: 't1' }).expect(201)).body).toEqual({ tripTitle: 'Rio' });
      viagens.abrirConvite.mockResolvedValueOnce('convite');
      await http().post('/v1/invitations/open').send({ token: 't1' }).expect(404);
      viagens.aceitarConvite.mockResolvedValueOnce(FICHA);
      await http().post('/v1/invitations/accept').send({ token: 't1' }).expect(201);
      expect(viagens.aceitarConvite).toHaveBeenCalledWith(CONTA_DE_TESTE, 't1');
      viagens.aceitarConvite.mockResolvedValueOnce('alheio');
      await http().post('/v1/invitations/accept').send({ token: 't1' }).expect(403);
      viagens.recusarConvite.mockResolvedValueOnce('ok');
      expect((await http().post('/v1/invitations/decline').send({ token: 't1' }).expect(201)).body).toEqual({ status: 'declined' });
      viagens.recusarConvite.mockResolvedValueOnce('usado');
      await http().post('/v1/invitations/decline').send({ token: 't1' }).expect(409);
      await http().post('/v1/invitations/open').send({ token: '' }).expect(400);
    });

    it('aceita e recusa convites pelo id', async () => {
      viagens.aceitarConvitePorId.mockResolvedValueOnce(FICHA);
      await http().post('/v1/invitations/i1/accept').expect(201);
      expect(viagens.aceitarConvitePorId).toHaveBeenCalledWith(CONTA_DE_TESTE, 'i1');
      viagens.aceitarConvitePorId.mockResolvedValueOnce('convite');
      await http().post('/v1/invitations/i1/accept').expect(404);
      viagens.recusarConvitePorId.mockResolvedValueOnce('ok');
      expect((await http().post('/v1/invitations/i1/decline').expect(201)).body).toEqual({ status: 'declined' });
      viagens.recusarConvitePorId.mockResolvedValueOnce('alheio');
      await http().post('/v1/invitations/i1/decline').expect(403);
    });
  });

  describe('capa', () => {
    it('baixa a capa com o content-type do arquivo; viagem ou capa ausentes → 404 com mensagens distintas', async () => {
      viagens.capa.mockResolvedValueOnce({ bytes: Buffer.from('img'), mime: 'image/webp' });
      const r = await http().get(`/v1/trips/${V}/cover`).expect(200);
      expect(r.headers['content-type']).toMatch(/image\/webp/);
      expect(r.body.toString()).toBe('img');
      viagens.capa.mockResolvedValueOnce('ausente');
      expect((await http().get(`/v1/trips/${V}/cover`).expect(404)).body.message).toBe('Viagem não encontrada.');
      viagens.capa.mockResolvedValueOnce('capa');
      expect((await http().get(`/v1/trips/${V}/cover`).expect(404)).body.message).toBe('A viagem não tem capa.');
    });

    it('envia a capa (201); sem arquivo → 400; falha do caso de uso e limite de 10 MB', async () => {
      expect((await http().post(`/v1/trips/${V}/cover`).expect(400)).body.message).toBe('Envie uma imagem JPG, PNG ou WebP.');
      const buffer = Buffer.from('img');
      viagens.guardarCapa.mockResolvedValueOnce(FICHA);
      await http().post(`/v1/trips/${V}/cover`).attach('arquivo', buffer, { filename: 'c.png', contentType: 'image/png' }).expect(201);
      expect(viagens.guardarCapa).toHaveBeenCalledWith(CONTA_DE_TESTE, V, buffer, 'image/png');
      viagens.guardarCapa.mockResolvedValueOnce('capa');
      await http().post(`/v1/trips/${V}/cover`).attach('arquivo', buffer, { filename: 'c.txt', contentType: 'text/plain' }).expect(400);
      await http().post(`/v1/trips/${V}/cover`).attach('arquivo', Buffer.alloc(10 * 1024 * 1024 + 1), { filename: 'g.png', contentType: 'image/png' }).expect(413);
    });
  });

  describe('participantes, posse e publicação', () => {
    beforeEach(() => Object.values(viagens).forEach((m) => m.mockResolvedValue(FICHA)));

    it('altera o papel, renomeia (aparado), remove e passa a posse', async () => {
      await http().patch(`/v1/trips/${V}/participants/${P}/role`).send({ role: 'experienced_traveler' }).expect(200);
      expect(viagens.alterarPapel).toHaveBeenCalledWith(CONTA_DE_TESTE, V, P, 'experienced_traveler');
      await http().patch(`/v1/trips/${V}/participants/${P}/role`).send({ role: 'dono' }).expect(400);
      await http().patch(`/v1/trips/${V}/participants/${P}`).send({ displayName: '  Ana  ' }).expect(200);
      expect(viagens.renomear).toHaveBeenCalledWith(CONTA_DE_TESTE, V, P, 'Ana');
      await http().patch(`/v1/trips/${V}/participants/${P}`).send({ displayName: '   ' }).expect(400);
      await http().delete(`/v1/trips/${V}/participants/${P}`).expect(200);
      expect(viagens.remover).toHaveBeenCalledWith(CONTA_DE_TESTE, V, P);
      await http().post(`/v1/trips/${V}/ownership`).send({ participantId: P }).expect(201);
      expect(viagens.passarPosse).toHaveBeenCalledWith(CONTA_DE_TESTE, V, P);
      await http().post(`/v1/trips/${V}/ownership`).send({ participantId: 'x' }).expect(400);
    });

    it('sair responde { status: "left" }; o dono não sai (409)', async () => {
      viagens.sair.mockResolvedValueOnce('ok');
      expect((await http().post(`/v1/trips/${V}/leave`).expect(201)).body).toEqual({ status: 'left' });
      viagens.sair.mockResolvedValueOnce('saida');
      expect((await http().post(`/v1/trips/${V}/leave`).expect(409)).body.message).toMatch(/dono não sai/);
    });

    it('KAN-203: excluir responde { status: "deleted" }; não-dono → 403', async () => {
      viagens.excluir.mockResolvedValueOnce('ok');
      expect((await http().delete(`/v1/trips/${V}`).expect(200)).body).toEqual({ status: 'deleted' });
      expect(viagens.excluir).toHaveBeenCalledWith(CONTA_DE_TESTE, V);
      viagens.excluir.mockResolvedValueOnce('proibido');
      expect((await http().delete(`/v1/trips/${V}`).expect(403)).body.message).toMatch(/não pode editar/);
      viagens.excluir.mockResolvedValueOnce('ausente');
      await http().delete(`/v1/trips/${V}`).expect(404);
    });

    it('publica/despublica e clona (201)', async () => {
      await http().patch(`/v1/trips/${V}/visibility`).send({ visibility: 'public' }).expect(200);
      expect(viagens.publicar).toHaveBeenCalledWith(CONTA_DE_TESTE, V, 'public');
      await http().patch(`/v1/trips/${V}/visibility`).send({ visibility: 'secreta' }).expect(400);
      await http().post(`/v1/trips/${V}/clone`).expect(201);
      expect(viagens.clonar).toHaveBeenCalledWith(CONTA_DE_TESTE, V);
      viagens.clonar.mockResolvedValueOnce('privada');
      await http().post(`/v1/trips/${V}/clone`).expect(404);
    });
  });
});
