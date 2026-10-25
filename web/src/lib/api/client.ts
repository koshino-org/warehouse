// src/lib/api/client.ts
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/lib/stores/auth-store';
import type { ApiSuccess, ApiError } from '@/types/api';

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
});

// ============ Request: attach Bearer ============
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ============ Response: unwrap + auto refresh ============
type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };
let refreshing: Promise<string> | null = null;

api.interceptors.response.use(
    (response) => {
        // unwrap ApiSuccess<T> → T
        const body = response.data as ApiSuccess<unknown>;
        if (body && typeof body === 'object' && 'success' in body && body.success) {
            response.data = body.data;
            (response as unknown as { meta?: unknown }).meta = body.meta;
        }
        return response;
    },
    async (error: AxiosError<ApiError>) => {
        const original = error.config as RetryConfig | undefined;

        // 401 → try refresh once (skip for auth endpoints)
        const isAuthEndpoint =
            original?.url?.includes('/auth/refresh') ||
            original?.url?.includes('/auth/login') ||
            original?.url?.includes('/auth/register');

        if (
            error.response?.status === 401 &&
            original &&
            !original._retry &&
            !isAuthEndpoint
        ) {
            original._retry = true;

            try {
                if (!refreshing) {
                    const activeTenantId = useAuthStore.getState().activeTenant?.id;
                    refreshing = axios
                        .post<ApiSuccess<{ accessToken: string }>>(
                            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
                            { ...(activeTenantId && { activeTenantId }) },   // ← تغییر
                            { withCredentials: true },
                        )
                        .then((res) => {
                            const token = res.data.data.accessToken;
                            useAuthStore.getState().setAccessToken(token);
                            return token;
                        })
                        .finally(() => {
                            refreshing = null;
                        });
                }

                const newToken = await refreshing;
                if (original.headers) {
                    original.headers.Authorization = `Bearer ${newToken}`;
                }
                return api(original);
            } catch {
                useAuthStore.getState().clear();
                if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
                    window.location.href = '/login';
                }
                return Promise.reject(error);
            }
        }


        return Promise.reject(error);
    },
);