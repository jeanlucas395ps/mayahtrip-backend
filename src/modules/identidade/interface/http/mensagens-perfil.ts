import { LocaleOficial } from '../../domain/value-objects/idioma.vo';

const MENSAGENS = {
  username: {
    'pt-BR': 'Use letras, números e # . _ - $ & (sem espaços).',
    en: 'Use letters, numbers and # . _ - $ & (no spaces).',
    es: 'Usa letras, números y # . _ - $ & (sin espacios).',
  },
  usernameEmUso: {
    'pt-BR': 'Esse usuário já está em uso.',
    en: 'This username is already in use.',
    es: 'Este usuario ya está en uso.',
  },
  bio: {
    'pt-BR': 'A bio pode ter no máximo 150 caracteres.',
    en: 'The bio can have at most 150 characters.',
    es: 'La bio puede tener como máximo 150 caracteres.',
  },
  nome: {
    'pt-BR': 'O nome pode ter no máximo 120 caracteres.',
    en: 'The name can have at most 120 characters.',
    es: 'El nombre puede tener como máximo 120 caracteres.',
  },
  cidade: {
    'pt-BR': 'A cidade pode ter no máximo 150 caracteres.',
    en: 'The city can have at most 150 characters.',
    es: 'La ciudad puede tener como máximo 150 caracteres.',
  },
  avatarTipo: {
    'pt-BR': 'Envie uma imagem JPG, PNG ou WebP.',
    en: 'Send a JPG, PNG or WebP image.',
    es: 'Envía una imagen JPG, PNG o WebP.',
  },
  avatarGrande: {
    'pt-BR': 'A imagem pode ter no máximo 10 MB.',
    en: 'The image can be at most 10 MB.',
    es: 'La imagen puede tener como máximo 10 MB.',
  },
  fotoAtualizada: {
    'pt-BR': 'Foto atualizada.',
    en: 'Photo updated.',
    es: 'Foto actualizada.',
  },
  ausente: {
    'pt-BR': 'Perfil não encontrado.',
    en: 'Profile not found.',
    es: 'Perfil no encontrado.',
  },
} as const;

export type ChaveMensagemPerfil = keyof typeof MENSAGENS;

export function mensagemPerfil(chave: ChaveMensagemPerfil, locale: LocaleOficial): string {
  return MENSAGENS[chave][locale];
}
