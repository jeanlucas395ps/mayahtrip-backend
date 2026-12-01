import { CanActivate, ExecutionContext, INestApplication, Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { prepararAplicacao } from '../common/http/preparar-aplicacao';

export const CONTA_DE_TESTE = '00000000-0000-4000-8000-000000000001';
export const ADMIN_DE_TESTE = '00000000-0000-4000-8000-0000000000aa';

/** Guard que só carimba a identidade na requisição (a verificação do JWT tem spec própria). */
function guardFalso(campos: Record<string, unknown>): CanActivate {
  return {
    canActivate(contexto: ExecutionContext) {
      Object.assign(contexto.switchToHttp().getRequest(), campos);
      return true;
    },
  };
}

interface Opcoes {
  controllers: Type<unknown>[];
  /** Portas/use cases que o controller injeta — o controller em si é sempre o real. */
  providers: { provide: unknown; useValue: unknown }[];
  /** Guards reais do controller, trocados pelo carimbo de identidade. */
  guards?: Type<CanActivate>[];
  identidade?: Record<string, unknown>;
}

/**
 * Sobe o controller real num app Nest com a mesma preparação de produção (versionamento /v1 e
 * ValidationPipe global); só o guard de JWT e as dependências de IO são trocados.
 */
export async function montarApp({ controllers, providers, guards = [], identidade }: Opcoes): Promise<INestApplication> {
  let construtor = Test.createTestingModule({ controllers, providers: providers as never });
  const carimbo = identidade ?? { contaId: CONTA_DE_TESTE, accessJti: 'jti-1', adminId: ADMIN_DE_TESTE };
  for (const guard of guards) construtor = construtor.overrideGuard(guard).useValue(guardFalso(carimbo));
  const modulo = await construtor.compile();
  const app = modulo.createNestApplication();
  app.useLogger(false);
  prepararAplicacao(app);
  await app.init();
  return app;
}
