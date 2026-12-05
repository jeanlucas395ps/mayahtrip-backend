import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { IdentidadeModule } from '../identidade/identidade.module';
import { MayaUseCase } from './application/maya.use-case';
import { OpenAiCliente } from './infrastructure/openai/openai.cliente';
import { MayaAdminController } from './interface/http/maya-admin.controller';
import { MayaController } from './interface/http/maya.controller';

@Module({
  imports: [IdentidadeModule, AdminModule],
  controllers: [MayaController, MayaAdminController],
  providers: [MayaUseCase, OpenAiCliente],
  exports: [OpenAiCliente],
})
export class MayaModule {}
