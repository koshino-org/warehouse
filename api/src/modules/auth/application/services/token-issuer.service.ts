// src/modules/auth/application/services/token-issuer.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import {
    SESSION_REPOSITORY,
    type SessionRepositoryPort,
} from '../../domain/ports/session.repository.js';
import {
    TOKEN_SERVICE,
    type TokenServicePort,
} from '../../domain/ports/token.service.js';

export interface IssuedTokens {
    accessToken: string;
    refreshToken: string;
    refreshExpiresAt: Date;
}

const REFRESH_TTL_DAYS = 30;

@Injectable()
export class TokenIssuerService {
    constructor(
        @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepositoryPort,
        @Inject(TOKEN_SERVICE) private readonly tokens: TokenServicePort,
    ) { }

    async issue(
        userId: string,
        email: string,
        ctx: { ip?: string; userAgent?: string },
    ): Promise<IssuedTokens> {
        const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

        const tempHash = createHash('sha256')
            .update(`${userId}-${Date.now()}-${Math.random()}`)
            .digest('hex');

        const session = await this.sessions.create({
            userId,
            refreshHash: tempHash,
            expiresAt,
            ip: ctx.ip,
            userAgent: ctx.userAgent,
        });

        const refreshToken = await this.tokens.signRefresh({
            sub: userId,
            sid: session.id,
        });
        const refreshHash = createHash('sha256').update(refreshToken).digest('hex');
        await this.sessions.rotate(session.id, refreshHash, expiresAt);

        const accessToken = await this.tokens.signAccess({
            sub: userId,
            email,
            sid: session.id,
            ver: session.version,
        });

        return { accessToken, refreshToken, refreshExpiresAt: expiresAt };
    }
}