// src/components/dashboard/tenant-switcher.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, ChevronsUpDown, Building2, Plus } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuGroup
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/stores/auth-store';
import { tenantsApi } from '@/lib/api/tenants';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

export function TenantSwitcher() {
    const t = useTranslations('tenantSwitcher');
    const tRoles = useTranslations('settings.members.roles');
    const translate = useErrorTranslator();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { tenants, activeTenant, setAccessToken, setActiveTenant } = useAuthStore();
    const [busy, setBusy] = useState(false);

    const active = tenants.find((x) => x.tenantId === activeTenant?.id);

    async function handleSwitch(tenantId: string) {
        if (tenantId === activeTenant?.id) return;
        setBusy(true);
        try {
            const { accessToken, tenant } = await tenantsApi.switch(tenantId);
            setAccessToken(accessToken);
            setActiveTenant({ id: tenant.id, role: tenant.role });
            queryClient.clear(); // پاک‌سازی کش برای جلوگیری از نشت داده بین tenant
            router.refresh();
        } catch (err) {
            toast.error(translate(err));
        } finally {
            setBusy(false);
        }
    }

    if (!active) {
        return (
            <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/onboarding')}
                className="gap-2"
            >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">{t('createNew')}</span>
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="outline" size="sm" disabled={busy} className="gap-2" />
                }
            >
                <Building2 className="h-4 w-4" />
                <span className="max-w-[140px] truncate">{active.name}</span>
                <ChevronsUpDown className="h-3.5 w-3.5 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
                {/* ✅ Label و آیتم‌های مربوط به آن باید داخل Group باشند */}
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{t('label')}</DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {tenants.map((tn) => (
                        <DropdownMenuItem
                            key={tn.tenantId}
                            onClick={() => handleSwitch(tn.tenantId)}
                            className={cn(
                                'flex items-center justify-between gap-2',
                                tn.tenantId === activeTenant?.id && 'font-medium',
                            )}
                        >
                            <div className="flex flex-col min-w-0">
                                <span className="truncate">{tn.name}</span>
                                <span className="text-xs text-muted-foreground"> {tRoles(tn.role as 'OPERATOR')}</span>
                            </div>
                            {tn.tenantId === activeTenant?.id && <Check className="h-4 w-4" />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => router.push('/onboarding')}>
                    <Plus className="h-4 w-4 me-2" />
                    {t('createNew')}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}