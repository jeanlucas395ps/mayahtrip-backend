export class ChaveAusenteError extends Error {
  readonly code = 'chave_ausente';

  constructor() {
    super('Chave da OpenAI ausente.');
    this.name = 'ChaveAusente';
  }
}

export class AgenteAusenteError extends Error {
  readonly code = 'agent_missing';

  constructor(tipo?: string) {
    super(tipo ? `Nenhum agente ativo do tipo ${tipo}.` : 'Nenhum agente ativo.');
    this.name = 'AgenteAusente';
  }
}

export class TimeoutOpenAiError extends Error {
  readonly code = 'openai_timeout';

  constructor() {
    super('A OpenAI excedeu o tempo limite.');
    this.name = 'Timeout';
  }
}

export class LimiteOpenAiError extends Error {
  readonly code = 'openai_rate_limit';

  constructor() {
    super('Limite da OpenAI atingido.');
    this.name = 'LimiteOpenAi';
  }
}

export class RespostaInvalidaError extends Error {
  readonly code = 'openai_invalid_response';

  constructor() {
    super('Resposta da OpenAI inválida.');
    this.name = 'RespostaInvalida';
  }
}

export class ErroOpenAiError extends Error {
  readonly code = 'openai_error';
  readonly status?: number;

  constructor(status?: number) {
    super(status ? `Erro da OpenAI (HTTP ${status}).` : 'Erro da OpenAI.');
    this.name = 'ErroOpenAi';
    this.status = status;
  }
}
