type Resposta = unknown[] | ((parametros: unknown[]) => unknown[]);

/**
 * DataSource de teste para use cases que falam SQL direto: cada consulta é roteada pelo trecho
 * de SQL que a identifica e devolve as linhas combinadas. Consulta sem rota falha o teste, então
 * nenhum SQL novo passa despercebido. Registra tudo o que foi executado para asserções.
 */
export class BancoFalso {
  readonly chamadas: { sql: string; parametros: unknown[] }[] = [];
  private readonly rotas: { trecho: string; resposta: Resposta }[] = [];

  /** `trecho` é comparado com o SQL de espaços colapsados. Rotas mais recentes vencem, então um teste pode sobrescrever o padrão do `beforeEach`. */
  quando(trecho: string, resposta: Resposta): this {
    this.rotas.unshift({ trecho, resposta });
    return this;
  }

  query = async (sql: string, parametros: unknown[] = []): Promise<unknown[]> => {
    const normalizado = sql.replace(/\s+/g, ' ').trim();
    this.chamadas.push({ sql: normalizado, parametros });
    const rota = this.rotas.find((candidata) => normalizado.includes(candidata.trecho));
    if (!rota) throw new Error(`SQL sem rota no BancoFalso: ${normalizado.slice(0, 120)}`);
    return typeof rota.resposta === 'function' ? rota.resposta(parametros) : rota.resposta;
  };

  executadas(trecho: string): { sql: string; parametros: unknown[] }[] {
    return this.chamadas.filter((chamada) => chamada.sql.includes(trecho));
  }
}
