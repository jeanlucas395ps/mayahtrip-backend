import { describe, expect, it, vi } from 'vitest';
import { SeedAgenteItineraryDayKan1901794852431589 } from '../migrations/1794852431589-SeedAgenteItineraryDayKan190';
import { configuracaoItineraryDay } from '../seeds/agente-itinerary-day';

describe('SeedAgenteItineraryDayKan190', () => {
  it('AC-O3: insere itinerary_day gpt-4o-mini só se ainda não existir, sem tocar noutros agentes', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    const migration = new SeedAgenteItineraryDayKan1901794852431589();
    await migration.up({ query } as never);

    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("INSERT INTO maya.maya_model_configs");
    expect(sql).toContain("WHERE NOT EXISTS");
    expect(sql).toContain("itinerary_day");
    expect(sql).not.toMatch(/UPDATE maya\.maya_model_configs/i);
    const config = JSON.parse(String(params[0]));
    expect(config).toMatchObject({
      conversationType: 'itinerary_day',
      temperature: 0.1,
      timeout: 180,
      responseFormat: 'json_object',
      name: 'Roteiro dia a dia',
    });
    expect(config.prompts).toMatch(/JSON/i);
    expect(configuracaoItineraryDay().conversationType).toBe('itinerary_day');
  });

  it('down remove só o seed itinerary_day desta fatia', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    await new SeedAgenteItineraryDayKan1901794852431589().down({ query } as never);
    const sql = String(query.mock.calls[0][0]);
    expect(sql).toContain('DELETE FROM maya.maya_model_configs');
    expect(sql).toContain("itinerary_day");
    expect(sql).toContain('Roteiro dia a dia');
  });
});
