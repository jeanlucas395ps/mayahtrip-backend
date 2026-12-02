/** Janela semanal do ranking «Em alta» (KAN-147). UTC do servidor. */
export type JanelaEmAlta = 'atual' | 'anterior';

/** D-2: soma simples; pesos 1:1 enquanto o base não definir outros. */
export function scoreEmAlta(likes7d: number, comments7d: number, views7d: number): number {
  return likes7d + comments7d + views7d;
}

/** Só entra no ranking com score > 0. */
export function elegivelEmAlta(score: number): boolean {
  return score > 0;
}

/**
 * Se a janela actual não tem itens elegíveis, usa a semana anterior.
 * Com ambas vazias o chamador devolve items=[] e janela='atual' (tentativa primária).
 */
export function escolherJanelaEmAlta(atualTemElegiveis: boolean): JanelaEmAlta {
  return atualTemElegiveis ? 'atual' : 'anterior';
}

const MS_24H = 24 * 60 * 60 * 1000;

/** Idempotência: no máximo 1 view por (post, visualizador) a cada 24 h. */
export function viewDentroDe24h(ultimaViewAt: Date | null | undefined, agora: Date = new Date()): boolean {
  if (!ultimaViewAt) return false;
  return agora.getTime() - ultimaViewAt.getTime() < MS_24H;
}

/** UUID v4 (RFC 4122) — header X-Device-Id do convidado. */
const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function dispositivoUuidValido(valor: string | undefined | null): boolean {
  return typeof valor === 'string' && UUID_V4.test(valor.trim());
}

/**
 * Chave de visualizador estável sem PII/IP.
 * Prefixo evita colisão teórica entre userId e deviceId no mesmo espaço UUID.
 */
export function chaveDoVisualizador(userId: string | null, deviceId: string | null): string | null {
  if (userId) return `u:${userId}`;
  if (deviceId && dispositivoUuidValido(deviceId)) return `d:${deviceId.trim().toLowerCase()}`;
  return null;
}
