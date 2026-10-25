// src/modules/auth/application/use-cases/reset-password.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';
import {
    PASSWORD_HASHER,
    type PasswordHasherPort,
} from '../../domain/ports/password-hasher.port.js';
import {
    SESSION_REPOSITORY,
    type SessionRepositoryPort,
} from '../../domain/ports/session.repository.js';

@Injectable()
export class ResetPasswordUseCase {
    constructor(
        @Inject(PrismaService) private readonly prisma: PrismaService,
        @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasherPort,
        @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepositoryPort,
    ) { }

    async execute(rawToken: string, newPassword: string): Promise<Result<void>> {
        const hash = createHash('sha256').update(rawToken).digest('hex');
        const record = await this.prisma.passwordResetToken.findUnique({
            where: { tokenHash: hash },
        });

        if (!record || record.usedAt || record.expiresAt < new Date()) {
            return Err(
                new DomainError(ErrorCode.TOKEN_INVALID, 'Invalid or expired reset token'),
            );
        }

        const passwordHash = await this.hasher.hash(newPassword);

        await this.prisma.systemTransaction(async (tx) => {
            await tx.passwordResetToken.update({
                where: { id: record.id },
                data: { usedAt: new Date() },
            });
            await tx.user.update({
                where: { id: record.userId },
                data: { passwordHash },
            });
        });

        // Invalidate all sessions after password change
        await this.sessions.revokeAllForUser(record.userId);

        return Ok(undefined);
    }
}