// src/lib/api/auth.ts
import { api } from './client';
import type { LoginResponse, UserDto } from '@/types/auth';

export interface LoginPayload {
    email: string;
    password: string;
}

export interface RegisterPayload {
    email: string;
    password: string;
    fullName?: string;
}

export const authApi = {
    login: (payload: LoginPayload) =>
        api.post<LoginResponse>('/auth/login', payload).then((r) => r.data),

    register: (payload: RegisterPayload) =>
        api.post<{ userId: string; email: string }>('/auth/register', payload).then((r) => r.data),

    refresh: (activeTenantId?: string) =>
        api
            .post<{ accessToken: string }>('/auth/refresh', {
                ...(activeTenantId && { activeTenantId }),
            })
            .then((r) => r.data),

    logout: () => api.post('/auth/logout', {}).then((r) => r.data),

    me: () => api.get<UserDto>('/auth/me').then((r) => r.data),

    forgotPassword: (email: string) =>
        api.post('/auth/forgot-password', { email }).then((r) => r.data),

    resetPassword: (token: string, password: string) =>
        api.post('/auth/reset-password', { token, password }).then((r) => r.data),

    verifyEmail: (token: string) =>
        api.post('/auth/verify-email', { token }).then((r) => r.data),

    updateProfile: (payload: { fullName?: string | null; avatarUrl?: string | null }) =>
        api.patch('/auth/me', payload).then((r) => r.data),
};