// src/modules/auth/application/use-cases/refresh-token.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    SESSION_REPOSITORY,
    type SessionRepositoryPort,
} from '../../domain/ports/session.repository.js';
import {
    TOKEN_SERVICE,
    type TokenServicePort,
} from '../../domain/ports/token.service.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../../tenant/domain/ports/membership.repository.js';
import { SessionValidatorService } from '../services/session-validator.service.js';

export interface RefreshResult {
    accessToken: string;
    refreshToken: string;
    refreshExpiresAt: Date;
}

const REFRESH_TTL_DAYS = 30;

@Injectable()
export class RefreshTokenUseCase {
    constructor(
        @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepositoryPort,
        @Inject(TOKEN_SERVICE) private readonly tokens: TokenServicePort,
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
        @Inject(SessionValidatorService) private readonly sessionValidator: SessionValidatorService,
    ) { }

    async execute(
        rawRefreshToken: string,
        activeTenantId?: string,
    ): Promise<Result<RefreshResult>> {
        let payload;
        try {
            payload = await this.tokens.verifyRefresh(rawRefreshToken);
        } catch {
            return Err(new DomainError(ErrorCode.TOKEN_INVALID, 'Invalid refresh token'));
        }

        const hash = createHash('sha256').update(rawRefreshToken).digest('hex');
        const session = await this.sessions.findByRefreshHash(hash);

        if (!session || session.id !== payload.sid) {
            if (payload.sid) await this.sessions.revoke(payload.sid);
            return Err(new DomainError(ErrorCode.TOKEN_INVALID, 'Invalid refresh token'));
        }

        if (session.revokedAt) {
            await this.sessions.revokeAllForUser(session.userId);
            return Err(new DomainError(ErrorCode.TOKEN_INVALID, 'Session revoked'));
        }

        if (session.expiresAt < new Date()) {
            return Err(new DomainError(ErrorCode.TOKEN_EXPIRED, 'Session expired'));
        }

        const user = await this.users.findById(session.userId);
        if (!user || user.status === 'DISABLED') {
            return Err(new DomainError(ErrorCode.ACCOUNT_DISABLED, 'Account disabled'));
        }

        // ✅ اعتبارسنجی عضویت اگر activeTenantId ارسال شده
        let tid: string | undefined;
        let role: string | undefined;
        if (activeTenantId) {
            const membership = await this.memberships.findOne(user.id, activeTenantId);
            if (membership) {
                tid = activeTenantId;
                role = membership.role;
            }
            // اگر عضویت نبود، بی‌صدا نادیده می‌گیریم — توکن base صادر می‌شود.
            // این حالت وقتی رخ می‌دهد که کاربر از سازمان حذف شده یا دسترسی‌اش لغو شده.
        }

        const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);
        const newRefreshToken = await this.tokens.signRefresh({
            sub: user.id,
            sid: session.id,
        });
        const newHash = createHash('sha256').update(newRefreshToken).digest('hex');
        await this.sessions.rotate(session.id, newHash, expiresAt);

        const newVersion = session.version + 1;
        await this.sessions.updateVersion(session.id, newVersion);
        await this.sessionValidator.bumpVersion(session.id, newVersion);

        const accessToken = await this.tokens.signAccess({
            sub: user.id,
            email: user.email,
            sid: session.id,
            ver: newVersion,
            ...(tid && { tid }),
            ...(role && { role }),
        });

        return Ok({ accessToken, refreshToken: newRefreshToken, refreshExpiresAt: expiresAt });
    }
}