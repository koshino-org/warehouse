// src/modules/auth/infrastructure/prisma-user.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import type { User } from '../../../generated/prisma/client.js';
import type {
    CreateUserInput,
    UserRepositoryPort,
} from '../domain/ports/user.repository.js';

@Injectable()
export class PrismaUserRepository implements UserRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({ where: { id } });
    }

    findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    }

    create(input: CreateUserInput): Promise<User> {
        return this.prisma.user.create({
            data: {
                email: input.email.toLowerCase(),
                passwordHash: input.passwordHash,
                fullName: input.fullName,
                avatarUrl: input.avatarUrl,
            },
        });
    }

    async markEmailVerified(userId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { emailVerifiedAt: new Date() },
        });
    }

    async updatePassword(userId: string, passwordHash: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { passwordHash },
        });
    }

    async updateLastLogin(userId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { lastLoginAt: new Date() },
        });
    }

    async updateProfile(
        id: string,
        input: { fullName?: string | null; avatarUrl?: string | null },
    ): Promise<User> {
        return this.prisma.user.update({
            where: { id },
            data: {
                ...(input.fullName !== undefined && { fullName: input.fullName }),
                ...(input.avatarUrl !== undefined && { avatarUrl: input.avatarUrl }),
            },
        });
    }
}