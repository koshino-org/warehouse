// src/lib/api/tenants.ts
import { InvitationItem, MemberItem } from '@/types/tenant';
import { api } from './client';
import type { TenantSummary, SwitchTenantResponse } from '@/types/auth';

export const tenantsApi = {
    listMine: () => api.get<TenantSummary[]>('/tenants/me').then((r) => r.data),

    create: (payload: { name: string; slug?: string }) =>
        api
            .post<{ tenantId: string; name: string; slug: string; role: string }>(
                '/tenants',
                payload,
            )
            .then((r) => r.data),

    switch: (tenantId: string) =>
        api
            .post<SwitchTenantResponse>('/tenants/switch', { tenantId })
            .then((r) => r.data),

    members: (page = 1, limit = 20) =>
        api
            .get<MemberItem[]>('/tenants/members', { params: { page, limit } })
            .then((r) => ({
                items: r.data,
                meta: (r as unknown as {
                    meta: { page: number; limit: number; total: number; totalPages: number };
                }).meta,
            })),

    invite: (email: string, role: string) =>
        api
            .post<{ invitationId: string; email: string; role: string; expiresAt: string }>(
                '/tenants/members/invite',
                { email, role },
            )
            .then((r) => r.data),

    updateMemberRole: (userId: string, role: string) =>
        api.patch(`/tenants/members/${userId}/role`, { role }).then((r) => r.data),

    removeMember: (userId: string) =>
        api.delete(`/tenants/members/${userId}`).then((r) => r.data),

    invitations: () =>
        api.get<InvitationItem[]>('/tenants/invitations').then((r) => r.data),

    revokeInvitation: (id: string) =>
        api.delete(`/tenants/invitations/${id}`).then((r) => r.data),

    acceptInvitation: (token: string) =>
        api
            .post<{ tenantId: string; tenantName: string; role: string }>(
                '/tenants/invitations/accept',
                { token },
            )
            .then((r) => r.data),
};