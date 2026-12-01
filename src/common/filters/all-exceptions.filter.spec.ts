import { BadRequestException, Controller, Get, HttpException, INestApplication, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerException } from '@nestjs/throttler';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Logger } from '@nestjs/common';
import { MetricsService } from '../logging/metrics.service';
import { AllExceptionsFilter } from './all-exceptions.filter';

@Controller('falhas')
class FalhasController {
  @Get('http-texto') textual() { throw new HttpException('Texto simples', 418); }
  @Get('http-objeto') objeto() { throw new BadRequestException({ message: ['campo inválido'], error: 'Bad Request' }); }
  @Get('limite') limite() { throw new ThrottlerException(); }
  @Get('interno') interno() { throw new Error('senha do banco: hunter2'); }
  @Get('valor-solto') solto() { throw { token: 'segredo', detalhe: 1 }; }
}

describe('AllExceptionsFilter', () => {
  const metrics = new MetricsService();
  let app: INestApplication;
  let logs: string[];

  beforeEach(async () => {
    logs = [];
    vi.spyOn(Logger.prototype, 'error').mockImplementation((mensagem: unknown) => void logs.push(String(mensagem)));
    @Module({ controllers: [FalhasController], providers: [{ provide: MetricsService, useValue: metrics }, { provide: APP_FILTER, useClass: AllExceptionsFilter }] })
    class ModuloDeTeste {}
    app = (await Test.createTestingModule({ imports: [ModuloDeTeste] }).compile()).createNestApplication();
    await app.init();
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('exceção HTTP com texto vira { message } com status, caminho, correlationId e horário', async () => {
    const r = await http().get('/falhas/http-texto').set('x-correlation-id', 'corr-1').expect(418);
    expect(r.body).toMatchObject({ message: 'Texto simples', statusCode: 418, correlationId: 'corr-1', path: '/falhas/http-texto' });
    expect(new Date(r.body.timestamp).toString()).not.toBe('Invalid Date');
  });

  it('exceção HTTP com corpo objeto preserva o corpo original', async () => {
    const r = await http().get('/falhas/http-objeto').expect(400);
    expect(r.body).toMatchObject({ message: ['campo inválido'], error: 'Bad Request', statusCode: 400 });
  });

  it('sem cabeçalho nem middleware o correlationId é "desconhecido"', async () => {
    expect((await http().get('/falhas/http-texto')).body.correlationId).toBe('desconhecido');
  });

  it('erro interno nunca vaza a mensagem ao cliente, mas é logado (nome e mensagem)', async () => {
    const r = await http().get('/falhas/interno').expect(500);
    expect(r.body.message).toBe('Erro interno. Tente novamente mais tarde.');
    expect(JSON.stringify(r.body)).not.toContain('hunter2');
    const log = JSON.parse(logs[0]);
    expect(log).toMatchObject({ status: 500, method: 'GET', path: '/falhas/interno', exception: { name: 'Error', message: 'senha do banco: hunter2' } });
  });

  it('valor lançado que não é Error é logado com os campos sensíveis redigidos', async () => {
    const r = await http().get('/falhas/valor-solto').expect(500);
    expect(r.body.message).toBe('Erro interno. Tente novamente mais tarde.');
    expect(JSON.parse(logs[0]).exception).toEqual({ token: '[redacted]', detalhe: 1 });
  });

  it('limite de taxa usa mensagem fixa e incrementa a métrica de rejeições (só nele)', async () => {
    const contagem = async () => (await metrics.rejeicoesPorLimite.get()).values[0]?.value ?? 0;
    const antes = await contagem();
    await http().get('/falhas/http-texto');
    expect(await contagem()).toBe(antes);
    const r = await http().get('/falhas/limite').expect(429);
    expect(r.body.message).toBe('Limite de taxa excedido.');
    expect(await contagem()).toBe(antes + 1);
  });
});
