// src/lib/errors.ts
import type { AxiosError } from 'axios';
import type { ApiError } from '@/types/api';

export interface ParsedError {
    code: string;
    /** پیام اصلی سرور (معمولاً انگلیسی) برای fallback */
    fallback: string;
}

/**
 * خطای axios/شبکه/JS را به `{ code, fallback }` تجزیه می‌کند.
 *
 * ⚠️ این تابع ترجمه نمی‌کند. برای نمایش، از hook `useErrorTranslator` استفاده کنید.
 */
export function extractError(err: unknown): ParsedError {
    if (err && typeof err === 'object' && 'response' in err) {
        const ax = err as AxiosError<ApiError>;
        const body = ax.response?.data;
        if (body?.code) {
            return { code: body.code, fallback: body.message };
        }
        // پاسخ خطای بدون code ساختاریافته
        if (body?.message) {
            return { code: 'UNKNOWN', fallback: body.message };
        }
    }
    if (err instanceof Error) {
        return { code: 'UNKNOWN', fallback: err.message };
    }
    return { code: 'UNKNOWN', fallback: 'Unknown error' };
}