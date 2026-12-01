import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { montarApp } from '../../../../testing/app-http';
import { AdminGuard } from '../../../admin/interface/http/guards/admin.guard';
import { ComprasUseCase } from '../../application/compras.use-case';
import { DocumentosUseCase } from '../../application/documentos.use-case';
import { MalaUseCase } from '../../application/mala.use-case';
import { ComprasAdminController } from './compras-admin.controller';
import { DocumentosAdminController } from './documentos-admin.controller';
import { MalaTripAdminController } from './mala-trip-admin.controller';

/** As três leituras admin por viagem têm o mesmo contrato: lista ou 404 "Viagem não encontrada.". */
const casos = [
  { nome: 'compras', rota: 'shopping', controller: ComprasAdminController, token: ComprasUseCase, corpo: { items: [{ id: 'i1' }] } },
  { nome: 'documentos', rota: 'documents', controller: DocumentosAdminController, token: DocumentosUseCase, corpo: { documents: [], links: [] } },
  { nome: 'mala', rota: 'packing', controller: MalaTripAdminController, token: MalaUseCase, corpo: { bags: [] } },
];

describe.each(casos)('admin lê $nome da viagem (HTTP)', ({ rota, controller, token, corpo }) => {
  let app: INestApplication;
  afterEach(() => app.close());

  async function subir(resultado: unknown) {
    const listarComoAdmin = vi.fn().mockResolvedValue(resultado);
    app = await montarApp({ controllers: [controller], providers: [{ provide: token, useValue: { listarComoAdmin } }], guards: [AdminGuard] });
    return listarComoAdmin;
  }

  it('devolve a leitura da viagem pedida', async () => {
    const listarComoAdmin = await subir(corpo);
    const res = await request(app.getHttpServer()).get(`/v1/admin/trips/t1/${rota}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(corpo);
    expect(listarComoAdmin).toHaveBeenCalledWith('t1');
  });

  it('viagem inexistente é 404', async () => {
    await subir('ausente');
    const res = await request(app.getHttpServer()).get(`/v1/admin/trips/t1/${rota}`);
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Viagem não encontrada.');
  });
});
