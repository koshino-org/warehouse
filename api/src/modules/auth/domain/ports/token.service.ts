// src/modules/auth/domain/ports/token.service.ts
export interface AccessTokenPayload {
    sub: string;      // userId
    email: string;
    sid: string;      // sessionId
    tid?: string;     // tenantId (active)
    role?: string;    // membership role in active tenant
    ver: number;
    type: 'access';
}

export interface RefreshTokenPayload {
    sub: string;
    sid: string;
    type: 'refresh';
}

export interface TokenServicePort {
    signAccess(payload: Omit<AccessTokenPayload, 'type'>): Promise<string>;
    signRefresh(payload: Omit<RefreshTokenPayload, 'type'>): Promise<string>;
    verifyAccess(token: string): Promise<AccessTokenPayload>;
    verifyRefresh(token: string): Promise<RefreshTokenPayload>;
}

export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');