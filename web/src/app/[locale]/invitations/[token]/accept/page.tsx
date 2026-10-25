// src/app/[locale]/invitations/[token]/accept/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Building2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { tenantsApi } from '@/lib/api/tenants';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useRouter } from '@/i18n/navigation';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

type State = 'loading' | 'ready' | 'accepting' | 'success' | 'error';

export default function AcceptInvitationPage() {
    const t = useTranslations('acceptInvitation');
    const translate = useErrorTranslator();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { accessToken, setTenants, setAccessToken, setActiveTenant } =
        useAuthStore();

    const params = useParams<{ token: string }>();
    const token = params.token;

    const [state, setState] = useState<State>('loading');
    const [errorMsg, setErrorMsg] = useState<string>('');

    useEffect(() => {
        if (!token) {
            setState('error');
            setErrorMsg(t('invalid'));
            return;
        }
        if (!accessToken) {
            // کاربر لاگین نیست → به login با return URL
            const returnTo = `/invitations/${token}/accept`;
            router.replace(`/login?redirect=${encodeURIComponent(returnTo)}`);
            return;
        }
        setState('ready');
    }, [token, accessToken, router, t]);

    async function handleAccept() {
        if (!token) return;
        setState('accepting');
        try {
            const result = await tenantsApi.acceptInvitation(token);

            const tenants = await tenantsApi.listMine();
            setTenants(tenants);

            const { accessToken: scoped, tenant } = await tenantsApi.switch(
                result.tenantId,
            );
            setAccessToken(scoped);
            setActiveTenant({ id: tenant.id, role: tenant.role });
            queryClient.clear();

            setState('success');
            toast.success(t('success'));
            setTimeout(() => router.replace('/dashboard'), 1200);
        } catch (err) {
            setState('error');
            setErrorMsg(translate(err));
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-content-center rounded-lg bg-primary/10 text-primary">
                        {state === 'success' ? (
                            <CheckCircle2 className="h-6 w-6 text-green-500" />
                        ) : state === 'error' ? (
                            <XCircle className="h-6 w-6 text-destructive" />
                        ) : (
                            <Building2 className="h-6 w-6" />
                        )}
                    </div>
                    <CardTitle>{t('title')}</CardTitle>
                    {state === 'ready' && (
                        <CardDescription>{t('description', { name: '—' })}</CardDescription>
                    )}
                </CardHeader>
                <CardContent className="space-y-4">
                    {state === 'loading' && (
                        <div className="flex justify-center py-4">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                        </div>
                    )}

                    {state === 'ready' && (
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => router.replace('/dashboard')}
                            >
                                {t('decline')}
                            </Button>
                            <Button className="flex-1" onClick={handleAccept}>
                                {t('accept')}
                            </Button>
                        </div>
                    )}

                    {state === 'accepting' && (
                        <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                            {t('accepting')}
                        </div>
                    )}

                    {state === 'success' && (
                        <p className="text-center text-sm text-green-600">{t('success')}</p>
                    )}

                    {state === 'error' && (
                        <div className="text-center space-y-3">
                            <p className="text-sm text-destructive">{errorMsg}</p>
                            <Button
                                variant="outline"
                                onClick={() => router.replace('/dashboard')}
                            >
                                {t('decline')}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}