// src/app/[locale]/(auth)/register/page.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/lib/api/auth';
import { OAuthButtons } from '@/components/auth/oauth-buttons';
import { Link, useRouter } from '@/i18n/navigation';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

export default function RegisterPage() {
    const t = useTranslations('auth');
    const tv = useTranslations('validation');
    const translate = useErrorTranslator();
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);

    const schema = z
        .object({
            fullName: z.string().min(2, tv('minLength', { min: 2 })).max(120).optional(),
            email: z.string().email(tv('email')),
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
        defaultValues: { fullName: '', email: '', password: '', confirm: '' },
    });

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            await authApi.register({
                email: values.email,
                password: values.password,
                fullName: values.fullName || undefined,
            });
            toast.success(t('verifyEmailSent'));
            router.push('/verify-email?sent=1');
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">{t('registerTitle')}</h1>
                <p className="text-muted-foreground text-sm mt-2">
                    {t('registerSubtitle')}
                </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="fullName">{t('fullName')}</Label>
                    <Input id="fullName" {...form.register('fullName')} />
                    {form.formState.errors.fullName && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.fullName.message}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">{t('email')}</Label>
                    <Input id="email" type="email" dir="ltr" {...form.register('email')} />
                    {form.formState.errors.email && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.email.message}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">{t('password')}</Label>
                    <Input
                        id="password"
                        type="password"
                        dir="ltr"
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
                        {...form.register('confirm')}
                    />
                    {form.formState.errors.confirm && (
                        <p className="text-sm text-destructive">
                            {form.formState.errors.confirm.message}
                        </p>
                    )}
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? t('registering') : t('register')}
                </Button>
            </form>

            <OAuthButtons />

            <p className="text-sm text-muted-foreground text-center">
                {t('haveAccount')}{' '}
                <Link href="/login" className="text-primary hover:underline font-medium">
                    {t('loginLink')}
                </Link>
            </p>
        </div>
    );
}