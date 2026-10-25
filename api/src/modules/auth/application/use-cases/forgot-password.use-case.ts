// src/modules/auth/application/use-cases/forgot-password.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { Ok, type Result } from '../../../../core/application/result.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';
import { MailerService } from '../../../../core/infrastructure/mailer/mailer.service.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';
import { renderResetPasswordEmail } from '../../infrastructure/emails/reset-password.template.js';

@Injectable()
export class ForgotPasswordUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
        @Inject(MailerService) private readonly mailer: MailerService,
        @Inject(ConfigService) private readonly config: ConfigService,
    ) { }

    async execute(email: string): Promise<Result<void>> {
        const user = await this.users.findByEmail(email);

        // Always return Ok to prevent enumeration
        if (!user) return Ok(undefined);

        const rawToken = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h

        await this.prisma.passwordResetToken.create({
            data: { userId: user.id, tokenHash, expiresAt },
        });

        const appUrl = this.config.getOrThrow<string>('APP_URL');
        const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

        await this.mailer.send({
            to: user.email,
            subject: 'Reset your warehouse password',
            html: renderResetPasswordEmail({ fullName: user.fullName, resetUrl }),
        });

        return Ok(undefined);
    }
}