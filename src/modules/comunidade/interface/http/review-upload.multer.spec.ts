import { BadRequestException, HttpException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { httpDeErroUpload, MAX_ARQUIVOS_REVIEW, mimeReviewAceite, MSG_MIDIA_REVIEW, opcoesMulterReview } from './review-upload.multer';

describe('review-upload.multer (KAN-185)', () => {
  it('aceita JPEG/PNG/WebP/vídeo e octet-stream com extensão', () => {
    expect(mimeReviewAceite('image/jpeg', 'a.jpg')).toBe(true);
    expect(mimeReviewAceite('image/png', 'a.png')).toBe(true);
    expect(mimeReviewAceite('image/webp', 'a.webp')).toBe(true);
    expect(mimeReviewAceite('image/heic', 'a.heic')).toBe(true);
    expect(mimeReviewAceite('application/octet-stream', 'foto.heic')).toBe(true);
    expect(mimeReviewAceite('video/mp4', 'a.mp4')).toBe(true);
    expect(mimeReviewAceite('application/octet-stream', 'foto.jpg')).toBe(true);
    expect(mimeReviewAceite('', 'clip.webm')).toBe(true);
  });

  it('rejeita text/plain mesmo com extensão de imagem', () => {
    expect(mimeReviewAceite('text/plain', 'a.txt')).toBe(false);
    expect(mimeReviewAceite('text/plain', 'a.jpg')).toBe(false);
    expect(mimeReviewAceite('application/pdf', 'a.pdf')).toBe(false);
  });

  it('fileFilter chama cb com BadRequestException (nunca Error cru)', () => {
    const opts = opcoesMulterReview(1024);
    let erro: unknown;
    opts.fileFilter?.(
      {} as never,
      { mimetype: 'text/plain', originalname: 'x.txt' } as never,
      ((e: Error | null) => {
        erro = e;
      }) as never,
    );
    expect(erro).toBeInstanceOf(BadRequestException);
    expect((erro as BadRequestException).getResponse()).toMatchObject({ message: MSG_MIDIA_REVIEW });
  });

  it('httpDeErroUpload mapeia MulterError para 400/413', () => {
    const grande = httpDeErroUpload({ name: 'MulterError', code: 'LIMIT_FILE_SIZE', message: 'File too large' });
    expect(grande).toBeInstanceOf(HttpException);
    expect(grande!.getStatus()).toBe(413);
    const campo = httpDeErroUpload({ name: 'MulterError', code: 'LIMIT_UNEXPECTED_FILE', message: 'Unexpected field' });
    expect(campo!.getStatus()).toBe(400);
    expect(httpDeErroUpload(new Error('outro'))).toBeNull();
  });
  it('KAN-420 AC-O2: configura limits.files e mapeia LIMIT_FILE_COUNT para 400 e LIMIT_FILE_SIZE para 413', () => {
    const opts = opcoesMulterReview(15 * 1024 * 1024, MAX_ARQUIVOS_REVIEW);
    expect(opts.limits).toEqual({ fileSize: 15 * 1024 * 1024, files: 10 });
    const excesso = httpDeErroUpload({ name: 'MulterError', code: 'LIMIT_FILE_COUNT', message: 'Too many files' });
    expect(excesso).toBeInstanceOf(HttpException);
    expect(excesso!.getStatus()).toBe(400);
  });
});
