import { describe, expect, it } from 'vitest';
import { metricsAberto } from './metrics-acesso';

describe('metricsAberto', () => {
  it('em production sem token fica fechado', () => {
    expect(metricsAberto('production', '', undefined, '203.0.113.8')).toBe(false);
    expect(metricsAberto('production', undefined, 'Bearer x', '203.0.113.8')).toBe(false);
  });

  it('em development sem token fica aberto', () => {
    expect(metricsAberto('development', '', undefined, undefined)).toBe(true);
    expect(metricsAberto('test', undefined, undefined, undefined)).toBe(true);
  });

  it('com token só abre para o Bearer certo', () => {
    expect(metricsAberto('production', 'segredo', 'Bearer segredo', '203.0.113.8')).toBe(true);
    expect(metricsAberto('production', 'segredo', 'Bearer outro', '203.0.113.8')).toBe(false);
    expect(metricsAberto('production', 'segredo', 'segredo', '203.0.113.8')).toBe(false);
    expect(metricsAberto('development', 'segredo', undefined, undefined)).toBe(false);
  });

  it('o loopback abre mesmo em production sem token', () => {
    expect(metricsAberto('production', '', undefined, '127.0.0.1')).toBe(true);
    expect(metricsAberto('production', '', undefined, '::1')).toBe(true);
    expect(metricsAberto('production', '', undefined, '203.0.113.8')).toBe(false);
  });
});
