import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LogChamadasService } from '../../../../../common/logging/log-chamadas.service';
import { AdminGuard } from '../guards/admin.guard';

@ApiTags('admin')
@Controller('admin')
export class LogsChamadasAdminController {
  constructor(@Inject(LogChamadasService) private readonly logs: LogChamadasService) {}

  @Get('gpt-logs')
  @UseGuards(AdminGuard)
  listarGpt() {
    return this.logs.listar('gpt');
  }

  @Get('google-logs')
  @UseGuards(AdminGuard)
  listarGoogle() {
    return this.logs.listar('google');
  }
}
