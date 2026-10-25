// src/modules/auth/domain/ports/oauth-provider.port.ts
export type OAuthProviderName = 'GOOGLE' | 'GITHUB';

export interface OAuthUserInfo {
    provider: OAuthProviderName;
    providerId: string;
    email: string;
    emailVerified: boolean;
    fullName?: string;
    avatarUrl?: string;
}

export interface OAuthProviderPort {
    readonly name: OAuthProviderName;
    getAuthorizeUrl(state: string): string;
    exchangeCode(code: string): Promise<OAuthUserInfo>;
}

export const OAUTH_PROVIDERS = Symbol('OAUTH_PROVIDERS');