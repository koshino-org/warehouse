// src/core/shared/guards/jwt-auth.guard.ts
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { requestContext } from '../context/request-context.js';
import { ErrorCode } from '../errors/error-codes.js';
import { DomainError } from '../errors/domain.error.js';
import {
    TOKEN_SERVICE,
    type TokenServicePort,
} from '../../../modules/auth/domain/ports/token.service.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import { Inject } from '@nestjs/common';
import { SessionValidatorService } from '@modules/auth/application/services/session-validator.service.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        @Inject(Reflector) private readonly reflector: Reflector,
        @Inject(TOKEN_SERVICE) private readonly tokens: TokenServicePort,
        @Inject(SessionValidatorService) private readonly sessionValidator: SessionValidatorService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) return true;

        const req = context.switchToHttp().getRequest<Request>();
        const header = req.headers.authorization;
        if (!header?.startsWith('Bearer ')) {
            throw new UnauthorizedException(new DomainError(ErrorCode.UNAUTHORIZED, 'Missing token'));
        }

        const token = header.slice('Bearer '.length);
        const payload = await this.tokens.verifyAccess(token);

        const sessionValid = await this.sessionValidator.validate(payload.sid, payload.ver);
        if (!sessionValid) {
            throw new UnauthorizedException(
                new DomainError(ErrorCode.TOKEN_INVALID, 'Session is no longer valid'),
            );
        }

        (req as Request & { user?: unknown }).user = payload;
        requestContext.patch({
            userId: payload.sub,
            tenantId: payload.tid,
            role: payload.role,
        });

        return true;
    }
}