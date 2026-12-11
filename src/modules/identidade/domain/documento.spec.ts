import { describe, expect, it } from 'vitest';
import { DocumentoInvalidoError, LIMITE_DOCUMENTO_BYTES, prepararDocumento } from './documento';

const pdf = { nomeArquivo: 'rg.pdf', mime: 'application/pdf', bytes: 12 };

describe('documento pessoal', () => {
  it('aceita os quatro tipos e só liga a carteira quando há código', () => {
    expect(prepararDocumento({ ...pdf, tipo: 'cpf', codigo: '', carteira: '' }).carteira).toBeNull();
    expect(prepararDocumento({ ...pdf, tipo: 'onibus', codigo: 'ABC', carteira: '' })).toMatchObject({
      tipo: 'bus_ticket',
      codigo: 'ABC',
      carteira: null,
    });
    expect(prepararDocumento({ ...pdf, tipo: 'aviao', codigo: 'M1', carteira: 'google' })).toMatchObject({
      tipo: 'flight_ticket',
      carteira: 'google_wallet',
    });
    expect(prepararDocumento({ ...pdf, mime: 'image/jpg', tipo: 'cnh', codigo: 'XYZ', carteira: '' }).mime).toBe('image/jpeg');
  });

  it('recusa carteira sem código, tipo fora da lista, arquivo que não é imagem nem PDF e arquivo acima de 10 MB', () => {
    expect(() => prepararDocumento({ ...pdf, tipo: 'aviao', codigo: '  ', carteira: 'apple' })).toThrow(DocumentoInvalidoError);
    expect(prepararDocumento({ ...pdf, tipo: 'passaporte', codigo: '', carteira: '' }).tipo).toBe('passport');
    expect(() => prepararDocumento({ ...pdf, tipo: 'rg-inventado', codigo: '', carteira: '' })).toThrow(DocumentoInvalidoError);
    expect(() => prepararDocumento({ ...pdf, mime: 'text/plain', tipo: 'cpf', codigo: '', carteira: '' })).toThrow(DocumentoInvalidoError);
    expect(() => prepararDocumento({ ...pdf, bytes: LIMITE_DOCUMENTO_BYTES + 1, tipo: 'cpf', codigo: '', carteira: '' })).toThrow(
      DocumentoInvalidoError,
    );
  });

  const base = { tipo: 'cpf', codigo: '', carteira: '' };

  it('rejeita o motivo certo em cada regra', () => {
    const motivo = (entrada: Parameters<typeof prepararDocumento>[0]) => {
      try {
        prepararDocumento(entrada);
      } catch (erro) {
        return (erro as DocumentoInvalidoError).motivo;
      }
      return null;
    };
    expect(motivo({ ...pdf, ...base, tipo: undefined })).toBe('tipo');
    expect(motivo({ ...pdf, ...base, mime: undefined })).toBe('arquivo');
    expect(motivo({ ...pdf, ...base, mime: 'text/plain' })).toBe('arquivo');
    expect(motivo({ ...pdf, ...base, bytes: 0 })).toBe('tamanho');
    expect(motivo({ ...pdf, ...base, bytes: LIMITE_DOCUMENTO_BYTES + 1 })).toBe('tamanho');
    expect(motivo({ ...pdf, ...base, codigo: 'x'.repeat(4097) })).toBe('codigo');
    expect(motivo({ ...pdf, ...base, codigo: 'ok', carteira: 'samsung' })).toBe('carteira');
    expect(motivo({ ...pdf, ...base, codigo: '', carteira: 'apple' })).toBe('carteira');
    expect(motivo({ ...pdf, ...base, bytes: LIMITE_DOCUMENTO_BYTES, mime: 'IMAGE/PNG', codigo: 'x'.repeat(4096) })).toBeNull();
  });

  it('o MIME é normalizado em minúsculas e image/jpg vira image/jpeg', () => {
    expect(prepararDocumento({ ...pdf, ...base, mime: 'IMAGE/WEBP' }).mime).toBe('image/webp');
  });

  it('limpa o nome do arquivo: tira caminho, caracteres perigosos e limita o tamanho', () => {
    const nome = (nomeArquivo: string | undefined, mime = 'application/pdf') => prepararDocumento({ ...pdf, ...base, mime, nomeArquivo }).nome;
    expect(nome('../../etc/passwd')).toBe('passwd');
    expect(nome('C:\\docs\\Passagem São Paulo (1).pdf')).toBe('Passagem São Paulo (1).pdf');
    expect(nome('b<>o*l?e|to:.pdf')).toBe('boleto.pdf');
    expect(nome(`${'a'.repeat(300)}.pdf`)).toHaveLength(255);
  });

  it('sem nome aproveitável, usa documento.<extensão do tipo>', () => {
    const nome = (mime: string, nomeArquivo: string | undefined = undefined) => prepararDocumento({ ...pdf, ...base, mime, nomeArquivo }).nome;
    expect(nome('application/pdf')).toBe('documento.pdf');
    expect(nome('image/png', '   ')).toBe('documento.png');
    expect(nome('image/webp', '@@@')).toBe('documento.webp');
    expect(nome('image/jpeg', '/')).toBe('documento.jpg');
  });

  it('com carteira, mantém o código aparado e traduz a carteira', () => {
    expect(prepararDocumento({ ...pdf, ...base, tipo: 'aviao', codigo: ' M1 ', carteira: ' apple ' })).toMatchObject({ codigo: 'M1', carteira: 'apple_wallet' });
  });
});
