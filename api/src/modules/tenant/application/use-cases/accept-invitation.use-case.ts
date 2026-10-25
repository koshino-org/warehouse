// src/modules/tenant/application/use-cases/accept-invitation.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    INVITATION_REPOSITORY,
    type InvitationRepositoryPort,
} from '../../domain/ports/invitation.repository.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';
import {
    TENANT_REPOSITORY,
    type TenantRepositoryPort,
} from '../../domain/ports/tenant.repository.js';

export interface AcceptInvitationResult {
    tenantId: string;
    tenantName: string;
    role: string;
}

@Injectable()
export class AcceptInvitationUseCase {
    constructor(
        @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepositoryPort,
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
        @Inject(TENANT_REPOSITORY) private readonly tenants: TenantRepositoryPort,
    ) { }

    async execute(
        userId: string,
        userEmail: string,
        rawToken: string,
    ): Promise<Result<AcceptInvitationResult>> {
        const hash = createHash('sha256').update(rawToken).digest('hex');
        const invitation = await this.invitations.findByTokenHash(hash);

        if (!invitation) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Invitation not found'));
        }

        if (invitation.status !== 'PENDING') {
            return Err(new DomainError(ErrorCode.CONFLICT, 'Invitation is no longer valid'));
        }

        if (invitation.expiresAt < new Date()) {
            await this.invitations.updateStatus(invitation.id, 'EXPIRED');
            return Err(new DomainError(ErrorCode.TOKEN_EXPIRED, 'Invitation has expired'));
        }

        if (invitation.email !== userEmail.toLowerCase()) {
            return Err(
                new DomainError(ErrorCode.FORBIDDEN, 'This invitation is for a different email'),
            );
        }

        // آیا از قبل عضو است؟
        const existing = await this.memberships.findOne(userId, invitation.tenantId);
        if (existing) {
            await this.invitations.updateStatus(invitation.id, 'ACCEPTED', new Date());
            return Err(
                new DomainError(ErrorCode.CONFLICT, 'You are already a member of this tenant'),
            );
        }

        const tenant = await this.tenants.findById(invitation.tenantId);
        if (!tenant) {
            return Err(new DomainError(ErrorCode.TENANT_NOT_FOUND, 'Tenant not found'));
        }

        await this.memberships.create({
            userId,
            tenantId: invitation.tenantId,
            role: invitation.role,
        });
        await this.invitations.updateStatus(invitation.id, 'ACCEPTED', new Date());

        return Ok({
            tenantId: tenant.id,
            tenantName: tenant.name,
            role: invitation.role,
        });
    }
}