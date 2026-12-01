export interface RespostaAsaas {
  ok: boolean;
  status: number;
  json: Record<string, unknown> | null;
}

export interface AmbienteAsaas {
  ASAAS_API_KEY?: string;
  ASAAS_API_URL?: string;
  ASAAS_ENV?: string;
}

type Busca = typeof fetch;

/**
 * Cliente HTTP da Asaas. O corpo com cartão não é registrado.
 * A chave sai só no header access_token.
 */
export class AsaasHttp {
  constructor(
    private readonly buscar: Busca = fetch,
    private readonly ambiente: AmbienteAsaas = process.env,
  ) {}

  configurado(): boolean {
    return Boolean(this.ambiente.ASAAS_API_KEY);
  }

  base(): string {
    const informada = this.ambiente.ASAAS_API_URL?.replace(/\/$/, '');
    if (informada) return informada;
    return this.ambiente.ASAAS_ENV === 'production' ? 'https://api.asaas.com/v3' : 'https://api-sandbox.asaas.com/v3';
  }

  async pedir(method: string, caminho: string, corpo?: Record<string, unknown>): Promise<RespostaAsaas> {
    const resposta = await this.buscar(`${this.base()}${caminho}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        access_token: this.ambiente.ASAAS_API_KEY ?? '',
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    const texto = await resposta.text();
    let json: Record<string, unknown> | null = null;
    if (texto) {
      try {
        const lido = JSON.parse(texto) as unknown;
        json = lido && typeof lido === 'object' ? (lido as Record<string, unknown>) : null;
      } catch {
        json = null;
      }
    }
    return { ok: resposta.ok, status: resposta.status, json };
  }
}

export function textoDe(valor: unknown): string | null {
  return typeof valor === 'string' && valor.length > 0 ? valor : null;
}

export function idDe(json: Record<string, unknown> | null): string | null {
  return textoDe(json?.id);
}
