import { describe, expect, it, vi } from 'vitest';
import { SeedAgenteMayaDrawerKan1961794852431593 } from '../migrations/1794852431593-SeedAgenteMayaDrawerKan196';
import { configuracaoMayaDrawer } from '../seeds/agente-maya-drawer';

describe('SeedAgenteMayaDrawerKan196', () => {
  it('AC-O1: semeia trip_advisor ativo (gpt-4o-mini, 0.2, 800, 30 s, prompt do drawer) só sem agente ativo do tipo', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new SeedAgenteMayaDrawerKan1961794852431593().up({ query } as never);

    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain('INSERT INTO maya.maya_model_configs');
    expect(sql).toContain("'openai', 'gpt-4o-mini'");
    expect(sql).toMatch(/SELECT 'openai', 'gpt-4o-mini', \$1::jsonb, true/);
    expect(sql).toMatch(/WHERE NOT EXISTS \(\s*SELECT 1 FROM maya\.maya_model_configs\s*WHERE is_active AND configuration->>'conversationType' = 'trip_advisor'/);
    const config = JSON.parse(String(params[0]));
    expect(config).toMatchObject({
      name: 'Maya drawer',
      conversationType: 'trip_advisor',
      temperature: 0.2,
      maxTokens: 800,
      timeout: 30,
      seededBy: 'KAN-196',
    });
    expect(config.prompts).toContain('Você é Maya');
    expect(config.prompts).toMatch(/NÃO altere roteiro/);
    expect(config.prompts).not.toMatch(/\{[a-z_]+\}/);
  });

  it('AC-O4: nunca faz UPDATE nem DELETE de agentes do admin no up', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new SeedAgenteMayaDrawerKan1961794852431593().up({ query } as never);
    for (const [sql] of query.mock.calls as [string][]) {
      expect(sql).not.toMatch(/\bUPDATE\b|\bDELETE\b|ON CONFLICT/i);
    }
  });

  it('down remove só a linha semeada por esta fatia', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new SeedAgenteMayaDrawerKan1961794852431593().down({ query } as never);
    expect(String(query.mock.calls[0][0])).toBe(
      "DELETE FROM maya.maya_model_configs WHERE configuration->>'seededBy' = 'KAN-196'",
    );
    expect(configuracaoMayaDrawer().seededBy).toBe('KAN-196');
  });
});
