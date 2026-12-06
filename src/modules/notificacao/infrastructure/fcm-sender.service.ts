import { Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { createSign } from 'node:crypto';

/**
 * Envia push via FCM HTTP v1 quando `FCM_*` está no ambiente.
 * Sem credencial: deixa delivery `pending` (degradado, não falha o fluxo).
 */
@Injectable()
export class FcmSenderService {
  private readonly log = new Logger(FcmSenderService.name);
  private tokenCache: { valor: string; expiraEm: number } | null = null;

  constructor(@Inject(DataSource) private readonly dados: DataSource) {}

  configurado(): boolean {
    return !!(
      (process.env.FCM_PROJECT_ID ?? '').trim() &&
      (process.env.FCM_CLIENT_EMAIL ?? '').trim() &&
      (process.env.FCM_PRIVATE_KEY ?? '').trim()
    );
  }

  /**
   * Processa deliveries push `pending` (até 20). Idempotente o bastante para poll.
   */
  async processarPendentes(): Promise<number> {
    if (!this.configurado()) return 0;
    const pendentes = await this.dados.query<
      {
        id: string;
        notification_id: string;
        user_id: string;
        title: string;
        message: string | null;
        payload: Record<string, string> | string | null;
      }[]
    >(
      `SELECT d.id, d.notification_id, n.user_id, n.title, n.message, n.payload
       FROM notification.notification_deliveries d
       JOIN notification.notifications n ON n.id = d.notification_id
       WHERE d.channel = 'push' AND d.status = 'pending'
       ORDER BY d.id
       LIMIT 20`,
    );
    let enviados = 0;
    for (const item of pendentes) {
      const tokens = await this.dados.query<{ id: string; push_token: string }[]>(
        `SELECT id, push_token FROM notification.device_push_tokens
         WHERE user_id = $1 AND is_active
         ORDER BY last_used_at DESC NULLS LAST
         LIMIT 5`,
        [item.user_id],
      );
      if (tokens.length === 0) {
        await this.marcar(item.id, 'failed', 'Sem device token ativo');
        continue;
      }
      let algumOk = false;
      let ultimoErro = '';
      const data = normalizarPayload(item.payload);
      for (const t of tokens) {
        try {
          await this.enviar({
            token: t.push_token,
            title: item.title,
            body: item.message ?? '',
            data,
          });
          algumOk = true;
          await this.dados.query(
            `UPDATE notification.device_push_tokens SET last_used_at = clock_timestamp() WHERE id = $1`,
            [t.id],
          );
        } catch (erro) {
          ultimoErro = erro instanceof Error ? erro.message : String(erro);
          this.log.warn(`FCM token=${t.id}: ${ultimoErro}`);
        }
      }
      if (algumOk) {
        await this.marcar(item.id, 'sent');
        enviados += 1;
      } else {
        await this.marcar(item.id, 'failed', ultimoErro || 'FCM falhou');
      }
    }
    return enviados;
  }

  private async marcar(deliveryId: string, status: 'sent' | 'failed', erro?: string): Promise<void> {
    // Cast explícito: status é enum notification.delivery_status; sem ::text o
    // Postgres falha com «inconsistent types deduced for parameter $2» (KAN-203).
    await this.dados.query(
      `UPDATE notification.notification_deliveries
       SET status = $2::notification.delivery_status,
           sent_at = CASE WHEN $2::text = 'sent' THEN clock_timestamp() ELSE sent_at END,
           error_message = $3
       WHERE id = $1`,
      [deliveryId, status, erro ?? null],
    );
  }

  private async enviar(entrada: {
    token: string;
    title: string;
    body: string;
    data: Record<string, string>;
  }): Promise<void> {
    const projectId = (process.env.FCM_PROJECT_ID ?? '').trim();
    const access = await this.accessToken();
    const res = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: {
          token: entrada.token,
          notification: { title: entrada.title, body: entrada.body },
          data: entrada.data,
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const texto = await res.text();
      throw new Error(`HTTP ${res.status}: ${texto.slice(0, 200)}`);
    }
  }

  private async accessToken(): Promise<string> {
    const agora = Date.now();
    if (this.tokenCache && this.tokenCache.expiraEm > agora + 60_000) {
      return this.tokenCache.valor;
    }
    const email = (process.env.FCM_CLIENT_EMAIL ?? '').trim();
    const key = (process.env.FCM_PRIVATE_KEY ?? '').trim().replace(/\\n/g, '\n');
    const iat = Math.floor(agora / 1000);
    const exp = iat + 3600;
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
    const claim = Buffer.from(
      JSON.stringify({
        iss: email,
        scope: 'https://www.googleapis.com/auth/firebase.messaging',
        aud: 'https://oauth2.googleapis.com/token',
        iat,
        exp,
      }),
    ).toString('base64url');
    const unsigned = `${header}.${claim}`;
    const sign = createSign('RSA-SHA256');
    sign.update(unsigned);
    sign.end();
    const signature = sign.sign(key).toString('base64url');
    const jwt = `${unsigned}.${signature}`;
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`OAuth FCM HTTP ${res.status}`);
    const json = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) throw new Error('OAuth FCM sem access_token');
    this.tokenCache = {
      valor: json.access_token,
      expiraEm: agora + (json.expires_in ?? 3600) * 1000,
    };
    return json.access_token;
  }
}

function normalizarPayload(valor: Record<string, string> | string | null): Record<string, string> {
  if (!valor) return {};
  if (typeof valor === 'string') {
    try {
      const parsed = JSON.parse(valor) as Record<string, unknown>;
      return Object.fromEntries(
        Object.entries(parsed).map(([k, v]) => [k, v == null ? '' : String(v)]),
      );
    } catch {
      return {};
    }
  }
  return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, String(v)]));
}
