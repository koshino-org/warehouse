// src/modules/auth/domain/ports/session.repository.ts
import type { Session } from '../../../../generated/prisma/client.js';

export interface CreateSessionInput {
    userId: string;
    refreshHash: string;
    expiresAt: Date;
    ip?: string;
    userAgent?: string;
}

export interface SessionRepositoryPort {
    create(input: CreateSessionInput): Promise<Session>;
    findByRefreshHash(hash: string): Promise<Session | null>;
    rotate(id: string, newRefreshHash: string, newExpiresAt: Date): Promise<Session>;
    revoke(id: string): Promise<void>;
    revokeAllForUser(userId: string): Promise<void>;
    findById(id: string): Promise<Session | null>;
    updateVersion(id: string, version: number): Promise<void>;
}

export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');