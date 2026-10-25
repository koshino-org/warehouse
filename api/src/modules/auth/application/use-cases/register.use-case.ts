// src/modules/auth/application/use-cases/register.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { randomBytes, createHash } from 'node:crypto';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';
import { MailerService } from '../../../../core/infrastructure/mailer/mailer.service.js';
import { ConfigService } from '@nestjs/config';
import {
    PASSWORD_HASHER,
    type PasswordHasherPort,
} from '../../domain/ports/password-hasher.port.js';
import {
    USER_REPOSITORY,
    type UserRepositoryPort,
} from '../../domain/ports/user.repository.js';
import type { RegisterDto } from '../dtos/auth.dtos.js';
import { renderVerifyEmail } from '../../infrastructure/emails/verify-email.template.js';

export interface RegisterResult {
    userId: string;
    email: string;
}

@Injectable()
export class RegisterUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
        @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasherPort,
        @Inject(PrismaService) private readonly prisma: PrismaService,
        @Inject(MailerService) private readonly mailer: MailerService,
        @Inject(ConfigService) private readonly config: ConfigService,
    ) { }

    async execute(dto: RegisterDto): Promise<Result<RegisterResult>> {
        const existing = await this.users.findByEmail(dto.email);
        if (existing) {
            return Err(
                new DomainError(ErrorCode.EMAIL_ALREADY_EXISTS, 'Email already registered'),
            );
        }

        const passwordHash = await this.hasher.hash(dto.password);

        const user = await this.users.create({
            email: dto.email,
            passwordHash,
            fullName: dto.fullName,
        });

        // Generate email verification token
        const rawToken = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

        await this.prisma.emailVerificationToken.create({
            data: { userId: user.id, tokenHash, expiresAt },
        });

        const appUrl = this.config.getOrThrow<string>('APP_URL');
        const appName = this.config.getOrThrow<string>('APP_NAME');
        const verifyUrl = `${appUrl}/verify-email?token=${rawToken}`;

        await this.mailer.send({
            to: user.email,
            subject: `Verify your ${appName} account`,
            html: renderVerifyEmail({ fullName: user.fullName, verifyUrl }),
        });

        return Ok({ userId: user.id, email: user.email });
    }
}