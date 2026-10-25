// src/core/shared/guards/roles.guard.ts
import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { MembershipRole } from '../../../generated/prisma/client.js';
import type { AccessTokenPayload } from '../../../modules/auth/domain/ports/token.service.js';
import { ROLES_KEY } from '../decorators/roles.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { DomainError } from '../errors/domain.error.js';
import { ErrorCode } from '../errors/error-codes.js';

const ROLE_WEIGHT: Record<string, number> = {
    VIEWER: 1,
    OPERATOR: 2,
    MANAGER: 3,
    ADMIN: 4,
    OWNER: 5,
};

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(@Inject(Reflector) private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) return true;

        const minimum = this.reflector.getAllAndOverride<MembershipRole | undefined>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!minimum) return true;

        const req = context.switchToHttp().getRequest();
        const user = req.user as AccessTokenPayload | undefined;

        if (!user?.role) {
            throw new DomainError(
                ErrorCode.MEMBERSHIP_REQUIRED,
                'No tenant context for role check',
            );
        }

        const requiredWeight = ROLE_WEIGHT[minimum] ?? 999;
        const userWeight = ROLE_WEIGHT[user.role] ?? 0;

        if (userWeight < requiredWeight) {
            throw new DomainError(
                ErrorCode.INSUFFICIENT_ROLE,
                `Requires role "${minimum}" or higher`,
            );
        }
        return true;
    }
}