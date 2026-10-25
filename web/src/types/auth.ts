// src/types/auth.ts
export interface UserDto {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl?: string | null;
}

export interface LoginResponse {
    accessToken: string;
    user: UserDto;
}

export interface TenantSummary {
    tenantId: string;
    name: string;
    slug: string;
    status: string;
    role: string;
}

export interface SwitchTenantResponse {
    accessToken: string;
    tenant: { id: string; name: string; slug: string; role: string };
}