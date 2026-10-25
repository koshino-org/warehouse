// src/modules/tenant/application/use-cases/update-member-role.use-case.ts
import { Inject, Injectable } from '@nestjs/common';
import { Ok, Err, type Result } from '../../../../core/application/result.js';
import { DomainError } from '../../../../core/shared/errors/domain.error.js';
import { ErrorCode } from '../../../../core/shared/errors/error-codes.js';
import {
    MEMBERSHIP_REPOSITORY,
    type MembershipRepositoryPort,
} from '../../domain/ports/membership.repository.js';
import type { MembershipRole } from '../../../../generated/prisma/client.js';

@Injectable()
export class UpdateMemberRoleUseCase {
    constructor(
        @Inject(MEMBERSHIP_REPOSITORY) private readonly memberships: MembershipRepositoryPort,
    ) { }

    async execute(
        tenantId: string,
        actorUserId: string,
        targetUserId: string,
        newRole: MembershipRole,
    ): Promise<Result<void>> {
        const target = await this.memberships.findOne(targetUserId, tenantId);
        if (!target) {
            return Err(new DomainError(ErrorCode.NOT_FOUND, 'Member not found'));
        }

        if (target.role === 'OWNER') {
            return Err(
                new DomainError(ErrorCode.FORBIDDEN, 'Cannot change role of the owner'),
            );
        }

        if (actorUserId === targetUserId) {
            return Err(new DomainError(ErrorCode.FORBIDDEN, 'Cannot change your own role'));
        }

        await this.memberships.updateRole(target.id, newRole);
        return Ok(undefined);
    }
}