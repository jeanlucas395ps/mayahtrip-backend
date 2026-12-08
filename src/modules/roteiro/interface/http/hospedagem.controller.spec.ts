import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTA_DE_TESTE, montarApp } from '../../../../testing/app-http';
import { AccessTokenGuard } from '../../../identidade/interface/http/guards/access-token.guard';
import { HospedagemUseCase } from '../../application/hospedagem.use-case';
import { HospedagemController } from './hospedagem.controller';

const VIAGEM = '11111111-1111-4111-8111-111111111111';
const BASE = `/v1/trips/${VIAGEM}/lodgings`;

describe('HospedagemController (HTTP)', () => {
  const hospedagens = Object.fromEntries(['listar', 'criar', 'atualizar', 'remover'].map((nome) => [nome, vi.fn()])) as Record<string, ReturnType<typeof vi.fn>>;
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    for (const mock of Object.values(hospedagens)) mock.mockReset();
    hospedagens.criar.mockResolvedValue({ id: 'h1', name: 'Apartamento da Eva', nightsTotal: 4 });
    hospedagens.atualizar.mockResolvedValue({ id: 'h1', name: 'Apartamento da Eva', nightsTotal: 4 });
    hospedagens.remover.mockResolvedValue('ok');
    app = await montarApp({
      controllers: [HospedagemController],
      providers: [{ provide: HospedagemUseCase, useValue: hospedagens }],
      guards: [AccessTokenGuard],
    });
  });
  afterEach(() => app.close());

  it('cria hospedagem manual e recusa check-out antes do check-in', async () => {
    const corpo = {
      name: 'Apartamento da Eva',
      lodgingType: 'apartment',
      source: 'manual',
      checkInAt: '2026-12-25T15:00:00+01:00',
      checkOutAt: '2026-12-29T11:00:00+01:00',
      autoItems: true,
    };
    await http().post(BASE).send(corpo).expect(201);
    expect(hospedagens.criar).toHaveBeenCalledWith(CONTA_DE_TESTE, VIAGEM, expect.objectContaining({ name: 'Apartamento da Eva', source: 'manual', autoItems: true }));
    hospedagens.criar.mockResolvedValue({ falha: 'estadiaOrdem' });
    const recusa = await http()
      .post(BASE)
      .send({ ...corpo, checkOutAt: '2026-12-24T11:00:00+01:00' })
      .expect(422);
    expect(recusa.body.message).toBe('O check-out precisa ser depois do check-in.');
  });

  it('devolve 404 para viagem de outra conta e aviso quando o manual fica fora', async () => {
    hospedagens.listar.mockResolvedValue('ausente');
    await http().get(BASE).expect(404);
    hospedagens.atualizar.mockResolvedValue({ id: 'h1', name: 'Eva', nightsTotal: 2, warnings: ['manuaisFora'] });
    const resposta = await http().patch(`${BASE}/h1`).send({ checkOutAt: '2026-12-27T11:00:00+01:00' }).expect(200);
    expect(resposta.body.warnings).toEqual(['Há momentos manuais desta hospedagem fora da nova estadia.']);
    hospedagens.remover.mockResolvedValue('hospedagem');
    await http().delete(`${BASE}/h1`).expect(404);
  });
});
