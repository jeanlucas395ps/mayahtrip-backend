import { LocaleOficial } from '../../domain/value-objects/idioma.vo';
import { MotivoDocumento } from '../../domain/documento';

const MENSAGENS = {
  tipo: {
    'pt-BR': 'Escolha um tipo de documento da lista.',
    en: 'Choose a document type from the list.',
    es: 'Elige un tipo de documento de la lista.',
  },
  arquivo: {
    'pt-BR': 'Envie uma imagem JPG, PNG, WebP ou um PDF.',
    en: 'Send a JPG, PNG, WebP image or a PDF.',
    es: 'Envía una imagen JPG, PNG, WebP o un PDF.',
  },
  tamanho: {
    'pt-BR': 'O arquivo pode ter no máximo 10 MB.',
    en: 'The file can be at most 10 MB.',
    es: 'El archivo puede tener como máximo 10 MB.',
  },
  carteira: {
    'pt-BR': 'A carteira só fica disponível quando o documento tem um código legível.',
    en: 'The wallet is only available when the document has a readable code.',
    es: 'La cartera solo está disponible cuando el documento tiene un código legible.',
  },
  codigo: {
    'pt-BR': 'O código legível é longo demais.',
    en: 'The readable code is too long.',
    es: 'El código legible es demasiado largo.',
  },
  ausente: {
    'pt-BR': 'Documento não encontrado.',
    en: 'Document not found.',
    es: 'Documento no encontrado.',
  },
} as const;

export function mensagemDocumento(chave: MotivoDocumento | 'ausente', locale: LocaleOficial): string {
  return MENSAGENS[chave][locale];
}
