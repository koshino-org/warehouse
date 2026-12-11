// src/lib/stores/auth-store.ts
import { create } from 'zustand';
import type { UserDto, TenantSummary } from '@/types/auth';

const ACTIVE_TENANT_KEY = 'koshino.activeTenantId';

interface AuthState {
    user: UserDto | null;
    accessToken: string | null;
    activeTenant: { id: string; role: string } | null;
    tenants: TenantSummary[];
    isBootstrapped: boolean;

    setAuth: (user: UserDto, accessToken: string) => void;
    setUser: (user: UserDto | null) => void;
    setAccessToken: (token: string) => void;
    setTenants: (tenants: TenantSummary[]) => void;
    setActiveTenant: (tenant: { id: string; role: string } | null) => void;
    clear: () => void;
    setBootstrapped: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    accessToken: null,
    activeTenant: null,
    tenants: [],
    isBootstrapped: false,

    setAuth: (user, accessToken) => set({ user, accessToken }),
    setUser: (user) => set({ user }),
    setAccessToken: (accessToken) => set({ accessToken }),
    setTenants: (tenants) => set({ tenants }),
    setActiveTenant: (activeTenant) => {
        if (typeof window !== 'undefined') {
            if (activeTenant) {
                localStorage.setItem(ACTIVE_TENANT_KEY, activeTenant.id);
            } else {
                localStorage.removeItem(ACTIVE_TENANT_KEY);
            }
        }
        set({ activeTenant });
    },
    clear: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(ACTIVE_TENANT_KEY);
        }
        set({
            user: null,
            accessToken: null,
            activeTenant: null,
            tenants: [],
        });
    },
    setBootstrapped: () => set({ isBootstrapped: true }),
}));

export function getPersistedActiveTenantId(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACTIVE_TENANT_KEY);
}