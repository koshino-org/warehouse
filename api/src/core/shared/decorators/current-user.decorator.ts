// src/core/shared/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AccessTokenPayload } from '../../../modules/auth/domain/ports/token.service.js';

export const CurrentUser = createParamDecorator(
    (_: unknown, ctx: ExecutionContext): AccessTokenPayload => {
        const req = ctx.switchToHttp().getRequest();
        return req.user as AccessTokenPayload;
    },
);