// src/modules/tenant/application/use-cases/list-invitations.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, type Result } from '../../../../core/application/result.js';
import {
    INVITATION_REPOSITORY,
    type InvitationRepositoryPort,
} from '../../domain/ports/invitation.repository.js';

export interface InvitationItem {
    id: string;
    email: string;
    role: string;
    status: string;
    expiresAt: Date;
    createdAt: Date;
}

@Injectable()
export class ListInvitationsUseCase {
    constructor(
        @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepositoryPort,
    ) { }

    async execute(tenantId: string): Promise<Result<InvitationItem[]>> {
        const rows = await this.invitations.listPendingByTenant(tenantId);
        return Ok(
            rows.map((r) => ({
                id: r.id,
                email: r.email,
                role: r.role,
                status: r.status,
                expiresAt: r.expiresAt,
                createdAt: r.createdAt,
            })),
        );
    }
}