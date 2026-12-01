/** ARCHITECTURE.md §3 / AGENTS.md §3: só estes três locales existem. */
const LOCALES_OFICIAIS = ['pt-BR', 'en', 'es'] as const;

export type LocaleOficial = (typeof LOCALES_OFICIAIS)[number];

export class IdiomaInvalidoError extends Error {
  constructor(valor: string) {
    super(`"${valor}" não é um dos três locales oficiais (pt-BR, en, es).`);
    this.name = 'IdiomaInvalidoError';
  }
}

export class Idioma {
  readonly valor: LocaleOficial;

  constructor(valor: string) {
    const normalizado = valor === 'pt-PT' ? 'pt-BR' : valor;
    if (!LOCALES_OFICIAIS.includes(normalizado as LocaleOficial)) {
      throw new IdiomaInvalidoError(valor);
    }

    this.valor = normalizado as LocaleOficial;
  }

  static padrao(): Idioma {
    return new Idioma('pt-BR');
  }
}
