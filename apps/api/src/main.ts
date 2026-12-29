import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { configureApp } from '@/common/http/configure-app.util';
import { EnvService } from '@/config/env.service';

const app = await NestFactory.create(AppModule);
configureApp(app);
const port = app.get(EnvService).get('PORT');
await app.listen(port);
new Logger('Main').log(`API ready on port ${port}`);
