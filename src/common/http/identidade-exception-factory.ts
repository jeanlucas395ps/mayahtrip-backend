import { BadRequestException, HttpException, ValidationError } from '@nestjs/common';
import { eRotaMensagemMaya, erroMensagemMaya } from '../../modules/maya/interface/http/mensagem-invalida';
import { currentLocale, currentPath } from '../i18n/locale-context';
import { VERSAO_URI } from './versao';
import { LocaleOficial } from '../../modules/identidade/domain/value-objects/idioma.vo';

export function isRotaIdentidade(path: string): boolean {
  return path.startsWith(`/${VERSAO_URI}/auth/`);
}

export function exceptionFactoryIdentidade(errors: ValidationError[]): BadRequestException {
  const locale = currentLocale();
  const msgs = localizarMensagensIdentidade(errors, locale);
  return new BadRequestException({ message: msgs, error: 'Bad Request' });
}

export function exceptionFactoryComEscopo(errors: ValidationError[]): HttpException {
  const path = currentPath();
  // KAN-197: mensagem da Maya inválida responde 422 com mensagem clara.
  if (eRotaMensagemMaya(path)) return erroMensagemMaya(errors);
  if (isRotaIdentidade(path)) {
    return exceptionFactoryIdentidade(errors);
  }
  return new BadRequestException({ message: formatarMensagensPadrao(errors), error: 'Bad Request' });
}

export function formatarMensagensPadrao(errors: ValidationError[]): string[] {
  const mensagens: string[] = [];
  for (const err of errors) {
    if (err.constraints) mensagens.push(...Object.values(err.constraints));
    const extra = (err.children ?? []);
    if (extra.length > 0) mensagens.push(...formatarMensagensPadrao(extra));
  }
  return mensagens.length > 0 ? mensagens : ['Bad Request'];
}

export function localizarMensagensIdentidade(errors: ValidationError[], locale: LocaleOficial): string[] {
  const saida: string[] = [];
  for (const err of errors) {
    const nome = err.property;
    const cons = err.constraints ?? {};
    const chaves = Object.keys(cons);
    if (chaves.length === 0) {
      const texto = (err as unknown as { constraints?: Record<string, string> }).constraints?.['whitelistValidation'];
      if (texto) saida.push(traduzirPropriedadeNaoPermitida(extrairCampo(texto), locale));
    }
    for (const [tipo, texto] of Object.entries(cons)) {
      switch (tipo) {
        case 'isEmail':
          saida.push(traduzirEmailInvalido(locale));
          break;
        case 'isString':
          saida.push(traduzirStringObrigatoria(nome, locale));
          break;
        case 'isBoolean':
          saida.push(traduzirBooleano(nome, locale));
          break;
        case 'matches':
        case 'length':
        case 'minLength':
        case 'maxLength':
          saida.push(traduzirRegraDeTamanhoOuFormato(nome, tipo, texto, locale));
          break;
        case 'isIn':
          if (nome === 'idioma') {
            saida.push(
              locale === 'pt-BR'
                ? 'Idioma inválido. Use pt-BR, en ou es.'
                : locale === 'en'
                  ? 'Invalid language. Use pt-BR, en or es.'
                  : 'Idioma no válido. Usa pt-BR, en o es.',
            );
          } else {
            saida.push(texto);
          }
          break;
        case 'whitelistValidation':
          saida.push(traduzirPropriedadeNaoPermitida(extrairCampo(texto), locale));
          break;
        default:
          saida.push(texto);
      }
    }
    if (err.children?.length) saida.push(...localizarMensagensIdentidade(err.children, locale));
  }
  return normalizarSemDuplicatas(saida);
}

function traduzirEmailInvalido(locale: LocaleOficial): string {
  return locale === 'pt-BR' ? 'Digite um e-mail válido.' : locale === 'en' ? 'Enter a valid email.' : 'Ingrese un correo válido.';
}

function traduzirStringObrigatoria(campo: string, locale: LocaleOficial): string {
  const especificas: Record<string, { 'pt-BR': string; en: string; es: string }> = {
    senha: { 'pt-BR': 'Digite sua senha.', en: 'Enter your password.', es: 'Ingrese su contraseña.' },
    email: { 'pt-BR': 'Digite um e-mail válido.', en: 'Enter a valid email.', es: 'Ingrese un correo válido.' },
    token: { 'pt-BR': 'Informe o token.', en: 'Provide the token.', es: 'Informa el token.' },
    codigo: { 'pt-BR': 'Informe o código.', en: 'Provide the code.', es: 'Informa el código.' },
    refreshToken: {
      'pt-BR': 'Informe o refresh token.',
      en: 'Provide the refresh token.',
      es: 'Informa el refresh token.',
    },
    usuario: { 'pt-BR': 'Informe o usuário.', en: 'Provide the username.', es: 'Informa el usuario.' },
  };
  const esp = especificas[campo as keyof typeof especificas];
  if (esp) return esp[locale];
  return locale === 'pt-BR'
    ? `O campo ${campo} deve ser texto.`
    : locale === 'en'
      ? `Field ${campo} must be a string.`
      : `El campo ${campo} debe ser un texto.`;
}

function traduzirBooleano(campo: string, locale: LocaleOficial): string {
  return locale === 'pt-BR'
    ? `O campo ${campo} deve ser verdadeiro ou falso.`
    : locale === 'en'
      ? `Field ${campo} must be true or false.`
      : `El campo ${campo} debe ser verdadero o falso.`;
}

function traduzirRegraDeTamanhoOuFormato(campo: string, tipo: string, original: string, locale: LocaleOficial): string {
  if (campo === 'codigo') {
    return locale === 'pt-BR'
      ? 'O código deve ter 4 dígitos.'
      : locale === 'en'
        ? 'The code must have 4 digits.'
        : 'El código debe tener 4 dígitos.';
  }
  if (campo === 'senha' && tipo === 'minLength' && /8/.test(original)) {
    return locale === 'pt-BR'
      ? 'A senha precisa ter pelo menos 8 caracteres.'
      : locale === 'en'
        ? 'The password must have at least 8 characters.'
        : 'La contraseña necesita al menos 8 caracteres.';
  }
  return original;
}

function traduzirPropriedadeNaoPermitida(campo: string, locale: LocaleOficial): string {
  return locale === 'pt-BR'
    ? `Campo desconhecido: ${campo}`
    : locale === 'en'
      ? `Unknown field: ${campo}`
      : `Campo desconocido: ${campo}`;
}

function extrairCampo(texto: string): string {
  const m = texto.match(/property\s+(.+)\s+should not exist/i);
  return m?.[1] ?? '';
}

function normalizarSemDuplicatas(lista: string[]): string[] {
  const unicos = new Set<string>();
  for (const m of lista) if (m && !unicos.has(m)) unicos.add(m);
  return [...unicos];
}

