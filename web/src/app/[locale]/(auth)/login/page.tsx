// src/app/[locale]/(auth)/login/page.tsx
'use client';

import { Suspense, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/lib/api/auth';
import { tenantsApi } from '@/lib/api/tenants';
import {
    useAuthStore,
    getPersistedActiveTenantId,
} from '@/lib/stores/auth-store';
import { OAuthButtons } from '@/components/auth/oauth-buttons';
import { Link, useRouter } from '@/i18n/navigation';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

function LoginForm() {
    const t = useTranslations('auth');
    const tv = useTranslations('validation');
    const translate = useErrorTranslator();
    const router = useRouter();
    const searchParams = useSearchParams();
    const queryClient = useQueryClient();

    const { setAuth, setAccessToken, setTenants, setActiveTenant } = useAuthStore();
    const [submitting, setSubmitting] = useState(false);

    const schema = z.object({
        email: z.string().email(tv('email')),
        password: z.string().min(1, tv('required')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { email: '', password: '' },
    });

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            const { accessToken, user } = await authApi.login(values);
            setAuth(user, accessToken);

            const tenants = await tenantsApi.listMine();
            setTenants(tenants);

            if (tenants.length > 0) {
                const persisted = getPersistedActiveTenantId();
                const target =
                    tenants.find((tn) => tn.tenantId === persisted) ?? tenants[0];
                try {
                    const { accessToken: scoped, tenant } = await tenantsApi.switch(
                        target.tenantId,
                    );
                    setAccessToken(scoped);
                    setActiveTenant({ id: tenant.id, role: tenant.role });
                    queryClient.clear();
                } catch {
                    // AuthGuard به‌عنوان fallback تلاش می‌کند
                }
            }

            const redirect = searchParams.get('redirect') ?? '/dashboard';
            router.replace(redirect);
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">{t('loginTitle')}</h1>
                <p className="text-muted-foreground text-sm mt-2">{t('loginSubtitle')}</p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">{t('email')}</Label>
                    <Input
                        id="email"
                        type="email"
                        dir="ltr"
                        autoComplete="email"
                        {...form.register('email')}
                    />
                    {form.formState.errors.email && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.email.message}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">{t('password')}</Label>
                        <Link
                            href="/forgot-password"
                            className="text-xs text-primary hover:underline"
                        >
                            {t('forgotPassword')}
                        </Link>
                    </div>
                    <Input
                        id="password"
                        type="password"
                        dir="ltr"
                        autoComplete="current-password"
                        {...form.register('password')}
                    />
                    {form.formState.errors.password && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.password.message}
                        </p>
                    )}
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? t('loggingIn') : t('login')}
                </Button>
            </form>

            <OAuthButtons />

            <p className="text-sm text-muted-foreground text-center">
                {t('noAccount')}{' '}
                <Link href="/register" className="text-primary hover:underline font-medium">
                    {t('registerLink')}
                </Link>
            </p>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="flex justify-center py-12">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                </div>
            }
        >
            <LoginForm />
        </Suspense>
    );
}