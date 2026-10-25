// src/app/[locale]/(dashboard)/settings/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { useRouter } from '@/i18n/navigation';

export default function ProfileSettingsPage() {
    const t = useTranslations('settings.profile');
    const translate = useErrorTranslator();
    const router = useRouter();
    const queryClient = useQueryClient();

    const user = useAuthStore((s) => s.user);
    const setUser = useAuthStore((s) => s.setUser);   // ← setUser جدا
    const clear = useAuthStore((s) => s.clear);

    const [submitting, setSubmitting] = useState(false);
    const [ready, setReady] = useState(false);

    const schema = z.object({
        fullName: z.string().min(2).max(120).optional().or(z.literal('')),
        avatarUrl: z.string().url().optional().or(z.literal('')),
    });
    type FormValues = z.infer<typeof schema>;

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            fullName: '',
            avatarUrl: '',
        },
    });

    // ✅ reset فرم وقتی user لود شد
    useEffect(() => {
        if (user) {
            form.reset({
                fullName: user.fullName ?? '',
                avatarUrl: user.avatarUrl ?? '',
            });
            setReady(true);
        }
    }, [user, form]);

    async function onSubmit(values: FormValues) {
        if (!user) {
            toast.error('User not loaded');
            return;
        }
        setSubmitting(true);
        try {
            await authApi.updateProfile({
                fullName: values.fullName || null,
                ...(values.avatarUrl && { avatarUrl: values.avatarUrl }),
            });

            // ✅ فقط user را آپدیت کنید (نه accessToken)
            setUser({
                ...user,
                fullName: values.fullName || null,
                avatarUrl: values.avatarUrl || null,
            });

            queryClient.invalidateQueries();
            toast.success(t('updated'));
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleLogout() {
        try {
            await authApi.logout();
        } catch {
            // ignore
        }
        clear();
        queryClient.clear();
        router.replace('/login');
    }

    if (!user || !ready) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('title')}</CardTitle>
                    <CardDescription>{t('description')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-md">
                        <div className="space-y-2">
                            <Label htmlFor="email">{t('email')}</Label>
                            <Input id="email" value={user.email} disabled dir="ltr" />
                            <p className="text-xs text-muted-foreground">{t('emailHint')}</p>
                        </div>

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
                            <Label htmlFor="avatarUrl">{t('avatarUrl')}</Label>
                            <Input id="avatarUrl" dir="ltr" {...form.register('avatarUrl')} />
                            {form.formState.errors.avatarUrl && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.avatarUrl.message}
                                </p>
                            )}
                        </div>

                        <Button type="submit" disabled={submitting}>
                            {submitting ? t('saving') : t('save')}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t('logoutSection.title')}</CardTitle>
                    <CardDescription>{t('logoutSection.description')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <ConfirmDialog
                        trigger={
                            <Button variant="destructive">
                                <LogOut className="h-4 w-4 me-2" />
                                {t('logoutSection.button')}
                            </Button>
                        }
                        title={t('logoutSection.confirmTitle')}
                        description={t('logoutSection.confirmDescription')}
                        confirmText={t('logoutSection.confirm')}
                        destructive
                        onConfirm={handleLogout}
                    />
                </CardContent>
            </Card>
        </div>
    );
}