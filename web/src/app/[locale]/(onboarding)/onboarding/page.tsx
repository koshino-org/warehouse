// src/app/[locale]/(dashboard)/onboarding/page.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { tenantsApi } from '@/lib/api/tenants';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useRouter } from '@/i18n/navigation';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

const schema = z.object({
    name: z.string().min(2).max(120),
    slug: z
        .string()
        .regex(/^[a-z0-9-]*$/, 'slug must be lowercase letters, digits, dashes')
        .optional()
        .or(z.literal('')),
});
type FormValues = z.infer<typeof schema>;

export default function OnboardingPage() {
    const t = useTranslations('onboarding');
    const translate = useErrorTranslator();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { setTenants, setActiveTenant, setAccessToken } = useAuthStore();
    const [submitting, setSubmitting] = useState(false);

    const form = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { name: '', slug: '' },
    });

    async function onSubmit(values: FormValues) {
        setSubmitting(true);
        try {
            const created = await tenantsApi.create({
                name: values.name,
                slug: values.slug || undefined,
            });

            // refresh tenants list
            const tenants = await tenantsApi.listMine();
            setTenants(tenants);

            // switch to new tenant
            const { accessToken, tenant } = await tenantsApi.switch(created.tenantId);
            setAccessToken(accessToken);
            setActiveTenant({ id: tenant.id, role: tenant.role });
            queryClient.clear();

            toast.success(`Organization "${created.name}" created`);
            router.replace('/dashboard');
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-content-center rounded-lg bg-primary/10 text-primary">
                        <Building2 className="h-6 w-6" />
                    </div>
                    <CardTitle>{t('title')}</CardTitle>
                    <CardDescription>{t('subtitle')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">{t('name')}</Label>
                            <Input id="name" {...form.register('name')} autoFocus />
                            {form.formState.errors.name && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.name.message}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">{t('slug')}</Label>
                            <Input id="slug" dir="ltr" {...form.register('slug')} />
                            <p className="text-xs text-muted-foreground">{t('slugHint')}</p>
                            {form.formState.errors.slug && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.slug.message}
                                </p>
                            )}
                        </div>
                        <Button type="submit" className="w-full" disabled={submitting}>
                            {submitting ? t('creating') : t('create')}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}