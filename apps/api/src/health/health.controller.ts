import { Controller, Get } from '@nestjs/common';
import { Public } from '@/common/http/access.decorator';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check() {
    return { status: 'ok' };
  }
}
