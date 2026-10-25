// src/app/[locale]/(dashboard)/settings/members/page.tsx
'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Users, Trash2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { InviteDialog } from './invite-dialog';
import { tenantsApi } from '@/lib/api/tenants';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';
import { formatDate } from '@/lib/utils/format';
import { useLocale } from 'next-intl';
import type { MemberItem } from '@/types/tenant';

const ASSIGNABLE_ROLES = ['ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER'] as const;

export default function MembersSettingsPage() {
    const t = useTranslations('settings.members');
    const translate = useErrorTranslator();
    const locale = useLocale();
    const queryClient = useQueryClient();
    const user = useAuthStore((s) => s.user);
    const activeTenant = useAuthStore((s) => s.activeTenant);

    const [inviteOpen, setInviteOpen] = useState(false);

    const query = useQuery({
        queryKey: ['members'],
        queryFn: () => tenantsApi.members(),
    });

    const updateRole = useMutation({
        mutationFn: ({ userId, role }: { userId: string; role: string }) =>
            tenantsApi.updateMemberRole(userId, role),
        onSuccess: () => {
            toast.success(t('toast.roleUpdated'));
            queryClient.invalidateQueries({ queryKey: ['members'] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    const removeMember = useMutation({
        mutationFn: (userId: string) => tenantsApi.removeMember(userId),
        onSuccess: () => {
            toast.success(t('toast.memberRemoved'));
            queryClient.invalidateQueries({ queryKey: ['members'] });
        },
        onError: (err) => toast.error(translate(err)),
    });

    const canManage = activeTenant?.role === 'OWNER' || activeTenant?.role === 'ADMIN';
    const members = query.data?.items ?? [];

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 gap-4">
                <div>
                    <CardTitle>{t('title')}</CardTitle>
                    <CardDescription>{t('description')}</CardDescription>
                </div>
                {canManage && (
                    <Button size="sm" onClick={() => setInviteOpen(true)}>
                        <UserPlus className="h-4 w-4 me-2" />
                        {t('inviteButton')}
                    </Button>
                )}
            </CardHeader>
            <CardContent>
                {members.length === 0 ? (
                    <EmptyState icon={Users} title={t('empty')} />
                ) : (
                    <div className="rounded-lg border overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.name')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.email')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.role')}
                                    </th>
                                    <th className="h-10 px-4 text-start font-medium text-muted-foreground">
                                        {t('columns.joinedAt')}
                                    </th>
                                    <th className="h-10 px-4 w-[100px]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map((m: MemberItem) => {
                                    const isSelf = m.userId === user?.id;
                                    const isOwner = m.role === 'OWNER';
                                    const editable = canManage && !isSelf && !isOwner;
                                    return (
                                        <tr key={m.id} className="border-t hover:bg-muted/30">
                                            <td className="px-4 py-3">
                                                <div className="font-medium">
                                                    {m.fullName ?? '—'}{' '}
                                                    {isSelf && (
                                                        <Badge variant="outline" className="ms-1 text-xs">
                                                            {t('you')}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs" dir="ltr">
                                                {m.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                {editable ? (
                                                    <select
                                                        className="h-8 rounded-md border border-input bg-background px-2 text-sm"
                                                        value={m.role}
                                                        onChange={(e) =>
                                                            updateRole.mutate({
                                                                userId: m.userId,
                                                                role: e.target.value,
                                                            })
                                                        }
                                                        disabled={updateRole.isPending}
                                                    >
                                                        {ASSIGNABLE_ROLES.map((r) => (
                                                            <option key={r} value={r}>
                                                                {t(`roles.${r}`)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <Badge variant={isOwner ? 'default' : 'secondary'}>
                                                        {t(`roles.${m.role}`)}
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground text-sm">
                                                {formatDate(m.joinedAt, locale)}
                                            </td>
                                            <td className="px-4 py-3">
                                                {editable && (
                                                    <div className="flex justify-end">
                                                        <ConfirmDialog
                                                            trigger={
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="text-destructive"
                                                                    aria-label={t('remove')}
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            }
                                                            title={t('confirmRemove.title')}
                                                            description={t('confirmRemove.description', {
                                                                name: m.fullName ?? m.email,
                                                            })}
                                                            confirmText={t('confirmRemove.confirm')}
                                                            destructive
                                                            onConfirm={async () => {
                                                                await removeMember.mutateAsync(m.userId);
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>

            <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />
        </Card>
    );
}