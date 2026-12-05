import { describe, expect, it, vi } from 'vitest';
import { PreferenciaGravada } from '../../domain/preferencia';
import { PreferenciaUseCase } from './preferencia.use-case';

const base: PreferenciaGravada = { userId: 'u1', segueIdioma: true, idioma: 'pt-BR', segueMoeda: true, moeda: 'EUR', fuso: 'Europe/Lisbon' };
const lisbon = { pais: 'PT', paisNome: 'Portugal', cidade: 'Lisbon', moeda: 'EUR', fuso: 'Europe/Lisbon' };

function montar(lugar: typeof lisbon | null) {
  const repo = {
    buscar: vi.fn().mockResolvedValue(base),
    salvar: vi.fn(),
    moedasDeExibicao: vi.fn().mockResolvedValue(new Set(['EUR', 'BRL'])),
  };
  const localizador = { porIp: vi.fn().mockResolvedValue(lugar) };
  const tradutor = { traduzir: vi.fn().mockResolvedValue({ cidade: 'Lisboa', pais: 'Portugal' }) };
  return { uc: new PreferenciaUseCase(repo as never, localizador as never, tradutor as never), tradutor };
}

describe('PreferenciaUseCase — cidade e país traduzidos (KAN-166)', () => {
  it('AC-O1: com ?idioma traduz cidade e país pelo catálogo geográfico', async () => {
    const { uc, tradutor } = montar(lisbon);
    const visao = await uc.ver('u1', '8.8.8.8', 'pt-BR');
    expect(visao).toMatchObject({ cidade: 'Lisboa', pais: 'Portugal' });
    expect(tradutor.traduzir).toHaveBeenCalledWith({ cidade: 'Lisbon', paisCodigo: 'PT', paisNome: 'Portugal' }, 'pt-BR');
  });

  it('sem ?idioma mantém o nome original (comportamento anterior)', async () => {
    const { uc, tradutor } = montar(lisbon);
    expect(await uc.ver('u1', '8.8.8.8')).toMatchObject({ cidade: 'Lisbon', pais: 'Portugal' });
    expect(tradutor.traduzir).not.toHaveBeenCalled();
  });

  it('sem localização não chama o tradutor', async () => {
    const { uc, tradutor } = montar(null);
    expect(await uc.ver('u1', '10.0.0.1', 'es')).toMatchObject({ cidade: null, pais: null });
    expect(tradutor.traduzir).not.toHaveBeenCalled();
  });

  it('editar também devolve traduzido', async () => {
    const { uc } = montar(lisbon);
    expect(await uc.editar('u1', { moeda: 'EUR' }, '8.8.8.8', 'pt-BR')).toMatchObject({ cidade: 'Lisboa' });
  });
});
