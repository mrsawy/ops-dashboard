import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { Global, Module } from '@nestjs/common';
import { parseEnv } from '@/config/env.schema';
import { EnvService } from '@/config/env.service';

@Global()
@Module({
  providers: [
    {
      provide: EnvService,
      useFactory: () => {
        // Variables that are already set win over the file.
        if (existsSync('.env')) loadEnvFile('.env');
        return new EnvService(parseEnv(process.env));
      },
    },
  ],
  exports: [EnvService],
})
export class ConfigModule {}
