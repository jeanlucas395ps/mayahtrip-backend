import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { httpDeErroUpload } from '../../modules/comunidade/interface/http/review-upload.multer';
import { CORRELATION_ID_HEADER, RequestWithCorrelationId } from '../logging/correlation-id.middleware';
import { MetricsService } from '../logging/metrics.service';
import { redact } from '../logging/redact';

/**
 * DEVELOPMENT.md §3: "Erros estáveis para o app, sem stack trace e sem
 * dado interno. Filtro único de exceção." Nenhuma resposta de erro aqui
 * revela detalhe de implementação; o corpo original da exceção é logado
 * (redigido), nunca devolvido por completo ao cliente.
 *
 * `Logger` aqui é a classe do Nest, não winston direto: `main.ts` troca o
 * logger global da aplicação (`app.useLogger`) por um logger winston em
 * JSON, então toda chamada a `this.logger.error(...)` em qualquer parte
 * do código já sai formatada e estruturada, sem acoplamento a winston.
 */
@Catch()
@Injectable()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(@Inject(MetricsService) private readonly metrics: MetricsService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & Partial<RequestWithCorrelationId>>();

    // KAN-185: MulterError / fileFilter sem HttpException → 400 (nunca 500 opaco).
    const uploadHttp = exception instanceof HttpException ? null : httpDeErroUpload(exception);
    const efetiva = uploadHttp ?? exception;

    const status = efetiva instanceof HttpException ? efetiva.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const bruto = efetiva instanceof HttpException ? efetiva.getResponse() : 'Erro interno. Tente novamente mais tarde.';
    const corpo =
      efetiva instanceof ThrottlerException
        ? { message: 'Limite de taxa excedido.' }
        : typeof bruto === 'string'
          ? { message: bruto }
          : (bruto as Record<string, unknown>);

    if (efetiva instanceof ThrottlerException) {
      this.metrics.rejeicoesPorLimite.inc();
    }

    const correlationId = request.correlationId ?? request.header(CORRELATION_ID_HEADER) ?? 'desconhecido';
    const causaUpload = causaLegivelDeUpload(exception, request.url);

    this.logger.error(
      JSON.stringify({
        correlationId,
        method: request.method,
        path: request.url,
        status,
        ...(causaUpload ? { uploadCause: causaUpload } : {}),
        exception: redact(
          exception instanceof Error
            ? { name: exception.name, message: exception.message }
            : exception,
        ),
      }),
    );

    response.status(status).json({
      ...corpo,
      statusCode: status,
      correlationId,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}

function causaLegivelDeUpload(exception: unknown, path: string): string | undefined {
  if (!/places\/[^/]+\/reviews|\/posts|\/media|upload/i.test(path)) return undefined;
  if (exception instanceof Error) {
    const msg = exception.message || exception.name;
    if (/EACCES|EPERM/i.test(msg)) return 'uploads_permission_denied';
    if (/ENOENT/i.test(msg)) return 'uploads_path_missing';
    if (/ENOSPC/i.test(msg)) return 'uploads_disk_full';
    if (/UPLOADS_DIR/i.test(msg)) return 'uploads_dir_empty';
    if (/GCS_BUCKET|Could not load the default credentials|invalid_grant|DECODER|storage\.googleapis/i.test(msg)) {
      return 'gcs_storage_failed';
    }
    if (/MulterError|LIMIT_/i.test(exception.name) || /MulterError|LIMIT_/i.test(msg)) return 'multer_rejected';
    return msg.slice(0, 200);
  }
  return undefined;
}
