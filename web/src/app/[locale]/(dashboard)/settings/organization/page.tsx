// src/app/[locale]/(dashboard)/settings/organization/page.tsx
'use client';

import { useTranslations } from 'next-intl';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/stores/auth-store';

type TenantStatus = 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'CANCELED';
type MembershipRole = 'OWNER' | 'ADMIN' | 'MANAGER' | 'OPERATOR' | 'VIEWER';

const STATUS_VARIANT: Record<
    TenantStatus,
    'default' | 'secondary' | 'destructive' | 'outline'
> = {
    ACTIVE: 'default',
    TRIAL: 'secondary',
    SUSPENDED: 'destructive',
    CANCELED: 'outline',
};

export default function OrganizationSettingsPage() {
    const t = useTranslations('settings.organization');
    const tMembers = useTranslations('settings.members.roles');
    const tenants = useAuthStore((s) => s.tenants);
    const activeTenant = useAuthStore((s) => s.activeTenant);

    const active = tenants.find((tn) => tn.tenantId === activeTenant?.id);
    if (!active) return null;

    const statusKey = active.status as TenantStatus;
    const roleKey = active.role as MembershipRole;

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('title')}</CardTitle>
                <CardDescription>{t('description')}</CardDescription>
            </CardHeader>
            <CardContent>
                <dl className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <dt className="text-sm text-muted-foreground">{t('name')}</dt>
                        <dd className="font-medium mt-1">{active.name}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">{t('slug')}</dt>
                        <dd className="font-mono text-sm mt-1">{active.slug}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">{t('status')}</dt>
                        <dd className="mt-1">
                            <Badge variant={STATUS_VARIANT[statusKey] ?? 'secondary'}>
                                {t(`statuses.${statusKey}`)}   {/* ← ترجمه */}
                            </Badge>
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">{t('role')}</dt>
                        <dd className="mt-1">
                            <Badge variant="secondary">{tMembers(roleKey)}</Badge>
                        </dd>
                    </div>
                </dl>
            </CardContent>
        </Card>
    );
}