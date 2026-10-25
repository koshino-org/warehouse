// src/components/auth-bootstrap.tsx
'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { authApi } from '@/lib/api/auth';
import { tenantsApi } from '@/lib/api/tenants';
import {
    getPersistedActiveTenantId,
    useAuthStore,
} from '@/lib/stores/auth-store';

const PUBLIC_PATHS = [
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/auth/callback',
    '/invitations',
];

const GUEST_ONLY_PATHS = ['/login', '/register', '/forgot-password'];

export function AuthBootstrap({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const isBootstrapped = useAuthStore((s) => s.isBootstrapped);

    useEffect(() => {
        if (isBootstrapped) return;
        let cancelled = false;

        async function bootstrap() {
            const {
                setBootstrapped,
                setAccessToken,
                setUser,
                setTenants,
                setActiveTenant,
                clear,
            } = useAuthStore.getState();

            try {
                // ۱) Refresh token
                const { accessToken } = await authApi.refresh();
                if (cancelled) return;
                setAccessToken(accessToken);

                // ۲) Load full user
                try {
                    const me = await authApi.me();
                    if (cancelled) return;
                    setUser({
                        id: me.id,
                        email: me.email,
                        fullName: me.fullName,
                        avatarUrl: me.avatarUrl,
                    });
                } catch {
                    // اگر me() شکست خورد، لاگ کنیم
                    console.warn('[Bootstrap] /auth/me failed — user may appear empty');
                }

                // ۳) Load tenants
                const tenants = await tenantsApi.listMine();
                if (cancelled) return;
                setTenants(tenants);

                // ۴) Auto-switch
                if (tenants.length > 0) {
                    const persisted = getPersistedActiveTenantId();
                    const target =
                        tenants.find((tn) => tn.tenantId === persisted) ?? tenants[0];
                    try {
                        const { accessToken: scoped, tenant } = await tenantsApi.switch(
                            target.tenantId,
                        );
                        if (cancelled) return;
                        setAccessToken(scoped);
                        setActiveTenant({ id: tenant.id, role: tenant.role });
                    } catch (err) {
                        console.error('[Bootstrap] switch failed', err);
                    }
                }

                // ۵) Redirect away from guest pages
                if (GUEST_ONLY_PATHS.some((p) => pathname.startsWith(p))) {
                    router.replace('/dashboard');
                }
            } catch {
                if (cancelled) return;
                clear();
                if (!PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
                    router.replace('/login');
                }
            } finally {
                if (!cancelled) setBootstrapped();
            }
        }

        void bootstrap();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!isBootstrapped) {
        return (
            <div className="flex min-h-screen items-center justify-center flex-col gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }

    return <>{children}</>;
}