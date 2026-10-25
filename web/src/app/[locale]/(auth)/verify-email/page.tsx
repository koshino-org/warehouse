// src/app/[locale]/(auth)/verify-email/page.tsx
'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { MailCheck, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authApi } from '@/lib/api/auth';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { useRouter } from '@/i18n/navigation';

type State = 'waiting' | 'verifying' | 'success' | 'error';

function VerifyEmailInner() {
    const t = useTranslations('auth');
    const translate = useErrorTranslator();
    const router = useRouter();
    const params = useSearchParams();

    const sent = params.get('sent') === '1';
    const token = params.get('token');

    const [state, setState] = useState<State>(
        token ? 'verifying' : sent ? 'waiting' : 'error',
    );
    const [errorMsg, setErrorMsg] = useState<string>('');

    useEffect(() => {
        if (!token) {
            if (!sent) {
                setState('error');
                setErrorMsg(t('verifyEmailFailed'));
            }
            return;
        }

        let cancelled = false;
        async function verify() {
            try {
                await authApi.verifyEmail(token!);
                if (cancelled) return;
                setState('success');
                setTimeout(() => router.replace('/login'), 2000);
            } catch (err) {
                if (cancelled) return;
                setState('error');
                setErrorMsg(translate(err));
            }
        }
        void verify();
        return () => {
            cancelled = true;
        };
    }, [token, sent, router, translate, t]);

    return (
        <div className="space-y-6 text-center">
            <div className="mx-auto grid h-14 w-14 place-content-center rounded-full bg-primary/10 text-primary">
                {state === 'success' ? (
                    <CheckCircle2 className="h-7 w-7 text-green-600" />
                ) : state === 'error' ? (
                    <XCircle className="h-7 w-7 text-destructive" />
                ) : (
                    <MailCheck className="h-7 w-7" />
                )}
            </div>

            {state === 'waiting' && (
                <>
                    <div>
                        <h1 className="text-2xl font-bold">{t('verifyEmailTitle')}</h1>
                        <p className="text-muted-foreground text-sm mt-2">
                            {t('verifyEmailSent')}
                        </p>
                    </div>
                    <Button variant="outline" onClick={() => router.replace('/login')}>
                        {t('loginLink')}
                    </Button>
                </>
            )}

            {state === 'verifying' && (
                <>
                    <h1 className="text-2xl font-bold">{t('verifyEmailTitle')}</h1>
                    <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                        {t('verifyingEmail')}
                    </div>
                </>
            )}

            {state === 'success' && (
                <>
                    <div>
                        <h1 className="text-2xl font-bold">{t('verifyEmailSuccess')}</h1>
                        <p className="text-muted-foreground text-sm mt-2">
                            {t('redirectingToLogin')}
                        </p>
                    </div>
                </>
            )}

            {state === 'error' && (
                <>
                    <div>
                        <h1 className="text-2xl font-bold">{t('verifyEmailFailedTitle')}</h1>
                        <p className="text-sm text-destructive mt-2">
                            {errorMsg || t('verifyEmailFailed')}
                        </p>
                    </div>
                    <Button variant="outline" onClick={() => router.replace('/login')}>
                        {t('loginLink')}
                    </Button>
                </>
            )}
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={null}>
            <VerifyEmailInner />
        </Suspense>
    );
}