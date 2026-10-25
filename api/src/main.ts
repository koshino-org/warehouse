// src/main.ts
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { Logger } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { AppModule } from './app.module.js';
import { ResponseInterceptor } from './core/shared/interceptors/response.interceptor.js';
import { AllExceptionsFilter } from './core/shared/filters/all-exceptions.filter.js';
import { requestContext } from './core/shared/context/request-context.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));

  const config = app.get(ConfigService);
  const port = config.getOrThrow<number>('PORT');
  const apiUrl = config.getOrThrow<string>('API_URL');
  const appUrl = config.getOrThrow<string>('APP_URL');

  app.use(helmet());
  app.use(cookieParser());

  app.use((req: any, _res: any, next: any) => {
    const requestId = (req.headers['x-request-id'] as string) ?? randomUUID();
    requestContext.run(
      {
        requestId,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      },
      () => next(),
    );
  });

  app.enableCors({
    origin: [appUrl],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`🚀 API ready at ${apiUrl} (${port})`);
}

void bootstrap();