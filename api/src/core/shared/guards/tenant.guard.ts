// src/core/shared/guards/tenant.guard.ts
import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AccessTokenPayload } from '../../../modules/auth/domain/ports/token.service.js';
import { TENANT_SCOPED_KEY } from '../decorators/tenant-scoped.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { DomainError } from '../errors/domain.error.js';
import { ErrorCode } from '../errors/error-codes.js';

@Injectable()
export class TenantGuard implements CanActivate {
    constructor(@Inject(Reflector) private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) return true;

        const isScoped = this.reflector.getAllAndOverride<boolean>(TENANT_SCOPED_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!isScoped) return true;

        const req = context.switchToHttp().getRequest();
        const user = req.user as AccessTokenPayload | undefined;
        if (!user?.tid) {
            throw new DomainError(
                ErrorCode.MEMBERSHIP_REQUIRED,
                'This endpoint requires an active tenant. Please switch to a tenant first.',
            );
        }
        return true;
    }
}