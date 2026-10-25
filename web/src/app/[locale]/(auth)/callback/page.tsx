// src/app/[locale]/auth/callback/page.tsx
'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authApi } from '@/lib/api/auth';
import { tenantsApi } from '@/lib/api/tenants';
import { useRouter } from '@/i18n/navigation';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

function CallbackInner() {
    const router = useRouter();
    const params = useSearchParams();
    const t = useTranslations('common');
    const translate = useErrorTranslator();
    const { setAccessToken, setTenants, clear } = useAuthStore();

    useEffect(() => {
        let cancelled = false;

        async function run() {
            const error = params.get('error');
            const success = params.get('success');

            if (error || !success) {
                toast.error(translate(error?.toUpperCase() ?? 'TOKEN_INVALID'));
                clear();
                router.replace('/login');
                return;
            }

            try {
                const { accessToken } = await authApi.refresh();
                if (cancelled) return;
                setAccessToken(accessToken);

                const tenants = await tenantsApi.listMine();
                if (cancelled) return;
                setTenants(tenants);

                if (params.get('new') === '1' || tenants.length === 0) {
                    router.replace('/onboarding');
                } else {
                    router.replace('/dashboard');
                }
            } catch {
                if (cancelled) return;
                clear();
                router.replace('/login');
            }
        }

        void run();
        return () => {
            cancelled = true;
        };
    }, [params, router, setAccessToken, setTenants, clear]);

    return (
        <div className="flex min-h-screen items-center justify-center flex-col gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">{t('loading')}</p>
        </div>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={null}>
            <CallbackInner />
        </Suspense>
    );
}