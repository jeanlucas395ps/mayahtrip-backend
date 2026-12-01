import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { FcmSenderService } from './fcm-sender.service';

/** Poll leve das deliveries push pendentes. */
@Injectable()
export class FcmPollerService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(FcmPollerService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(@Inject(FcmSenderService) private readonly fcm: FcmSenderService) {}

  onModuleInit(): void {
    if (!this.fcm?.configurado()) {
      this.log.warn('FCM_* ausente — push fica pending (degradado).');
      return;
    }
    this.log.log('FCM configurado — poll de push a cada 15s.');
    const tick = () => {
      void this.fcm.processarPendentes().catch((erro) => {
        this.log.warn(`FCM poll: ${erro instanceof Error ? erro.message : String(erro)}`);
      });
    };
    // Adia o 1º tick para o DataSource estar pronto após o boot.
    this.timer = setInterval(tick, 15_000);
    setTimeout(tick, 3_000);
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
