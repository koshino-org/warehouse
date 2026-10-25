// src/components/auth-guard.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
    useAuthStore,
    getPersistedActiveTenantId,
} from '@/lib/stores/auth-store';
import { tenantsApi } from '@/lib/api/tenants';
import { extractError } from '@/lib/errors';
import { useErrorTranslator } from '@/lib/hooks/use-error-translator';

interface AuthGuardProps {
    children: React.ReactNode;
    requireTenant?: boolean;
}

export function AuthGuard({ children, requireTenant = true }: AuthGuardProps) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const isBootstrapped = useAuthStore((s) => s.isBootstrapped);
    const tenants = useAuthStore((s) => s.tenants);
    const activeTenant = useAuthStore((s) => s.activeTenant);
    const setAccessToken = useAuthStore((s) => s.setAccessToken);
    const setActiveTenant = useAuthStore((s) => s.setActiveTenant);
    const translate = useErrorTranslator();

    const [ready, setReady] = useState(false);
    const [switching, setSwitching] = useState(false);

    useEffect(() => {
        if (!isBootstrapped) return;

        if (!requireTenant) {
            setReady(true);
            return;
        }

        // No tenants → onboarding
        if (tenants.length === 0) {
            router.replace('/onboarding');
            return;
        }

        // Already have active tenant → ready
        if (activeTenant) {
            setReady(true);
            return;
        }

        // Has tenants but no active — switch automatically
        if (switching) return;

        setSwitching(true);
        const persisted = getPersistedActiveTenantId();
        const target = tenants.find((t) => t.tenantId === persisted) ?? tenants[0];

        tenantsApi
            .switch(target.tenantId)
            .then(({ accessToken, tenant }) => {
                setAccessToken(accessToken);
                setActiveTenant({ id: tenant.id, role: tenant.role });
                queryClient.clear();
            })
            .catch((err) => {
                toast.error(translate(err));
                router.replace('/login');
            })
            .finally(() => setSwitching(false));
    }, [
        isBootstrapped,
        tenants,
        activeTenant,
        requireTenant,
        switching,
        router,
        queryClient,
        setAccessToken,
        setActiveTenant,
    ]);

    if (!ready) {
        return (
            <div className="flex min-h-screen items-center justify-center flex-col gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }

    return <>{children}</>;
}