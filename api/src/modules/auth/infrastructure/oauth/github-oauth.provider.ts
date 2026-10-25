// src/modules/auth/infrastructure/oauth/github-oauth.provider.ts
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import type {
    OAuthProviderPort,
    OAuthUserInfo,
} from '../../domain/ports/oauth-provider.port.js';

const AUTH_URL = 'https://github.com/login/oauth/authorize';
const TOKEN_URL = 'https://github.com/login/oauth/access_token';
const USER_URL = 'https://api.github.com/user';
const EMAILS_URL = 'https://api.github.com/user/emails';

interface GithubTokenResponse {
    access_token: string;
    token_type: string;
    scope: string;
}

interface GithubUser {
    id: number;
    login: string;
    name?: string | null;
    avatar_url?: string;
}

interface GithubEmail {
    email: string;
    primary: boolean;
    verified: boolean;
    visibility: string | null;
}

@Injectable()
export class GithubOAuthProvider implements OAuthProviderPort {
    readonly name = 'GITHUB' as const;

    constructor(@Inject(ConfigService) private readonly config: ConfigService) { }

    getAuthorizeUrl(state: string): string {
        const params = new URLSearchParams({
            client_id: this.config.getOrThrow<string>('GITHUB_CLIENT_ID'),
            redirect_uri: this.config.getOrThrow<string>('GITHUB_CALLBACK_URL'),
            scope: 'read:user user:email',
            state,
        });
        return `${AUTH_URL}?${params.toString()}`;
    }

    async exchangeCode(code: string): Promise<OAuthUserInfo> {
        const tokenRes = await fetch(TOKEN_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Accept: 'application/json',
            },
            body: new URLSearchParams({
                code,
                client_id: this.config.getOrThrow<string>('GITHUB_CLIENT_ID'),
                client_secret: this.config.getOrThrow<string>('GITHUB_CLIENT_SECRET'),
                redirect_uri: this.config.getOrThrow<string>('GITHUB_CALLBACK_URL'),
            }),
        });

        if (!tokenRes.ok) {
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'GitHub token exchange failed');
        }

        const tokens = (await tokenRes.json()) as GithubTokenResponse;
        if (!tokens.access_token) {
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'GitHub returned no access token');
        }

        const authHeader = {
            Authorization: `Bearer ${tokens.access_token}`,
            Accept: 'application/vnd.github+json',
        };

        const userRes = await fetch(USER_URL, { headers: authHeader });
        if (!userRes.ok) {
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'GitHub userinfo failed');
        }
        const ghUser = (await userRes.json()) as GithubUser;

        // GitHub ممکن است ایمیل کاربر را عمومی نکرده باشد → باید از endpoint emails بگیریم
        const emailsRes = await fetch(EMAILS_URL, { headers: authHeader });
        if (!emailsRes.ok) {
            throw new DomainError(ErrorCode.TOKEN_INVALID, 'GitHub emails fetch failed');
        }
        const emails = (await emailsRes.json()) as GithubEmail[];

        const primaryVerified = emails.find((e) => e.primary && e.verified);
        if (!primaryVerified) {
            throw new DomainError(
                ErrorCode.VALIDATION_ERROR,
                'GitHub account has no verified primary email',
            );
        }

        return {
            provider: 'GITHUB',
            providerId: String(ghUser.id),
            email: primaryVerified.email.toLowerCase(),
            emailVerified: true,
            fullName: ghUser.name ?? ghUser.login,
            avatarUrl: ghUser.avatar_url,
        };
    }
}