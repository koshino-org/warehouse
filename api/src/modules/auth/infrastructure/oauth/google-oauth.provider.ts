// src/modules/auth/infrastructure/oauth/google-oauth.provider.ts
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import type {
    OAuthProviderPort,
    OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port.js';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

interface GoogleTokenResponse {
    access_token: string;
    id_token: string;
    expires_in: number;
    token_type: string;
    scope: string;
}

interface GoogleUserInfo {
    sub: string;
    email: string;
    email_verified: boolean;
    name?: string;
    picture?: string;
}

@Injectable()
export class GoogleOAuthProvider implements OAuthProviderPort {
    readonly name = 'GOOGLE' as const;

    constructor(@Inject(ConfigService) private readonly config: ConfigService) { }

    getAuthorizeUrl(state: string): string {
        const params = new URLSearchParams({
            client_id: this.config.getOrThrow<string>('GOOGLE_CLIENT_ID'),
            redirect_uri: this.config.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
            response_type: 'code',
            scope: 'openid email profile',
            state,
            access_type: 'offline',
            prompt: 'consent',
        });
        return `${AUTH_URL}?${params.toString()}`;
    }

    async exchangeCode(code: string): Promise<OAuthUserInfo> {
        const tokenRes = await fetch(TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code,
                client_id: this.config.getOrThrow<string>('GOOGLE_CLIENT_ID'),
                client_secret: this.config.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
                redirect_uri: this.config.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
                grant_type: 'authorization_code',
            }),
        });

        if (!tokenRes.ok) {
            const body = await tokenRes.text();
            throw new DomainError(
                ErrorCode.TOKEN_INVALID,
                `Google token exchange failed: ${body.slice(0, 200)}`,
            );
        }

        const tokens = (await tokenRes.json()) as GoogleTokenResponse;

        const userRes = await fetch(USERINFO_URL, {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        if (!userRes.ok) {
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'Google userinfo failed');
        }

        const info = (await userRes.json()) as GoogleUserInfo;

        return {
            provider: 'GOOGLE',
            providerId: info.sub,
            email: info.email.toLowerCase(),
            emailVerified: info.email_verified,
            fullName: info.name,
            avatarUrl: info.picture,
        };
    }
}