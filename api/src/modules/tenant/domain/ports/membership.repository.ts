// src/modules/tenant/domain/ports/membership.repository.ts
import type { Membership, MembershipRole } from '../../../../generated/prisma/client.js';

export interface CreateMembershipInput {
    userId: string;
    tenantId: string;
    role: MembershipRole;
}

export interface MembershipWithTenant {
    membership: Membership;
    tenant: { id: string; name: string; slug: string; status: string };
}

export interface MembershipRepositoryPort {
    /** cross-tenant: تمام عضویت‌های یک کاربر در همه‌ی سازمان‌ها */
    findAllByUser(userId: string): Promise<MembershipWithTenant[]>;
    /** بررسی عضویت در یک سازمان خاص */
    findOne(userId: string, tenantId: string): Promise<Membership | null>;
    /** لیست اعضای یک سازمان (tenant-scoped دستی) */
    findByTenant(tenantId: string, params?: { skip?: number; take?: number }): Promise<{
        items: (Membership & { user: { id: string; email: string; fullName: string | null } })[];
        total: number;
    }>;
    create(input: CreateMembershipInput): Promise<Membership>;
    updateRole(id: string, role: MembershipRole): Promise<Membership>;
    delete(id: string): Promise<void>;
    countOwners(tenantId: string): Promise<number>;
}

export const MEMBERSHIP_REPOSITORY = Symbol('MEMBERSHIP_REPOSITORY');