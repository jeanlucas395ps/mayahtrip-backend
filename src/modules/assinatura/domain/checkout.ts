import { CartaoDeCobranca } from './cobranca.port';

export interface CheckoutInformado {
  cpfCnpj?: string;
  phone?: string;
  postalCode?: string;
  addressNumber?: string;
  card?: {
    holderName?: string;
    number?: string;
    expiryMonth?: string;
    expiryYear?: string;
    ccv?: string;
  };
}

export interface CheckoutLimpo {
  cpfCnpj: string | null;
  phone: string | null;
  postalCode: string | null;
  addressNumber: string | null;
  card: CartaoDeCobranca | null;
}

export function somenteDigitos(valor: string | undefined): string {
  return (valor ?? '').replace(/\D/g, '');
}

export function limparCheckout(entrada: CheckoutInformado): CheckoutLimpo | 'documento' | 'cartao' {
  const cpf = somenteDigitos(entrada.cpfCnpj);
  if (entrada.cpfCnpj && cpf.length !== 11 && cpf.length !== 14) return 'documento';
  const postal = somenteDigitos(entrada.postalCode);
  if (entrada.postalCode && postal.length !== 8) return 'documento';
  const cartao = entrada.card ? limparCartao(entrada.card) : null;
  if (cartao === 'cartao') return 'cartao';
  return {
    cpfCnpj: cpf || null,
    phone: somenteDigitos(entrada.phone) || null,
    postalCode: postal || null,
    addressNumber: (entrada.addressNumber ?? '').trim() || null,
    card: cartao,
  };
}

function limparCartao(cartao: NonNullable<CheckoutInformado['card']>): CartaoDeCobranca | 'cartao' {
  const number = somenteDigitos(cartao.number);
  const expiryMonth = somenteDigitos(cartao.expiryMonth).padStart(2, '0');
  const expiryYear = somenteDigitos(cartao.expiryYear);
  const ccv = somenteDigitos(cartao.ccv);
  const holderName = (cartao.holderName ?? '').trim();
  const mes = Number(expiryMonth);
  if (holderName.length < 2 || number.length < 13 || number.length > 19) return 'cartao';
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) return 'cartao';
  if (expiryYear.length !== 4 || ccv.length < 3 || ccv.length > 4) return 'cartao';
  return { holderName, number, expiryMonth, expiryYear, ccv };
}

export function diasDoCiclo(periodo: string | null, durationDays: number | null): number {
  if (durationDays && durationDays > 0) return durationDays;
  return periodo === 'yearly' ? 365 : 30;
}

export function cicloAsaas(periodo: string | null): 'MONTHLY' | 'YEARLY' {
  return periodo === 'yearly' ? 'YEARLY' : 'MONTHLY';
}

export function meioAsaas(method: 'credit_card' | 'boleto' | 'pix'): 'CREDIT_CARD' | 'BOLETO' | 'PIX' {
  if (method === 'credit_card') return 'CREDIT_CARD';
  if (method === 'boleto') return 'BOLETO';
  return 'PIX';
}

export function estadoDoPagamento(status: string | null | undefined): 'pago' | 'aguardando' | 'falhou' {
  if (status === 'CONFIRMED' || status === 'RECEIVED' || status === 'RECEIVED_IN_CASH') return 'pago';
  if (!status || status === 'PENDING' || status === 'AWAITING_RISK_ANALYSIS' || status === 'OVERDUE') return 'aguardando';
  return 'falhou';
}
