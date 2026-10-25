// src/app/[locale]/(auth)/layout.tsx
import { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function AuthLayout({
    children,
    params,
}: {
    children: ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    // ✅ این خط کلید fix است
    setRequestLocale(locale);

    const t = await getTranslations('auth');
    const tCommon = await getTranslations('common');

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
                <Link
                    href="/"
                    className="mb-10 inline-flex items-center gap-2 text-lg font-bold"
                >
                    <span className="grid h-8 w-8 place-content-center rounded-lg bg-primary text-primary-foreground">
                        {tCommon('appName').charAt(0)}
                    </span>
                    {tCommon('appName')}
                </Link>
                <div className="mx-auto w-full max-w-md">{children}</div>
            </div>

            <div className="hidden lg:flex items-center justify-center bg-gradient-to-bl from-primary/10 via-primary/5 to-background relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-[0.03]" />
                <div className="relative max-w-md px-8 text-center space-y-4">
                    <h2 className="text-3xl font-bold leading-tight">{t('heroTitle')}</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        {t('heroDescription')}
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-2 text-start mt-6">
                        <li>✓ {t('feature1')}</li>
                        <li>✓ {t('feature2')}</li>
                        <li>✓ {t('feature3')}</li>
                        <li>✓ {t('feature4')}</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}