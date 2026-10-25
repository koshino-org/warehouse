// src/lib/utils/format.ts
const LOCALE_MAP: Record<string, string> = {
    fa: 'fa-IR',
    en: 'en-US',
    ar: 'ar-SA',
};

export function localeToBcp47(locale: string): string {
    return LOCALE_MAP[locale] ?? 'en-US';
}

export function formatNumber(n: number, locale: string): string {
    return new Intl.NumberFormat(localeToBcp47(locale)).format(n);
}

export function formatDate(date: string | Date, locale: string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(localeToBcp47(locale), {
        dateStyle: 'short',
        timeStyle: 'short',
    }).format(d);
}

export function formatShortDate(date: string | Date, locale: string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat(localeToBcp47(locale), {
        month: 'short',
        day: 'numeric',
    }).format(d);
}