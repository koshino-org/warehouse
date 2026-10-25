// src/modules/auth/application/services/session-validator.service.ts
import { Inject, Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../../../../core/infrastructure/redis/redis.service.js';
import { PrismaService } from '../../../../core/infrastructure/prisma/prisma.service.js';

interface CachedSession {
    userId: string;
    version: number;
    revoked: boolean;
}

const CACHE_TTL_SECONDS = 900; // 15 min — equal to access token TTL

@Injectable()
export class SessionValidatorService {
    private readonly logger = new Logger(SessionValidatorService.name);

    constructor(
        @Inject(RedisService) private readonly redis: RedisService,
        @Inject(PrismaService) private readonly prisma: PrismaService,
    ) { }

    /** برمی‌گرداند آیا session زنده است + version آن */
    async validate(sessionId: string, tokenVersion: number): Promise<boolean> {
        const cacheKey = `session:${sessionId}`;
        const cached = await this.redis.get(cacheKey);

        let session: CachedSession | null = null;

        if (cached) {
            session = JSON.parse(cached) as CachedSession;
        } else {
            // Cache miss → DB fallback
            const dbSession = await this.prisma.session.findUnique({
                where: { id: sessionId },
                select: { userId: true, version: true, revokedAt: true, expiresAt: true },
            });

            if (!dbSession) {
                // Session اصلاً نیست → احتمالاً حمله یا حذف
                return false;
            }

            session = {
                userId: dbSession.userId,
                version: dbSession.version,
                revoked: dbSession.revokedAt !== null || dbSession.expiresAt < new Date(),
            };

            await this.redis.set(cacheKey, JSON.stringify(session), CACHE_TTL_SECONDS);
        }

        if (session.revoked) return false;
        if (session.version !== tokenVersion) return false;

        return true;
    }

    /** برای logout — پاک کردن از cache */
    async invalidate(sessionId: string): Promise<void> {
        await this.redis.del(`session:${sessionId}`);
    }

    /** برای refresh — بامپ version و پاک کردن cache */
    async bumpVersion(sessionId: string, newVersion: number): Promise<void> {
        await this.redis.del(`session:${sessionId}`);
        // version جدید از DB خونده می‌شه
        // می‌تونیم cache رو repopulate کنیم:
        const dbSession = await this.prisma.session.findUnique({
            where: { id: sessionId },
            select: { userId: true, version: true, revokedAt: true, expiresAt: true },
        });
        if (dbSession) {
            await this.redis.set(
                `session:${sessionId}`,
                JSON.stringify({
                    userId: dbSession.userId,
                    version: dbSession.version,
                    revoked: dbSession.revokedAt !== null || dbSession.expiresAt < new Date(),
                }),
                CACHE_TTL_SECONDS,
            );
        }
    }
}