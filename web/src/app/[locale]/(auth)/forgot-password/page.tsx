// src/app/[locale]/(auth)/forgot-password/page.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authApi } from '@/lib/api/auth';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { Link } from '@/i18n/navigation';
import { extractError } from '@/lib/errors';


export default function ForgotPasswordPage() {
    const t = useTranslations('auth');
    const tv = useTranslations('validation');
    const translate = useErrorTranslator();
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    const schema = z.object({
        email: z.string().email(tv('email')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { email: '' },
    });

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            await authApi.forgotPassword(values.email);
            setSent(true);
        } catch (err) {
            // به دلایل امنیتی، همیشه success برمی‌گردانیم — ولی برای خطای شبکه، نمایش دهیم
            const { code } = extractError(err);
            if (code === 'RATE_LIMITED') {
                toast.error(translate(err));
            } else {
                setSent(true);
            }
        } finally {
            setSubmitting(false);
        }
    }

    if (sent) {
        return (
            <div className="space-y-6 text-center">
                <div className="mx-auto grid h-14 w-14 place-content-center rounded-full bg-green-500/10 text-green-600">
                    <MailCheck className="h-7 w-7" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">{t('checkEmail')}</h1>
                    <p className="text-muted-foreground text-sm mt-2">
                        {t('forgotSentHint')}
                    </p>
                </div>
                <Link href="/login" className="text-primary hover:underline text-sm">
                    {t('loginLink')}
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">{t('forgotTitle')}</h1>
                <p className="text-muted-foreground text-sm mt-2">{t('forgotSubtitle')}</p>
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

                <Button type="submit" className="w-full" disabled={submitting}>
                    {submitting ? t('sending') : t('sendResetLink')}
                </Button>
            </form>

            <p className="text-sm text-muted-foreground text-center">
                <Link href="/login" className="text-primary hover:underline font-medium">
                    {t('loginLink')}
                </Link>
            </p>
        </div>
    );
}
