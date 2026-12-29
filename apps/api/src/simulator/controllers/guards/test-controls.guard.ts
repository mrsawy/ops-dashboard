import { Injectable, type CanActivate } from '@nestjs/common';
import { NotFoundError } from '@/common/errors/common.errors';
import { EnvService } from '@/config/env.service';

/** Without ENABLE_TEST_CONTROLS these routes look as if they did not exist. */
@Injectable()
export class TestControlsGuard implements CanActivate {
  constructor(private readonly env: EnvService) {}

  canActivate(): boolean {
    if (!this.env.get('ENABLE_TEST_CONTROLS')) throw new NotFoundError();
    return true;
  }
}
