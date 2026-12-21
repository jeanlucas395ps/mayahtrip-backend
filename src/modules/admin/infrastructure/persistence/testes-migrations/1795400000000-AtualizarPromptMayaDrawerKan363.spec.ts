import { describe, expect, it, vi } from 'vitest';
import { AtualizarPromptMayaDrawerKan3631795400000000 } from '../migrations/1795400000000-AtualizarPromptMayaDrawerKan363';
import { PROMPT_MAYA_DRAWER } from '../seeds/agente-maya-drawer';

describe('AtualizarPromptMayaDrawerKan363', () => {
  it('atualiza apenas o agente semeado pela KAN-196 que ainda contém NÃO crie viagem', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new AtualizarPromptMayaDrawerKan3631795400000000().up({ query } as never);
    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("configuration->>'seededBy' = 'KAN-196'");
    expect(sql).toContain("LIKE '%NÃO crie viagem%'");
    expect(params[0]).toBe(PROMPT_MAYA_DRAWER);
    expect(String(params[0])).not.toMatch(/NÃO crie viagem/);
  });
});
