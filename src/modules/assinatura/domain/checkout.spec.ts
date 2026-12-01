import { describe, expect, it } from 'vitest';
import { diasDoCiclo, cicloAsaas, estadoDoPagamento, limparCheckout, meioAsaas, somenteDigitos } from './checkout';

describe('checkout da assinatura', () => {
  it('guarda só os dígitos', () => {
    expect(somenteDigitos(undefined)).toBe('');
    expect(somenteDigitos('123.456.789-09')).toBe('12345678909');
  });

  it('aceita checkout vazio', () => {
    expect(limparCheckout({})).toEqual({ cpfCnpj: null, phone: null, postalCode: null, addressNumber: null, card: null });
  });

  it('normaliza documento, telefone, CEP e cartão', () => {
    const limpo = limparCheckout({
      cpfCnpj: '123.456.789-09',
      phone: '(11) 98888-7777',
      postalCode: '01310-100',
      addressNumber: ' 100 ',
      card: { holderName: 'Ana Silva', number: '4111 1111 1111 1111', expiryMonth: '3', expiryYear: '2030', ccv: '123' },
    });
    expect(limpo).toMatchObject({
      cpfCnpj: '12345678909',
      phone: '11988887777',
      postalCode: '01310100',
      addressNumber: '100',
      card: { holderName: 'Ana Silva', number: '4111111111111111', expiryMonth: '03', expiryYear: '2030', ccv: '123' },
    });
  });

  it('recusa documento e CEP fora do tamanho', () => {
    expect(limparCheckout({ cpfCnpj: '123' })).toBe('documento');
    expect(limparCheckout({ postalCode: '123' })).toBe('documento');
  });

  it('recusa cartão incompleto', () => {
    expect(limparCheckout({ card: { holderName: 'A', number: '4111', expiryMonth: '13', expiryYear: '30', ccv: '12' } })).toBe('cartao');
    expect(limparCheckout({ card: { holderName: 'Ana', number: '4111111111111', expiryMonth: '00', expiryYear: '2030', ccv: '123' } })).toBe('cartao');
  });

  it('traduz ciclo, meio e status da Asaas', () => {
    expect(diasDoCiclo('monthly', null)).toBe(30);
    expect(diasDoCiclo('yearly', null)).toBe(365);
    expect(diasDoCiclo('monthly', 15)).toBe(15);
    expect(diasDoCiclo('monthly', 0)).toBe(30);
    expect(cicloAsaas('yearly')).toBe('YEARLY');
    expect(cicloAsaas('monthly')).toBe('MONTHLY');
    expect(meioAsaas('credit_card')).toBe('CREDIT_CARD');
    expect(meioAsaas('boleto')).toBe('BOLETO');
    expect(meioAsaas('pix')).toBe('PIX');
    expect(estadoDoPagamento('RECEIVED')).toBe('pago');
    expect(estadoDoPagamento('CONFIRMED')).toBe('pago');
    expect(estadoDoPagamento('RECEIVED_IN_CASH')).toBe('pago');
    expect(estadoDoPagamento('PENDING')).toBe('aguardando');
    expect(estadoDoPagamento(undefined)).toBe('aguardando');
    expect(estadoDoPagamento('REFUNDED')).toBe('falhou');
  });
});
