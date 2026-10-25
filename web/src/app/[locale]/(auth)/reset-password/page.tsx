// src/app/[locale]/(auth)/reset-password/page.tsx
'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/lib/api/auth';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { useRouter } from '@/i18n/navigation';

function ResetPasswordInner() {
    const t = useTranslations('auth');
    const tv = useTranslations('validation');
    const translate = useErrorTranslator();
    const router = useRouter();
    const params = useSearchParams();
    const token = params.get('token');

    const [submitting, setSubmitting] = useState(false);

    const schema = z
        .object({
            password: z
                .string()
                .min(8, tv('passwordMin'))
                .regex(/[A-Z]/, tv('passwordUpper'))
                .regex(/[a-z]/, tv('passwordLower'))
                .regex(/[0-9]/, tv('passwordDigit')),
            confirm: z.string(),
        })
        .refine((d) => d.password === d.confirm, {
            message: tv('passwordMatch'),
            path: ['confirm'],
        });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { password: '', confirm: '' },
    });

    if (!token) {
        return (
            <div className="space-y-4 text-center">
                <h1 className="text-2xl font-bold">{t('verifyEmailFailed')}</h1>
                <Button variant="outline" onClick={() => router.replace('/login')}>
                    {t('loginLink')}
                </Button>
            </div>
        );
    }

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            await authApi.resetPassword(token!, values.password);
            toast.success(t('passwordResetSuccess'));
            router.replace('/login');
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">{t('resetPasswordTitle')}</h1>
                <p className="text-muted-foreground text-sm mt-2">{t('newPasswordHint')}</p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="password">{t('newPassword')}</Label>
                    <Input
                        id="password"
                        type="password"
                        dir="ltr"
                        autoComplete="new-password"
                        {...form.register('password')}
                    />
                    {form.formState.errors.password && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.password.message}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="confirm">{t('confirmPassword')}</Label>
                    <Input
                        id="confirm"
                        type="password"
                        dir="ltr"
                        autoComplete="new-password"
                        {...form.register('confirm')}
                    />
                    {form.formState.errors.confirm && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.confirm.message}
                        </p>
                    )}
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? t('resettingPassword') : t('resetPassword')}
                </Button>
            </form>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordInner />
        </Suspense>
    );
}