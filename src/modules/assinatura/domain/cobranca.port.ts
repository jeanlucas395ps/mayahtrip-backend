export const COBRANCA = Symbol('COBRANCA');

export interface ClienteDeCobranca {
  userId: string;
  name: string;
  email: string;
  cpfCnpj: string;
  phone?: string | null;
  postalCode?: string | null;
  addressNumber?: string | null;
}

export interface CartaoDeCobranca {
  holderName: string;
  number: string;
  expiryMonth: string;
  expiryYear: string;
  ccv: string;
}

export interface PedidoDeCobranca {
  amount: number;
  method: 'credit_card' | 'boleto' | 'pix';
  description: string;
  cycle?: 'MONTHLY' | 'YEARLY';
  customer?: ClienteDeCobranca;
  card?: CartaoDeCobranca;
  customerId?: string | null;
  subscriptionId?: string | null;
}

export interface InstrucoesDePagamento {
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  pixPayload: string | null;
  pixImage: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
}

export interface ResultadoDeCobranca extends InstrucoesDePagamento {
  estado: 'pago' | 'aguardando' | 'falhou';
  providerPaymentId: string | null;
  providerSubscriptionId: string | null;
  providerCustomerId: string | null;
}

export interface Cobranca {
  cobrar(pedido: PedidoDeCobranca): Promise<ResultadoDeCobranca>;
  estornar(providerPaymentId: string | null): Promise<{ estado: 'estornado' | 'falhou'; providerRefundId: string | null }>;
  cancelarAssinatura?(providerSubscriptionId: string): Promise<boolean>;
  atualizarPlano?(providerSubscriptionId: string, amount: number, cycle: 'MONTHLY' | 'YEARLY'): Promise<boolean>;
  alterarMeio?(providerSubscriptionId: string, method: 'credit_card' | 'boleto' | 'pix'): Promise<boolean>;
  trocarCartao?(pedido: PedidoDeCobranca): Promise<ResultadoDeCobranca>;
  detalhe?(providerPaymentId: string): Promise<InstrucoesDePagamento | null>;
}
