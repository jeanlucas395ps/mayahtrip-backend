import { describe, expect, it } from 'vitest';
import { BancoFalso } from '../../../testing/banco-falso';
import { acessoDaViagem } from './acesso';

describe('acessoDaViagem', () => {
  it('devolve o participante, o papel e se é dono', async () => {
    const banco = new BancoFalso().quando('FROM travel.trips t', [{ participant_id: 'p1', role: 'editor', owner: false }]);
    expect(await acessoDaViagem(banco as never, 'viagem', 'user')).toEqual({ participantId: 'p1', role: 'editor', owner: false });
    expect(banco.chamadas[0].parametros).toEqual(['viagem', 'user']);
  });

  it('quem não participa (ou a viagem não existe) é "ausente"', async () => {
    expect(await acessoDaViagem(new BancoFalso().quando('FROM travel.trips t', []) as never, 'v', 'u')).toBe('ausente');
  });

  it('dono sem linha de participante é "ausente": o acesso exige o registro de participante', async () => {
    const banco = new BancoFalso().quando('FROM travel.trips t', [{ participant_id: null, role: 'owner', owner: true }]);
    expect(await acessoDaViagem(banco as never, 'v', 'u')).toBe('ausente');
  });
});
