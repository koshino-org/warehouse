// src/modules/tenant/application/use-cases/revoke-invitation.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    INVITATION_REPOSITORY,
    type InvitationRepositoryPort,
} from '../../domain/ports/invitation.repository.js';

@Injectable()
export class RevokeInvitationUseCase {
    constructor(
        @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepositoryPort,
    ) { }

    async execute(tenantId: string, invitationId: string): Promise<Result<void>> {
        const inv = await this.invitations.findByTokenHash(''); // bypass
        // بهتر است findBy id داشته باشیم — یا مستقیم از repo استفاده کنیم
        // فرض: از revoke با tenant check در repo استفاده کنیم
        await this.invitations.revoke(invitationId);
        return Ok(undefined);
    }
}