import { Controller, Get } from '@nestjs/common';

/** Endereço público. `SUPPORT_EMAIL` só troca o valor; o padrão fica até o Jean confirmar. */
export function emailDeSuporte(): string {
  const valor = (process.env.SUPPORT_EMAIL ?? '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? valor : 'suporte@mayahtrip.com';
}

@Controller('support')
export class SuporteController {
  @Get()
  contato(): { email: string; slaHorasUteis: number } {
    return { email: emailDeSuporte(), slaHorasUteis: 24 };
  }
}
