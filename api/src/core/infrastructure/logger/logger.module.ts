// src/core/infrastructure/logger/logger.module.ts
import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { requestContext } from '../../shared/context/request-context.js';

@Module({
    imports: [
        PinoLoggerModule.forRoot({
            pinoHttp: {
                level: process.env.LOG_LEVEL ?? 'info',
                genReqId: (req) => {
                    const id = (req.headers['x-request-id'] as string) ?? randomUUID();
                    req.headers['x-request-id'] = id;
                    return id;
                },
                customProps: () => {
                    const ctx = requestContext.get();
                    return {
                        userId: ctx?.userId,
                        tenantId: ctx?.tenantId,
                    };
                },
                transport:
                    process.env.NODE_ENV === 'development'
                        ? {
                            target: 'pino-pretty',
                            options: { colorize: true, singleLine: false, translateTime: 'SYS:HH:MM:ss.l' },
                        }
                        : undefined,
                redact: {
                    paths: [
                        'req.headers.authorization',
                        'req.headers.cookie',
                        'req.body.password',
                        'req.body.newPassword',
                        'req.body.currentPassword',
                    ],
                    remove: true,
                },
            },
        }),
    ],
    exports: [PinoLoggerModule],
})
export class LoggerModule { }