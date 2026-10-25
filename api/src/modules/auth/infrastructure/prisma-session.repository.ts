// src/modules/auth/infrastructure/prisma-session.repository.ts
import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/infrastructure/prisma/prisma.service.js';
import type { Session } from '../../../generated/prisma/client.js';
import type {
    CreateSessionInput,
    SessionRepositoryPort,
} from '../domain/ports/session.repository.js';

@Injectable()
export class PrismaSessionRepository implements SessionRepositoryPort {
    constructor(@Inject(PrismaService) private readonly prisma: PrismaService) { }

    create(input: CreateSessionInput): Promise<Session> {
        return this.prisma.session.create({
            data: {
                userId: input.userId,
                refreshHash: input.refreshHash,
                expiresAt: input.expiresAt,
                ip: input.ip,
                userAgent: input.userAgent,
            },
        });
    }

    findById(id: string): Promise<Session | null> {
        return this.prisma.session.findUnique({ where: { id } });
    }

    findByRefreshHash(hash: string): Promise<Session | null> {
        return this.prisma.session.findUnique({ where: { refreshHash: hash } });
    }

    async rotate(id: string, newRefreshHash: string, newExpiresAt: Date): Promise<Session> {
        return this.prisma.session.update({
            where: { id },
            data: { refreshHash: newRefreshHash, expiresAt: newExpiresAt },
        });
    }

    async revoke(id: string): Promise<void> {
        await this.prisma.session.update({
            where: { id },
            data: { revokedAt: new Date() },
        });
    }

    async revokeAllForUser(userId: string): Promise<void> {
        await this.prisma.session.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }

    async updateVersion(id: string, version: number): Promise<void> {
        await this.prisma.session.update({
            where: { id },
            data: { version },
        });
    }
}