// src/lib/hooks/use-error-translator.ts
'use client';

import { useTranslations } from 'next-intl';
import { extractError } from '@/lib/errors';

/**
 * ترجمه‌ی خطاها با استفاده از next-intl.
 *
 * - اگر ورودی یک Error باشد → `extractError` اجرا، سپس code ترجمه می‌شود.
 * - اگر ورودی یک string باشد → به‌عنوان code تفسیر می‌شود.
 * - اگر code در فایل ترجمه نبود → fallback استفاده می‌شود.
 */
export function useErrorTranslator() {
    const t = useTranslations('errors');

    return function translate(input: unknown, explicitFallback?: string): string {
        let code: string;
        let fallback: string | undefined;

        if (typeof input === 'string') {
            code = input;
            fallback = explicitFallback;
        } else {
            const parsed = extractError(input);
            code = parsed.code;
            fallback = explicitFallback ?? parsed.fallback;
        }

        const translated = t(code as never);
        // next-intl وقتی کلید پیدا نشود، خودِ کلید کامل را برمی‌گرداند: "errors.CODE"
        if (translated === `errors.${code}`) {
            return fallback ?? t('UNKNOWN');
        }
        return translated;
    };
}