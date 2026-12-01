import { estadoDoPagamento, meioAsaas } from '../domain/checkout';
import {
  CartaoDeCobranca,
  ClienteDeCobranca,
  Cobranca,
  InstrucoesDePagamento,
  PedidoDeCobranca,
  ResultadoDeCobranca,
} from '../domain/cobranca.port';
import { AsaasHttp, idDe, textoDe } from './asaas-http';

const VAZIO: InstrucoesDePagamento = {
  invoiceUrl: null,
  bankSlipUrl: null,
  pixPayload: null,
  pixImage: null,
  cardBrand: null,
  cardLast4: null,
};

/**
 * Sem chave, ou sem os dados do pagador, a cobrança fica aguardando e o estorno não sai.
 * Com chave, cria o cliente e a assinatura na Asaas. O número do cartão não volta na resposta.
 */
export class AsaasCobranca implements Cobranca {
  constructor(private readonly http: AsaasHttp = new AsaasHttp()) {}

  async cobrar(pedido: PedidoDeCobranca): Promise<ResultadoDeCobranca> {
    if (!this.http.configurado() || !pedido.customer?.cpfCnpj || !pedido.customer.email) {
      return { estado: 'aguardando', providerPaymentId: null, providerSubscriptionId: null, providerCustomerId: null, ...VAZIO };
    }
    const cliente = await this.cliente(pedido.customer, pedido.customerId);
    if (!cliente) return this.falhou(pedido.customerId ?? null);
    if (pedido.method === 'credit_card' && !pedido.card) return this.falhou(cliente);
    const token = pedido.method === 'credit_card' && pedido.card ? await this.token(pedido.card, cliente, pedido.customer) : null;
    if (pedido.method === 'credit_card' && !token) return this.falhou(cliente);
    const criada = await this.http.pedir('POST', '/subscriptions', {
      customer: cliente,
      billingType: meioAsaas(pedido.method),
      value: pedido.amount,
      nextDueDate: hoje(),
      cycle: pedido.cycle ?? 'MONTHLY',
      description: `MayahTrip - ${pedido.description}`,
      externalReference: `user_${pedido.customer.userId}`,
      ...(token ? { creditCardToken: token } : {}),
    });
    const assinatura = idDe(criada.json);
    if (!criada.ok || !assinatura) return this.falhou(cliente);
    return this.comPagamento(assinatura, cliente, pedido.method);
  }

  async estornar(providerPaymentId: string | null): Promise<{ estado: 'estornado' | 'falhou'; providerRefundId: string | null }> {
    if (!this.http.configurado() || !providerPaymentId) return { estado: 'falhou', providerRefundId: null };
    const resposta = await this.http.pedir('POST', `/payments/${providerPaymentId}/refund`, { description: 'Estorno MayahTrip' });
    if (!resposta.ok) return { estado: 'falhou', providerRefundId: null };
    return { estado: 'estornado', providerRefundId: idDe(resposta.json) ?? `refund_${providerPaymentId}` };
  }

  async cancelarAssinatura(providerSubscriptionId: string): Promise<boolean> {
    if (!this.http.configurado() || !providerSubscriptionId) return false;
    const resposta = await this.http.pedir('DELETE', `/subscriptions/${providerSubscriptionId}`);
    return resposta.ok;
  }

  async atualizarPlano(providerSubscriptionId: string, amount: number, cycle: 'MONTHLY' | 'YEARLY'): Promise<boolean> {
    if (!this.http.configurado()) return false;
    const resposta = await this.http.pedir('PUT', `/subscriptions/${providerSubscriptionId}`, {
      value: amount,
      cycle,
      updatePendingPayments: true,
    });
    return resposta.ok;
  }

  async alterarMeio(providerSubscriptionId: string, method: 'credit_card' | 'boleto' | 'pix'): Promise<boolean> {
    if (!this.http.configurado()) return false;
    const resposta = await this.http.pedir('PUT', `/subscriptions/${providerSubscriptionId}`, {
      billingType: meioAsaas(method),
      updatePendingPayments: true,
    });
    return resposta.ok;
  }

  async trocarCartao(pedido: PedidoDeCobranca): Promise<ResultadoDeCobranca> {
    if (!this.http.configurado() || !pedido.subscriptionId || !pedido.card || !pedido.customer) return this.falhou(pedido.customerId ?? null);
    const cliente = pedido.customerId ?? (await this.cliente(pedido.customer, null));
    if (!cliente) return this.falhou(null);
    const token = await this.token(pedido.card, cliente, pedido.customer);
    if (!token) return this.falhou(cliente);
    const resposta = await this.http.pedir('PUT', `/subscriptions/${pedido.subscriptionId}/creditCard`, { creditCardToken: token });
    if (!resposta.ok) return this.falhou(cliente);
    const instrucoes = await this.comPagamento(pedido.subscriptionId, cliente, 'credit_card');
    return { ...instrucoes, estado: 'pago', providerSubscriptionId: pedido.subscriptionId, providerCustomerId: cliente };
  }

