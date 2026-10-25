// src/core/shared/decorators/current-tenant.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AccessTokenPayload } from '../../../modules/auth/domain/ports/token.service.js';

export interface CurrentTenantPayload {
    tenantId: string;
    role: string;
}

export const CurrentTenant = createParamDecorator(
    (_: unknown, ctx: ExecutionContext): CurrentTenantPayload => {
        const req = ctx.switchToHttp().getRequest();
        const user = req.user as AccessTokenPayload | undefined;
        if (!user?.tid) {
            throw new Error('CurrentTenant used on a route without tenant context');
        }
        return { tenantId: user.tid, role: user.role ?? '' };
    },
);