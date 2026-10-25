// src/modules/tenant/domain/ports/invitation.repository.ts
import type { Invitation, InvitationStatus, MembershipRole } from '../../../../generated/prisma/client.js';

export interface CreateInvitationInput {
    tenantId: string;
    email: string;
    role: MembershipRole;
    tokenHash: string;
    invitedById: string;
    expiresAt: Date;
}

export interface InvitationRepositoryPort {
    create(input: CreateInvitationInput): Promise<Invitation>;
    findByTokenHash(hash: string): Promise<Invitation | null>;
    findPendingByTenantAndEmail(tenantId: string, email: string): Promise<Invitation | null>;
    updateStatus(id: string, status: InvitationStatus, acceptedAt?: Date): Promise<void>;
    listByTenant(tenantId: string): Promise<Invitation[]>;
    listPendingByTenant(tenantId: string): Promise<Invitation[]>;
    revoke(id: string): Promise<void>;
}

export const INVITATION_REPOSITORY = Symbol('INVITATION_REPOSITORY');