  async detalhe(providerPaymentId: string): Promise<InstrucoesDePagamento | null> {
    if (!this.http.configurado() || !providerPaymentId) return null;
    const pagamento = await this.http.pedir('GET', `/payments/${providerPaymentId}`);
    if (!pagamento.ok || !pagamento.json) return null;
    return this.instrucoes(providerPaymentId, pagamento.json);
  }

  private async cliente(pessoa: ClienteDeCobranca, conhecido: string | null | undefined): Promise<string | null> {
    if (conhecido) {
      await this.http.pedir('PUT', `/customers/${conhecido}`, corpoCliente(pessoa));
      return conhecido;
    }
    const criado = await this.http.pedir('POST', '/customers', { ...corpoCliente(pessoa), externalReference: pessoa.userId, notificationDisabled: false });
    const id = idDe(criado.json);
    if (criado.ok && id) return id;
    const busca = await this.http.pedir('GET', `/customers?email=${encodeURIComponent(pessoa.email)}`);
    const lista = busca.json?.data;
    if (!Array.isArray(lista) || lista.length === 0) return null;
    const primeiro = lista[0];
    return primeiro && typeof primeiro === 'object' ? textoDe((primeiro as { id?: unknown }).id) : null;
  }

  private async token(cartao: CartaoDeCobranca, cliente: string, pessoa: ClienteDeCobranca): Promise<string | null> {
    const resposta = await this.http.pedir('POST', '/creditCard/tokenizeCreditCard', {
      customer: cliente,
      creditCard: {
        holderName: cartao.holderName,
        number: cartao.number,
        expiryMonth: cartao.expiryMonth,
        expiryYear: cartao.expiryYear,
        ccv: cartao.ccv,
      },
      creditCardHolderInfo: {
        name: cartao.holderName,
        email: pessoa.email,
        cpfCnpj: pessoa.cpfCnpj,
        postalCode: pessoa.postalCode ?? '',
        addressNumber: pessoa.addressNumber ?? '',
        phone: pessoa.phone ?? '',
      },
    });
    const direto = textoDe(resposta.json?.creditCardToken);
    const aninhado = resposta.json?.creditCard;
    const interno = aninhado && typeof aninhado === 'object' ? textoDe((aninhado as { creditCardToken?: unknown }).creditCardToken) : null;
    return resposta.ok ? direto ?? interno : null;
  }

  private async comPagamento(assinatura: string, cliente: string, method: PedidoDeCobranca['method']): Promise<ResultadoDeCobranca> {
    const lista = await this.http.pedir('GET', `/subscriptions/${assinatura}/payments`);
    const itens = lista.json?.data;
    const primeiro = Array.isArray(itens) ? itens.find((item) => item && typeof item === 'object') : null;
    const pagamento = primeiro && typeof primeiro === 'object' ? (primeiro as Record<string, unknown>) : null;
    const paymentId = textoDe(pagamento?.id);
    const instrucoes = paymentId ? await this.instrucoes(paymentId, pagamento ?? {}, method) : { ...VAZIO };
    return {
      estado: estadoDoPagamento(textoDe(pagamento?.status)),
      providerPaymentId: paymentId,
      providerSubscriptionId: assinatura,
      providerCustomerId: cliente,
      ...instrucoes,
    };
  }

  private async instrucoes(paymentId: string, pagamento: Record<string, unknown>, method?: PedidoDeCobranca['method']): Promise<InstrucoesDePagamento> {
    const tipo = textoDe(pagamento.billingType);
    const pix = method === 'pix' || tipo === 'PIX' ? await this.http.pedir('GET', `/payments/${paymentId}/pixQrCode`) : null;
    const info = await this.http.pedir('GET', `/payments/${paymentId}/billingInfo`);
    const cartao = info.json?.creditCard;
    const marca = cartao && typeof cartao === 'object' ? (cartao as { creditCardBrand?: unknown; creditCardNumber?: unknown }) : null;
    return {
      invoiceUrl: textoDe(pagamento.invoiceUrl),
      bankSlipUrl: textoDe(pagamento.bankSlipUrl),
      pixPayload: textoDe(pix?.json?.payload),
      pixImage: textoDe(pix?.json?.encodedImage),
      cardBrand: textoDe(marca?.creditCardBrand),
      cardLast4: textoDe(marca?.creditCardNumber),
    };
  }

  private falhou(customerId: string | null): ResultadoDeCobranca {
    return { estado: 'falhou', providerPaymentId: null, providerSubscriptionId: null, providerCustomerId: customerId, ...VAZIO };
  }
}

function corpoCliente(pessoa: ClienteDeCobranca): Record<string, unknown> {
  return {
    name: pessoa.name || pessoa.email,
    email: pessoa.email,
    cpfCnpj: pessoa.cpfCnpj,
    phone: pessoa.phone ?? '',
    mobilePhone: pessoa.phone ?? '',
    postalCode: pessoa.postalCode ?? '',
    addressNumber: pessoa.addressNumber ?? '',
  };
}

function hoje(): string {
  return new Date().toISOString().slice(0, 10);
}
