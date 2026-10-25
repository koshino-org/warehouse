// src/modules/auth/infrastructure/jose-token.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignJWT, jwtVerify, errors as joseErrors } from 'jose';
import { ErrorCode } from '../../../core/shared/errors/error-codes.js';
import { DomainError } from '../../../core/shared/errors/domain.error.js';
import type {
    AccessTokenPayload,
    RefreshTokenPayload,
    TokenServicePort,
} from '../domain/ports/token.service.js';

@Injectable()
export class JoseTokenService implements TokenServicePort {
    private readonly accessSecret: Uint8Array;
    private readonly refreshSecret: Uint8Array;
    private readonly accessTtl: string;
    private readonly refreshTtl: string;
    private readonly issuer: string;
    private readonly audience: string;

    constructor(@Inject(ConfigService) config: ConfigService) {
        this.accessSecret = new TextEncoder().encode(config.getOrThrow<string>('JWT_ACCESS_SECRET'));
        this.refreshSecret = new TextEncoder().encode(config.getOrThrow<string>('JWT_REFRESH_SECRET'));
        this.accessTtl = config.getOrThrow<string>('JWT_ACCESS_TTL');
        this.refreshTtl = config.getOrThrow<string>('JWT_REFRESH_TTL');
        this.issuer = config.getOrThrow<string>('JWT_ISSUER');
        this.audience = config.getOrThrow<string>('JWT_AUDIENCE');
    }

    async signAccess(payload: Omit<AccessTokenPayload, 'type'>): Promise<string> {
        return new SignJWT({ ...payload, type: 'access' })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setIssuer(this.issuer)
            .setAudience(this.audience)
            .setExpirationTime(this.accessTtl)
            .sign(this.accessSecret);
    }

    async signRefresh(payload: Omit<RefreshTokenPayload, 'type'>): Promise<string> {
        return new SignJWT({ ...payload, type: 'refresh' })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setIssuer(this.issuer)
            .setAudience(this.audience)
            .setExpirationTime(this.refreshTtl)
            .sign(this.refreshSecret);
    }

    async verifyAccess(token: string): Promise<AccessTokenPayload> {
        try {
            const { payload } = await jwtVerify(token, this.accessSecret, {
                issuer: this.issuer,
                audience: this.audience,
            });
            if (payload['type'] !== 'access') throw new Error('Invalid token type');
            return payload as unknown as AccessTokenPayload;
        } catch (e) {
            if (e instanceof joseErrors.JWTExpired) {
                throw new DomainError(ErrorCode.TOKEN_EXPIRED, 'Access token expired');
            }
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'Invalid access token');
        }
    }

    async verifyRefresh(token: string): Promise<RefreshTokenPayload> {
        try {
            const { payload } = await jwtVerify(token, this.refreshSecret, {
                issuer: this.issuer,
                audience: this.audience,
            });
            if (payload['type'] !== 'refresh') throw new Error('Invalid token type');
            return payload as unknown as RefreshTokenPayload;
        } catch (e) {
            if (e instanceof joseErrors.JWTExpired) {
                throw new DomainError(ErrorCode.TOKEN_EXPIRED, 'Refresh token expired');
            }
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'Invalid refresh token');
        }
    }
}