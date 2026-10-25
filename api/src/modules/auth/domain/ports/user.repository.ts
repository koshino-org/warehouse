// src/modules/auth/domain/ports/user.repository.ts
import type { User } from '../../../../generated/prisma/client.js';

export interface CreateUserInput {
    email: string;
    passwordHash?: string;
    fullName?: string;
    avatarUrl?: string;
}

export interface UserRepositoryPort {
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    create(input: CreateUserInput): Promise<User>;
    markEmailVerified(userId: string): Promise<void>;
    updatePassword(userId: string, passwordHash: string): Promise<void>;
    updateLastLogin(userId: string): Promise<void>;
    updateProfile(id: string, input: { fullName?: string | null; avatarUrl?: string | null }): Promise<User>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');