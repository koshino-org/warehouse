// src/app/[locale]/(dashboard)/settings/invitations/page.tsx
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Mail, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { tenantsApi } from '@/lib/api/tenants';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { formatDate } from '@/lib/utils/format';
import { useAuthStore } from '@/lib/stores/auth-store';

export default function InvitationsSettingsPage() {
    const t = useTranslations('settings.invitations');
    const tRoles = useTranslations('settings.members.roles');
    const translate = useErrorTranslator();
    const locale = useLocale();
    const queryClient = useQueryClient();
    const activeTenant = useAuthStore((s) => s.activeTenant);

    const canManage = activeTenant?.role === 'OWNER' || activeTenant?.role === 'ADMIN';

    const query = useQuery({
        queryKey: ['invitations'],
        queryFn: () => tenantsApi.invitations(),
        enabled: canManage,
    });

    const revokeMutation = useMutation({
        mutationFn: (id: string) => tenantsApi.revokeInvitation(id),
        onSuccess: () => {
            toast.success(t('toast.revoked'));
            queryClient.invalidateQueries({ queryKey: ['invitations'] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    if (!canManage) {
        return (
            <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                    —
                </CardContent>
            </Card>
        );
    }

    const invitations = query.data ?? [];

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('title')}</CardTitle>
                <CardDescription>{t('description')}</CardDescription>
            </CardHeader>
            <CardContent>
                {invitations.length === 0 ? (
                    <EmptyState icon={Mail} title={t('empty')} />
                ) : (
                    <div className="rounded-lg border overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.email')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.role')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.expiresAt')}
                                    </th>
                                    <th className="h-10 px-4 w-[80px]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {invitations.map((inv) => (
                                    <tr key={inv.id} className="border-t hover:bg-muted/30">
                                        <td className="px-4 py-3 font-mono text-sm">
                                            {inv.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge variant="secondary">
                                                {tRoles(inv.role as 'OPERATOR')}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground text-sm">
                                            {formatDate(inv.expiresAt, locale)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end">
                                                <ConfirmDialog
                                                    trigger={
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive"
                                                            aria-label={t('revoke')}
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    }
                                                    title={t('confirmRevoke.title')}
                                                    description={t('confirmRevoke.description', {
                                                        email: inv.email,
                                                    })}
                                                    confirmText={t('confirmRevoke.confirm')}
                                                    destructive
                                                    onConfirm={async () => {
                                                        await revokeMutation.mutateAsync(inv.id);
                                                    }}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}