// src/modules/tenant/application/use-cases/remove-member.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';

@Injectable()
export class RemoveMemberUseCase {
    constructor(
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
    ) { }

    async execute(
        tenantId: string,
        actorUserId: string,
        targetUserId: string,
    ): Promise<Result<void>> {
        const target = await this.memberships.findOne(targetUserId, tenantId);
        if (!target) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Member not found'));
        }

        if (target.role === 'OWNER') {
            const ownerCount = await this.memberships.countOwners(tenantId);
            if (ownerCount <= 1) {
                return Err(
                    new DomainError(ErrorCode.FORBIDDEN, 'Cannot remove the last owner'),
                );
            }
        }

        await this.memberships.delete(target.id);
        return Ok(undefined);
    }
}