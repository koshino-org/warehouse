// src/modules/auth/application/use-cases/verify-email.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';

@Injectable()
export class VerifyEmailUseCase {
    constructor(
        @Inject(PrismaService) private readonly prisma: PrismaService,
    ) { }

    async execute(rawToken: string): Promise<Result<void>> {
        const hash = createHash('sha256').update(rawToken).digest('hex');
        const record = await this.prisma.emailVerificationToken.findUnique({
            where: { tokenHash: hash },
        });

        if (!record || record.usedAt || record.expiresAt < new Date()) {
            return Err(
                new DomainError(ErrorCode.TOKEN_INVALID, 'Invalid or expired verification token'),
            );
        }

        await this.prisma.systemTransaction(async (tx) => {
            await tx.emailVerificationToken.update({
                where: { id: record.id },
                data: { usedAt: new Date() },
            });
            await tx.user.update({
                where: { id: record.userId },
                data: { emailVerifiedAt: new Date() },
            });
        });

        return Ok(undefined);
    }
}