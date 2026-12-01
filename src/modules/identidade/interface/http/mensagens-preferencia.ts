import { LocaleOficial } from '../../domain/value-objects/idioma.vo';

const MENSAGENS = {
  idioma: {
    'pt-BR': 'Escolha um dos três idiomas.',
    en: 'Choose one of the three languages.',
    es: 'Elige uno de los tres idiomas.',
  },
  moeda: {
    'pt-BR': 'Escolha uma moeda de exibição.',
    en: 'Choose a display currency.',
    es: 'Elige una moneda de visualización.',
  },
} as const;

export function mensagemPreferencia(chave: keyof typeof MENSAGENS, locale: LocaleOficial): string {
  return MENSAGENS[chave][locale];
}
