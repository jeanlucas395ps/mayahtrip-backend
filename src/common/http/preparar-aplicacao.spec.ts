import { afterEach, describe, expect, it, vi } from 'vitest';
import { VERSAO_API, VERSAO_URI, origensCors, prepararAplicacao } from './preparar-aplicacao';

describe('prepararAplicacao', () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
  });
  const app = () => ({
    enableVersioning: vi.fn(),
    enableCors: vi.fn(),
    useGlobalPipes: vi.fn(),
    use: vi.fn(),
  });
  const preparar = (a = app()) => {
    prepararAplicacao(a as never);
    return a;
  };

  it('versiona em /v1 e valida o corpo', () => {
    const a = preparar();
    expect(VERSAO_URI).toBe(`v${VERSAO_API}`);
    expect(a.enableVersioning).toHaveBeenCalledWith(expect.objectContaining({ defaultVersion: '1' }));
    expect(a.useGlobalPipes).toHaveBeenCalledOnce();
    // compression + cache público + locale
    expect(a.use).toHaveBeenCalledTimes(3);
  });

  it('CORS vem de CORS_ALLOWED_ORIGINS, PANEL_ORIGIN ou do padrão local', () => {
    delete process.env.CORS_ALLOWED_ORIGINS;
    delete process.env.PANEL_ORIGIN;
    process.env.NODE_ENV = 'development';
    expect(preparar().enableCors.mock.calls[0][0].origin).toHaveLength(8);
    process.env.CORS_ALLOWED_ORIGINS = '*';
    expect(preparar().enableCors).toHaveBeenCalledWith({ origin: true, credentials: true });
    process.env.CORS_ALLOWED_ORIGINS = 'TRUE';
    expect(preparar().enableCors.mock.calls[0][0].origin).toBe(true);
    process.env.CORS_ALLOWED_ORIGINS = ' https://a.com ';
    expect(preparar().enableCors.mock.calls[0][0].origin).toBe('https://a.com');
    process.env.CORS_ALLOWED_ORIGINS = 'https://a.com, https://b.com,,';
    expect(preparar().enableCors.mock.calls[0][0].origin).toEqual(['https://a.com', 'https://b.com']);
    delete process.env.CORS_ALLOWED_ORIGINS;
    process.env.PANEL_ORIGIN = 'https://painel';
    expect(preparar().enableCors.mock.calls[0][0].origin).toBe('https://painel');
  });

  it('em produção recusa estrela e aceita a lista explícita', () => {
    process.env.NODE_ENV = 'production';
    process.env.CORS_ALLOWED_ORIGINS = '*';
    expect(() => origensCors()).toThrow(/não pode ser \*/);
    process.env.CORS_ALLOWED_ORIGINS = 'https://web.mayahtrip.com,https://admin-painel.mayahtrip.com';
    expect(origensCors()).toEqual(['https://web.mayahtrip.com', 'https://admin-painel.mayahtrip.com']);
  });

  it('em produção sem configuração não habilita CORS', () => {
    delete process.env.CORS_ALLOWED_ORIGINS;
    delete process.env.PANEL_ORIGIN;
    process.env.NODE_ENV = 'production';
    expect(preparar().enableCors).not.toHaveBeenCalled();
    process.env.CORS_ALLOWED_ORIGINS = ' , ';
    expect(preparar().enableCors).not.toHaveBeenCalled();
  });
});
