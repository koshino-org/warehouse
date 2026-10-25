// src/modules/auth/application/use-cases/login.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    PASSWORD_HASHER,
    type PasswordHasherPort,
} from '../../domain/ports/password-hasher.port.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';
import { TokenIssuerService } from '../services/token-issuer.service.js';
import type { LoginDto } from '../dtos/auth.dtos.js';

export interface LoginContext {
    ip?: string;
    userAgent?: string;
}

export interface LoginResult {
    accessToken: string;
    refreshToken: string;
    refreshExpiresAt: Date;
    user: { id: string; email: string; fullName: string | null };
}

@Injectable()
export class LoginUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
        @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasherPort,
        @Inject(TokenIssuerService) private readonly tokenIssuer: TokenIssuerService,
    ) { }

    async execute(dto: LoginDto, ctx: LoginContext): Promise<Result<LoginResult>> {
        const user = await this.users.findByEmail(dto.email);
        if (!user || !user.passwordHash) {
            return Err(new DomainError(ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials'));
        }

        const valid = await this.hasher.verify(user.passwordHash, dto.password);
        if (!valid) {
            return Err(new DomainError(ErrorCode.INVALID_CREDENTIALS, 'Invalid credentials'));
        }

        if (user.status === 'DISABLED') {
            return Err(new DomainError(ErrorCode.ACCOUNT_DISABLED, 'Account disabled'));
        }

        if (!user.emailVerifiedAt) {
            return Err(new DomainError(ErrorCode.EMAIL_NOT_VERIFIED, 'Email not verified'));
        }

        const tokens = await this.tokenIssuer.issue(user.id, user.email, ctx);
        await this.users.updateLastLogin(user.id);

        return Ok({
            ...tokens,
            user: { id: user.id, email: user.email, fullName: user.fullName },
        });
    }
}