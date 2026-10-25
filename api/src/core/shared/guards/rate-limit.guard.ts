// src/core/shared/guards/rate-limit.guard.ts
import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { RedisService } from '../../infrastructure/redis/redis.service.js';
import { DomainError } from '../errors/domain.error.js';
import { ErrorCode } from '../errors/error-codes.js';
import {
    RATE_LIMIT_KEY,
    type RateLimitOptions,
} from '../decorators/rate-limit.decorator.js';

@Injectable()
export class RateLimitGuard implements CanActivate {
    constructor(
        @Inject(Reflector) private readonly reflector: Reflector,
        @Inject(RedisService) private readonly redis: RedisService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const options = this.reflector.get<RateLimitOptions>(
            RATE_LIMIT_KEY,
            context.getHandler(),
        );
        if (!options) return true;

        const req = context.switchToHttp().getRequest<Request>();
        const ip = req.ip ?? 'unknown';
        const route = `${req.method}:${req.route?.path ?? req.url}`;
        const key = `rl:${route}:${ip}`;

        const exceeded = await this.redis.hitLimit(key, options.limit, options.ttl);
        if (exceeded) {
            throw new DomainError(ErrorCode.RATE_LIMITED, 'Too many requests');
        }
        return true;
    }
}