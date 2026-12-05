import { HttpException, HttpStatus, ValidationError } from '@nestjs/common';

/** KAN-197 AC-O4: corpo de mensagem da Maya inválido → 422 com mensagem clara. */
export const MENSAGEM_INVALIDA = 'A mensagem é obrigatória e deve ter entre 1 e 2000 caracteres.';

/** Rotas que recebem mensagem para a Maya (com o prefixo de versão). */
const ROTA_MENSAGEM_MAYA = /^\/v\d+\/maya\/(conversations|conversations\/[^/]+\/messages|trips\/[^/]+\/messages)\/?$/;

export function eRotaMensagemMaya(path: string): boolean {
  return ROTA_MENSAGEM_MAYA.test((path ?? '').split('?')[0]);
}

export function erroMensagemMaya(erros: ValidationError[]): HttpException {
  const conteudo = erros.some((e) => e.property === 'content');
  return new HttpException(
    {
      code: 'invalid_message',
      message: conteudo ? MENSAGEM_INVALIDA : 'Pedido inválido.',
      errors: erros.flatMap((e) => Object.values(e.constraints ?? {})),
    },
    HttpStatus.UNPROCESSABLE_ENTITY,
  );
}
