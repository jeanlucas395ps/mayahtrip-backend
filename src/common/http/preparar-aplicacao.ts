import { BadRequestException, INestApplication, ValidationError, ValidationPipe, VersioningType } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { currentLocale, currentPath, runWithRequestLocale } from '../i18n/locale-context';
import { LocaleOficial } from '../../modules/identidade/domain/value-objects/idioma.vo';

/** Versão atual da API de produto. ADR 0003 e `.specs/051-versao-da-api.md`. */
export const VERSAO_API = '1';
export const VERSAO_URI = `v${VERSAO_API}`;

export function prepararAplicacao(app: INestApplication): void {
  // Rota de produto sem versão explícita entra em /v1. Uma rota futura
  // só sai da v1 quando declarar outra versão.
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: VERSAO_API,
  });

  const origins = origensCors();
  if (origins === true || origins.length > 0) {
    app.enableCors({
      origin: origins === true ? true : origins.length === 1 ? origins[0] : origins,
      credentials: true,
    });
  }

  // Armazena o locale e o path da requisição no escopo assíncrono atual.
  const qualquer = app as unknown as { use?: (fn: (req: Request, res: Response, next: NextFunction) => void) => void };
  if (typeof qualquer.use === 'function') {
    qualquer.use((req: Request, _res: Response, next: NextFunction) => {
      runWithRequestLocale(req, next);
    });
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors: ValidationError[]) => {
        const path = currentPath();
        // Escopo: apenas rotas de identidade. Fora disso, mantém padrão.
        const isIdentidade = path.startsWith(`/${VERSAO_URI}/auth/`);
        if (!isIdentidade) {
          // Mensagens padrão (inglês) do class-validator.
          const msgs = formatarMensagensPadrao(errors);
          return new BadRequestException({ message: msgs, error: 'Bad Request' });
        }
        const locale = currentLocale();
        const msgs = localizarMensagensIdentidade(errors, locale);
        return new BadRequestException({ message: msgs, error: 'Bad Request' });
      },
    }),
  );
}

function formatarMensagensPadrao(errors: ValidationError[]): string[] {
  const mensagens: string[] = [];
  for (const err of errors) {
    if (err.constraints) mensagens.push(...Object.values(err.constraints));
    // "forbidNonWhitelisted": aparece como erro sem constraints no campo "_errors"
    const extra = (err as unknown as { children?: ValidationError[]; contexts?: Record<string, unknown> }).children ?? [];
    if (extra.length > 0) mensagens.push(...formatarMensagensPadrao(extra));
  }
  return mensagens.length > 0 ? mensagens : ['Bad Request'];
}

function localizarMensagensIdentidade(errors: ValidationError[], locale: LocaleOficial): string[] {
  const saida: string[] = [];
  for (const err of errors) {
    const nome = err.property;
    const cons = err.constraints ?? {};
    const chaves = Object.keys(cons);
    if (chaves.length === 0) {
      // Pode ser erro de whitelist/forbidNonWhitelisted via children com chave especial
      const texto = (err as unknown as { constraints?: Record<string, string> }).constraints?.['whitelistValidation'];
      if (texto) {
        saida.push(traduzirPropriedadeNaoPermitida(extrairCampo(texto), locale));
      }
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
    if (err.children?.length) {
      saida.push(...localizarMensagensIdentidade(err.children, locale));
    }
  }
  return normalizarSemDuplicatas(saida);
}

function traduzirEmailInvalido(locale: LocaleOficial): string {
  return locale === 'pt-BR' ? 'Digite um e-mail válido.' : locale === 'en' ? 'Enter a valid email.' : 'Ingrese un correo válido.';
}

function traduzirStringObrigatoria(campo: string, locale: LocaleOficial): string {
  // Campos mais comuns de identidade com mensagem específica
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
  // Genérica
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
  // Casos conhecidos de identidade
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
  // Fallback genérico reaproveita mensagem do class-validator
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
  // Ex.: "property password should not exist"
  const m = texto.match(/property\s+(.+)\s+should not exist/i);
  return m?.[1] ?? '';
}

function normalizarSemDuplicatas(lista: string[]): string[] {
  const unicos = new Set<string>();
  for (const m of lista) {
    if (m && !unicos.has(m)) unicos.add(m);
  }
  return [...unicos];
}

/**
 * Preferência: `CORS_ALLOWED_ORIGINS` (vírgula).
 * Fallback legado: `PANEL_ORIGIN`.
 * `*` libera qualquer origem só em development e test.
 * Em production, `*` impede o boot.
 * Em development/test sem config: libera origens locais comuns (painel, Flutter web).
 */
export function origensCors(): string[] | true {
  const ambiente = process.env.NODE_ENV ?? 'development';
  const bruto = (process.env.CORS_ALLOWED_ORIGINS ?? process.env.PANEL_ORIGIN ?? '').trim();
  if (bruto === '*' || bruto.toLowerCase() === 'true') {
    if (ambiente === 'production') {
      throw new Error('CORS_ALLOWED_ORIGINS não pode ser * em production.');
    }
    return true;
  }
  if (bruto) {
    return bruto
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0);
  }

  if (ambiente === 'development' || ambiente === 'test') {
    return [
      'http://127.0.0.1:4200',
      'http://localhost:4200',
      'http://127.0.0.1:8080',
      'http://localhost:8080',
      'http://127.0.0.1:4300',
      'http://localhost:4300',
      'http://127.0.0.1:5173',
      'http://localhost:5173',
    ];
  }

  return [];
}
