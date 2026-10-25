// src/modules/auth/application/use-cases/oauth-callback.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';
import type { OAuthUserInfo } from '../../domain/ports/oauth-provider.port.js';
import { TokenIssuerService } from '../services/token-issuer.service.js';

export interface OAuthCallbackResult {
    userId: string;
    email: string;
    refreshToken: string;
    refreshExpiresAt: Date;
    isNewUser: boolean;
}

export interface OAuthCallbackContext {
    ip?: string;
    userAgent?: string;
}

@Injectable()
export class OAuthCallbackUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
        @Inject(TokenIssuerService) private readonly tokenIssuer: TokenIssuerService,
    ) { }

    async execute(
        info: OAuthUserInfo,
        ctx: OAuthCallbackContext,
    ): Promise<Result<OAuthCallbackResult>> {
        if (!info.emailVerified) {
            return Err(
                new DomainError(ErrorCode.EMAIL_NOT_VERIFIED, 'Provider email is not verified'),
            );
        }

        let isNewUser = false;
        let user = await this.users.findByEmail(info.email);

        if (!user) {
            user = await this.users.create({
                email: info.email,
                fullName: info.fullName,
                avatarUrl: info.avatarUrl,
            });
            // ایمیل توسط provider تأیید شده → mark as verified
            await this.users.markEmailVerified(user.id);
            isNewUser = true;
        } else if (user.status === 'DISABLED') {
            return Err(new DomainError(ErrorCode.ACCOUNT_DISABLED, 'Account disabled'));
        }

        // Link یا validate OAuth account
        const existing = await this.prisma.oAuthAccount.findUnique({
            where: {
                provider_providerAccountId: {
                    provider: info.provider,
                    providerAccountId: info.providerId,
                },
            },
        });

        if (!existing) {
            await this.prisma.oAuthAccount.create({
                data: {
                    userId: user.id,
                    provider: info.provider,
                    providerAccountId: info.providerId,
                },
            });
        } else if (existing.userId !== user.id) {
            // این OAuth account قبلاً به کاربر دیگری وصل شده
            return Err(
                new DomainError(
                    ErrorCode.OAUTH_EMAIL_MISMATCH,
                    'This provider account is linked to a different user',
                ),
            );
        }

        const tokens = await this.tokenIssuer.issue(user.id, user.email, ctx);
        await this.users.updateLastLogin(user.id);

        return Ok({
            userId: user.id,
            email: user.email,
            refreshToken: tokens.refreshToken,
            refreshExpiresAt: tokens.refreshExpiresAt,
            isNewUser,
        });
    }
}